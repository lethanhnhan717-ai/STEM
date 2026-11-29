"""
Quản lý trạng thái phòng học và từng bài thí nghiệm riêng biệt.
"""

import random
from datetime import datetime

from .config import LESSON_REGISTRY, SAMPLE_NAMES


class LessonSession:
    def __init__(self, lesson_id):
        self.lesson_id = lesson_id
        self.info = LESSON_REGISTRY.get(lesson_id, {})
        self.teachers = set()       # set of WebSocket
        self.students = {}          # student_id -> dict
        self.quiz_unlocked = False  # Giáo viên đã mở khóa đáp án cho học sinh chưa
        self.quiz_accepting = True  # Đang mở nhận bài hay đã khóa
        self.latest_sim = None      # Trạng thái mô phỏng mới nhất do GV phát sóng
        self.id_counter = 1

    def add_student(self, ws, name):
        sid = f"{self.lesson_id}_{self.id_counter}"
        self.id_counter += 1
        self.students[sid] = {
            "id": sid,
            "name": name.strip() or f"Học sinh {len(self.students) + 1}",
            "ws": ws,
            "joined_at": datetime.now().strftime("%H:%M:%S"),
            "submitted": False,
            "answers": {},
            "notes": {},
            "score": 0,
            "is_mock": False
        }
        return sid

    def submit_quiz(self, sid, answers, notes):
        if sid not in self.students:
            return None
        student = self.students[sid]
        student["answers"] = {int(k): int(v) for k, v in answers.items()}
        student["notes"] = {int(k): str(v) for k, v in notes.items()}
        student["submitted"] = True
        student["submitted_at"] = datetime.now().strftime("%H:%M:%S")

        # Tính điểm dựa trên đáp án của bài học này
        correct_answers = self.info.get("correct_answers", {})
        score = 0
        for q_id, correct_opt in correct_answers.items():
            if student["answers"].get(q_id) == correct_opt:
                score += 1
        student["score"] = score
        return student

    def generate_mock_students(self, count=25):
        names = random.sample(SAMPLE_NAMES, min(count, len(SAMPLE_NAMES)))
        correct_answers = self.info.get("correct_answers", {})
        sample_notes = self.info.get("sample_notes", {})

        for name in names:
            sid = f"mock_{self.lesson_id}_{self.id_counter}"
            self.id_counter += 1

            mock_answers = {}
            mock_notes = {}
            for q in range(1, 6):
                correct_opt = correct_answers.get(q, 0)
                # 70% chọn đúng, 30% chọn các phương án còn lại
                if random.random() < 0.72:
                    ans = correct_opt
                else:
                    wrong_opts = [opt for opt in [0, 1, 2, 3] if opt != correct_opt]
                    ans = random.choice(wrong_opts) if wrong_opts else 1
                mock_answers[q] = ans

                if random.random() < 0.65 and q in sample_notes and sample_notes[q]:
                    mock_notes[q] = random.choice(sample_notes[q])

            score = sum(1 for q in range(1, 6) if mock_answers.get(q) == correct_answers.get(q, 0))

            self.students[sid] = {
                "id": sid,
                "name": name,
                "ws": None,
                "joined_at": datetime.now().strftime("%H:%M:%S"),
                "submitted": True,
                "submitted_at": datetime.now().strftime("%H:%M:%S"),
                "answers": mock_answers,
                "notes": mock_notes,
                "score": score,
                "is_mock": True
            }

    def reset_session(self):
        real_students = {}
        for sid, s in self.students.items():
            if not s.get("is_mock") and s.get("ws"):
                s["submitted"] = False
                s["answers"] = {}
                s["notes"] = {}
                s["score"] = 0
                real_students[sid] = s
        self.students = real_students
        self.quiz_unlocked = False
        self.quiz_accepting = True

    def calculate_stats(self):
        total_students = len(self.students)
        submitted_students = [s for s in self.students.values() if s.get("submitted")]
        submitted_count = len(submitted_students)
        correct_answers = self.info.get("correct_answers", {})
        topics = self.info.get("topics", {})

        questions_stats = []
        for q_id in range(1, 6):
            counts = {0: 0, 1: 0, 2: 0, 3: 0}
            correct_count = 0
            correct_opt = correct_answers.get(q_id, 0)

            for s in submitted_students:
                ans = s["answers"].get(q_id)
                if ans in counts:
                    counts[ans] += 1
                if ans == correct_opt:
                    correct_count += 1

            total_ans = sum(counts.values())
            percentages = {
                opt: round((counts[opt] / total_ans * 100), 1) if total_ans > 0 else 0
                for opt in counts
            }
            correct_pct = round((correct_count / total_ans * 100), 1) if total_ans > 0 else 0

            questions_stats.append({
                "id": q_id,
                "topic": topics.get(q_id, f"Câu {q_id}"),
                "correct": correct_opt,
                "counts": counts,
                "percentages": percentages,
                "correct_count": correct_count,
                "correct_percentage": correct_pct
            })

        score_distribution = {i: 0 for i in range(6)}
        total_score = 0
        for s in submitted_students:
            sc = s.get("score", 0)
            score_distribution[sc] = score_distribution.get(sc, 0) + 1
            total_score += sc

        avg_score = round(total_score / submitted_count, 2) if submitted_count > 0 else 0

        students_list = []
        for s in self.students.values():
            students_list.append({
                "id": s["id"],
                "name": s["name"],
                "submitted": s.get("submitted", False),
                "submitted_at": s.get("submitted_at", ""),
                "score": s.get("score", 0),
                "answers": s.get("answers", {}),
                "notes": s.get("notes", {}),
                "is_mock": s.get("is_mock", False)
            })

        students_list.sort(key=lambda x: (-x["score"], x["name"]))

        return {
            "lesson_id": self.lesson_id,
            "lesson_title": self.info.get("title", ""),
            "total_students": total_students,
            "submitted_count": submitted_count,
            "avg_score": avg_score,
            "quiz_unlocked": self.quiz_unlocked,
            "quiz_accepting": self.quiz_accepting,
            "questions_stats": questions_stats,
            "score_distribution": score_distribution,
            "students_list": students_list
        }


class MasterClassroom:
    def __init__(self):
        self.sessions = {
            lid: LessonSession(lid) for lid in LESSON_REGISTRY
        }

    def get_session(self, lesson_id):
        if lesson_id not in self.sessions:
            self.sessions[lesson_id] = LessonSession(lesson_id)
        return self.sessions[lesson_id]


classroom = MasterClassroom()
