"""
Tiện ích mạng LAN, phát sóng WebSocket (Broadcast) và hiển thị thông tin khởi động.
"""

import json
import socket

from .models import LessonSession


def get_local_ip():
    """Lấy địa chỉ IP mạng nội bộ."""
    try:
        s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
        s.connect(('8.8.8.8', 80))
        ip = s.getsockname()[0]
        s.close()
        return ip
    except Exception:
        return '127.0.0.1'


async def broadcast_to_teachers(session: LessonSession, msg: dict):
    """Gửi tin nhắn đến các Giáo viên đang mở bài học tương ứng."""
    msg_str = json.dumps(msg)
    stale = []
    for ws in session.teachers:
        try:
            await ws.send_text(msg_str)
        except Exception:
            stale.append(ws)
    for ws in stale:
        session.teachers.discard(ws)


async def broadcast_to_students(session: LessonSession, msg: dict):
    """Gửi tin nhắn đến các Học sinh trong bài học tương ứng."""
    msg_str = json.dumps(msg)
    for s in list(session.students.values()):
        ws = s.get("ws")
        if ws:
            try:
                await ws.send_text(msg_str)
            except Exception:
                pass


def print_banner(ip, port):
    """Hiển thị thông tin máy chủ và danh sách đường dẫn truy cập trên Console."""
    print("\n" + "=" * 70)
    print(" [STEM PLATFORM] HE THONG GIANG DAY STEM TUONG TAC DA BAI HOC")
    print("=" * 70)
    print(f" [*] Dia chi IP mang noi bo (LAN): {ip}")
    print(f" [*] CONG TRUNG TAM (STEM Portal):   http://localhost:{port}/index.html")
    print(f"                                   hoac http://{ip}:{port}/index.html")
    print("-" * 70)
    print(" [*] Cac bai hoc san sang:")
    print(f"   1. Cooking (Truyen nhiet 3D):   http://localhost:{port}/classroom/teacher_cooking.html")
    print(f"      Hoc sinh truy cap:            http://{ip}:{port}/classroom/student_cooking.html")
    print(f"   2. Random Walk (Drunk 1D/2D/3D): http://localhost:{port}/classroom/teacher_drunk.html")
    print(f"      Hoc sinh truy cap:            http://{ip}:{port}/classroom/student_drunk.html")
    print("=" * 70 + "\n")
