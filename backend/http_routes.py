"""
Định nghĩa HTTP Routes, chuyển hướng đường dẫn cũ (Legacy Redirects),
API thông tin phòng học và ứng dụng Starlette chính.
"""

from starlette.applications import Starlette
from starlette.responses import JSONResponse, RedirectResponse
from starlette.routing import Mount, Route, WebSocketRoute
from starlette.staticfiles import StaticFiles

from .config import DEFAULT_PORT, LESSON_REGISTRY, ROOT_DIR
from .network import get_local_ip
from .ws_handler import websocket_endpoint

# Bản đồ chuyển hướng tương thích ngược cho các đường dẫn HTML ở thư mục gốc trước đây
LEGACY_REDIRECTS = {
    "/portal.html": "/index.html",
    "/teacher.html": "/classroom/teacher_drunk.html",
    "/teacher_drunk.html": "/classroom/teacher_drunk.html",
    "/teacher_cooking.html": "/classroom/teacher_cooking.html",
    "/student.html": "/classroom/student_drunk.html",
    "/student_drunk.html": "/classroom/student_drunk.html",
    "/student_cooking.html": "/classroom/student_cooking.html",
    "/Cooking.html": "/simulations/Cooking.html",
    "/Drunk.html": "/simulations/Drunk.html",
    "/Dust.html": "/simulations/Dust.html",
    "/Fire.html": "/simulations/Fire.html",
    "/Oil.html": "/simulations/Oil.html",
    "/WeatherForecast.html": "/simulations/WeatherForecast.html",
}


def _make_redirect_handler(target_path: str):
    async def _redirect(request):
        query = getattr(getattr(request, "url", None), "query", "")
        url = f"{target_path}?{query}" if query else target_path
        return RedirectResponse(url=url)

    return _redirect


async def index(request):
    """Trang chủ điều hướng về Cổng trung tâm STEM Studio."""
    return RedirectResponse(url="/index.html")


async def get_info(request):
    """API cung cấp thông tin IP nội bộ và danh sách bài học."""
    local_ip = get_local_ip()
    return JSONResponse({
        "local_ip": local_ip,
        "port": DEFAULT_PORT,
        "portal_url": f"http://{local_ip}:{DEFAULT_PORT}/index.html",
        "lessons": {
            lid: {
                "id": lid,
                "title": l["title"],
                "icon": l["icon"],
                "badge": l["badge"],
                "teacher_url": f"http://{local_ip}:{DEFAULT_PORT}/{l['teacher_page']}",
                "student_url": f"http://{local_ip}:{DEFAULT_PORT}/{l['student_page']}"
            }
            for lid, l in LESSON_REGISTRY.items()
        }
    })


routes = [
    Route("/", endpoint=index),
    Route("/api/info", endpoint=get_info),
    *[
        Route(old_path, endpoint=_make_redirect_handler(new_path))
        for old_path, new_path in LEGACY_REDIRECTS.items()
    ],
    WebSocketRoute("/ws", endpoint=websocket_endpoint),
    Mount("/", app=StaticFiles(directory=ROOT_DIR, html=True), name="static"),
]

app = Starlette(debug=True, routes=routes)
