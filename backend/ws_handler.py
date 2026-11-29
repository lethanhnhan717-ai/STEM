"""
WebSocket endpoint chính điều phối kết nối thời gian thực giữa Giáo viên và Học sinh.
"""

import json
from starlette.websockets import WebSocket, WebSocketDisconnect

from .config import DEFAULT_PORT, LESSON_REGISTRY
from .models import classroom
from .network import broadcast_to_students, broadcast_to_teachers, get_local_ip


async def websocket_endpoint(websocket: WebSocket):
    await websocket.accept()
    client_role = None
    client_lesson_id = "cooking"  # Mặc định cooking
    client_sid = None

    try:
        while True:
            data_text = await websocket.receive_text()
            data = json.loads(data_text)
            msg_type = data.get("type")
            lesson_id = data.get("lesson") or client_lesson_id
            session = classroom.get_session(lesson_id)

            # 1. Giáo viên kết nối bài học
            if msg_type == "teacher_join":
                client_role = "teacher"
                client_lesson_id = lesson_id
                session.teachers.add(websocket)
                stats = session.calculate_stats()
                await websocket.send_text(json.dumps({
                    "type": "init_teacher",
                    "lesson_id": lesson_id,
                    "local_ip": get_local_ip(),
                    "port": DEFAULT_PORT,
                    "stats": stats,
                    "latest_sim": session.latest_sim,
                    "available_lessons": [
                        {"id": lid, "title": l["short_title"], "icon": l["icon"]}
                        for lid, l in LESSON_REGISTRY.items()
                    ]
                }))

            # 2. Học sinh kết nối bài học
            elif msg_type == "student_join":
                client_role = "student"
                client_lesson_id = lesson_id
                name = data.get("name", "Học sinh")
                client_sid = session.add_student(websocket, name)

                await websocket.send_text(json.dumps({
                    "type": "joined_ack",
                    "lesson_id": lesson_id,
                    "student_id": client_sid,
                    "name": session.students[client_sid]["name"],
                    "quiz_unlocked": session.quiz_unlocked,
                    "quiz_accepting": session.quiz_accepting,
                    "latest_sim": session.latest_sim
                }))

                await broadcast_to_teachers(session, {
                    "type": "stats_update",
                    "stats": session.calculate_stats()
                })

            # 3. Học sinh nộp bài
            elif msg_type == "submit_quiz":
                sid = data.get("student_id") or client_sid
                answers = data.get("answers", {})
                notes = data.get("notes", {})

                if session.quiz_accepting and sid in session.students:
                    st = session.submit_quiz(sid, answers, notes)
                    await websocket.send_text(json.dumps({
                        "type": "submit_ack",
                        "lesson_id": lesson_id,
                        "success": True,
                        "score": st["score"],
                        "quiz_unlocked": session.quiz_unlocked
                    }))
                    await broadcast_to_teachers(session, {
                        "type": "stats_update",
                        "stats": session.calculate_stats()
                    })
                else:
                    await websocket.send_text(json.dumps({
                        "type": "submit_ack",
                        "success": False,
                        "message": "Cổng nhận bài hiện đang khóa hoặc không tìm thấy học sinh."
                    }))

            # 4. Giáo viên phát sóng mô phỏng mẫu (Live Broadcast)
            elif msg_type == "broadcast_sim":
                sim_state = data.get("sim_state")
                session.latest_sim = sim_state
                await broadcast_to_students(session, {
                    "type": "sim_broadcast",
                    "lesson_id": lesson_id,
                    "sim_state": sim_state
                })

            # 5. Giáo viên mở khóa đáp án
            elif msg_type == "unlock_quiz":
                session.quiz_unlocked = bool(data.get("unlocked", True))
                await broadcast_to_students(session, {
                    "type": "quiz_unlocked_change",
                    "lesson_id": lesson_id,
                    "quiz_unlocked": session.quiz_unlocked
                })
                await broadcast_to_teachers(session, {
                    "type": "stats_update",
                    "stats": session.calculate_stats()
                })

            # 6. Giáo viên khóa / mở cổng nhận bài
            elif msg_type == "toggle_accepting":
                session.quiz_accepting = bool(data.get("accepting", True))
                await broadcast_to_students(session, {
                    "type": "quiz_accepting_change",
                    "lesson_id": lesson_id,
                    "quiz_accepting": session.quiz_accepting
                })
                await broadcast_to_teachers(session, {
                    "type": "stats_update",
                    "stats": session.calculate_stats()
                })

            # 7. Giáo viên tạo học sinh ảo (Mock Demo)
            elif msg_type == "generate_mock":
                count = int(data.get("count", 25))
                session.generate_mock_students(count)
                await broadcast_to_teachers(session, {
                    "type": "stats_update",
                    "stats": session.calculate_stats()
                })

            # 8. Giáo viên làm mới phiên học
            elif msg_type == "reset_session":
                session.reset_session()
                await broadcast_to_students(session, {
                    "type": "session_reset",
                    "lesson_id": lesson_id
                })
                await broadcast_to_teachers(session, {
                    "type": "stats_update",
                    "stats": session.calculate_stats()
                })

    except WebSocketDisconnect:
        pass
    except Exception as e:
        print(f"Lỗi WebSocket: {e}")
    finally:
        session = classroom.get_session(client_lesson_id)
        if client_role == "teacher":
            session.teachers.discard(websocket)
        elif client_role == "student" and client_sid:
            if client_sid in session.students:
                session.students[client_sid]["ws"] = None
            await broadcast_to_teachers(session, {
                "type": "stats_update",
                "stats": session.calculate_stats()
            })
