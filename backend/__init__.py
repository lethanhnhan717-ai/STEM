"""
Package backend cho nền tảng giảng dạy & khảo sát mô phỏng STEM.
"""

from .config import (
    DEFAULT_PORT,
    LESSON_REGISTRY,
    ROOT_DIR,
    SAMPLE_NAMES,
    configure_console_utf8,
)
from .models import LessonSession, MasterClassroom, classroom
from .network import (
    broadcast_to_students,
    broadcast_to_teachers,
    get_local_ip,
    print_banner,
)

__all__ = [
    "DEFAULT_PORT",
    "LESSON_REGISTRY",
    "ROOT_DIR",
    "SAMPLE_NAMES",
    "LessonSession",
    "MasterClassroom",
    "app",
    "broadcast_to_students",
    "broadcast_to_teachers",
    "classroom",
    "configure_console_utf8",
    "get_info",
    "get_local_ip",
    "index",
    "print_banner",
    "routes",
    "websocket_endpoint",
]


def __getattr__(name):
    if name in {"app", "get_info", "index", "routes"}:
        from . import http_routes

        return getattr(http_routes, name)
    if name == "websocket_endpoint":
        from .ws_handler import websocket_endpoint

        return websocket_endpoint
    raise AttributeError(f"module {__name__!r} has no attribute {name!r}")
