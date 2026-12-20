"""
STEM Classroom Server: Nền tảng Giảng dạy & Khảo sát Mô phỏng Tương tác Đa Bài Học
Hỗ trợ kết nối đồng thời nhiều bài thí nghiệm (Cooking, Drunk, Oil, Weather, Dust, Fire)
Giữa Giáo viên (Teacher Dashboard) và Học sinh (Student Portal) qua WebSocket LAN.
"""

from backend.config import (
    DEFAULT_PORT,
    LESSON_REGISTRY,
    ROOT_DIR as CURRENT_DIR,
    SAMPLE_NAMES,
    configure_console_utf8,
)

configure_console_utf8()

import uvicorn
from backend.http_routes import app, get_info, index, routes
from backend.models import LessonSession, MasterClassroom, classroom
from backend.network import (
    broadcast_to_students,
    broadcast_to_teachers,
    get_local_ip,
    print_banner,
)
from backend.ws_handler import websocket_endpoint

if __name__ == "__main__":
    local_ip = get_local_ip()
    port = DEFAULT_PORT
    print_banner(local_ip, port)
    uvicorn.run("server:app", host="0.0.0.0", port=port, reload=False, log_level="warning")
