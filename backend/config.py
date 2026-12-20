"""
Cấu hình trung tâm, danh mục bài học STEM (LESSON_REGISTRY) và dữ liệu mẫu.
"""

import os
import sys


def configure_console_utf8():
    """Đảm bảo in tiếng Việt và ký tự đặc biệt an toàn trên Windows Console."""
    if sys.platform == "win32":
        try:
            sys.stdout.reconfigure(encoding='utf-8', errors='replace')
            sys.stderr.reconfigure(encoding='utf-8', errors='replace')
        except Exception:
            pass


# Thư mục gốc của dự án STEM (chứa các tệp HTML và thư mục assets/)
ROOT_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DEFAULT_PORT = 8000

# ==============================================================
# ĐỊNH NGHĨA CÁC MODULE BÀI HỌC STEM (MODULAR REGISTRY)
# ==============================================================
LESSON_REGISTRY = {
    "cooking": {
        "id": "cooking",
        "title": "Truyền nhiệt & Chuyển động phân tử (Cooking)",
        "short_title": "Đun nước & Chuyển động hạt",
        "icon": "Cooking",
        "badge": "Nhiệt học & Chuyển động phân tử",
        "teacher_page": "classroom/teacher_cooking.html",
        "student_page": "classroom/student_cooking.html",
        "correct_answers": {
            1: 0,  # Tăng nhiệt độ -> Các hạt chuyển động hỗn loạn nhanh hơn, va chạm mạnh hơn
            2: 1,  # Truyền từ đáy lên: Lớp nước sát đáy nóng và chuyển động nhanh trước (Đáp án B)
            3: 0,  # Hạt nặng di chuyển chậm, đầm hơn và ít bị bật ngoặt gấp
            4: 0,  # Đường gấp khúc dích dắc ngẫu nhiên do va chạm liên tục
            5: 0   # Khoảng trống hẹp lại làm các hạt chạm nhau dày hơn
        },
        "topics": {
            1: "Nhiệt độ & tốc độ hạt",
            2: "Hướng lan truyền nhiệt",
            3: "Hạt nặng và hạt nhẹ",
            4: "Hình dạng vết đường đi",
            5: "Mật độ hạt trong bình"
        },
        "sample_notes": {
            1: [
                "Nước nóng lên thì các hạt nước lao nhanh và va vào nhau mạnh hơn.",
                "Vì nhiệt từ bếp làm các hạt chuyển động nhanh hơn.",
                "Em nghĩ các hạt chỉ nở to ra chứ không chạy nhanh hơn."
            ],
            2: [
                "Đáy nồi gần lửa nhất nên nước dưới đáy nóng trước rồi mới dâng dần lên trên.",
                "Lớp nước dưới đáy nhận nhiệt trực tiếp nên nóng lên trước.",
                "Em đoán cả nồi nước nóng lên cùng một lúc."
            ],
            3: [
                "Hạt nặng có sức ỳ lớn hơn nên đi chậm và đầm hơn hạt nhẹ.",
                "Hạt nặng khó bị hất lệch hướng gấp khi va vào hạt khác."
            ],
            4: [
                "Mỗi lần đụng hạt bên cạnh là bị bật sang hướng mới nên tạo đường gấp khúc.",
                "Đường đi dích dắc không đoán trước được hướng tiếp theo."
            ],
            5: [
                "Thêm nhiều hạt vào cùng một nồi làm chỗ trống hẹp lại nên va chạm liên tục.",
                "Đông hạt hơn thì vừa đi một đoạn ngắn đã chạm hạt khác."
            ]
        }
    },
    "drunk": {
        "id": "drunk",
        "title": "Bước đi ngẫu nhiên & Khuếch tán (Drunk)",
        "short_title": "Bước đi ngẫu nhiên",
        "icon": "Drunk",
        "badge": "Xác suất & Khuếch tán 1D – 3D",
        "teacher_page": "classroom/teacher_drunk.html",
        "student_page": "classroom/student_drunk.html",
        "correct_answers": {
            1: 0,  # Tâm đám đông vẫn quanh điểm xuất phát ban đầu
            2: 0,  # Số bước tăng 4 lần -> độ xa trung bình tăng khoảng 2 lần
            3: 0,  # 1D, 2D sớm muộn cũng quay lại; 3D chỉ khoảng 34% quay lại
            4: 0,  # Đông nhất quanh điểm đầu và thưa dần khi ra xa như giọt mực loang
            5: 0   # Đường gấp khúc dích dắc tự cắt qua lối cũ nhiều lần
        },
        "topics": {
            1: "Vị trí trung tâm đám đông",
            2: "Khoảng cách khi tăng số bước",
            3: "Khả năng tình cờ quay lại điểm đầu",
            4: "Hình dạng đám đông",
            5: "Hình dạng vết đường đi"
        },
        "sample_notes": {
            1: [
                "Người rẽ trái và người rẽ phải bù trừ nhau nên tâm cả nhóm vẫn quanh chỗ xuất phát.",
                "Em nghĩ cả đám đông sẽ dạt hẳn sang một phía.",
                "Vì tỉ lệ rẽ các hướng là ngang nhau."
            ],
            2: [
                "Có nhiều bước đi lùi nên đi gấp 4 lần số bước chỉ xa ra khoảng gấp đôi.",
                "Đi gấp 4 lần số bước thì em nghĩ phải xa gấp 4 lần.",
                "Tăng chậm hơn đi thẳng vì thỉnh thoảng lại quay ngược lại."
            ],
            3: [
                "Trong không trung 3D có quá nhiều hướng rẽ nên dễ bay lạc xa mãi.",
                "Ở mặt phẳng 2D đi đủ lâu sẽ có lúc tạt ngang lại chỗ cũ.",
                "Không gian 3 chiều rộng hơn nên khó gặp lại điểm đầu."
            ],
            4: [
                "Đông người nhất ở quanh điểm đầu và thưa dần khi ra rìa ngoài.",
                "Giống hình giọt mực loang dần trên tờ giấy.",
                "Hiếm ai bước liên tiếp cùng một hướng để ra thật xa."
            ],
            5: [
                "Đường gấp khúc liên tục đổi hướng và cắt qua lối cũ nhiều lần.",
                "Mỗi bước chọn ngẫu nhiên nên không đoán trước được bước kế tiếp.",
                "Quẩn quanh một vùng rồi bất ngờ rẽ sang hướng khác."
            ]
        }
    },
    "oil": {
        "id": "oil",
        "title": "Loang dầu trên biển & Ứng phó sự cố (Oil)",
        "short_title": "Loang dầu trên biển",
        "icon": "Oil",
        "badge": "Môi trường biển",
        "teacher_page": "simulations/Oil.html",
        "student_page": "simulations/Oil.html",
        "correct_answers": {1: 0, 2: 0, 3: 0, 4: 0, 5: 0},
        "topics": {1: "Độ nhớt dầu", 2: "Hải lưu", 3: "Vệt dầu loang", 4: "Hướng gió", 5: "Phao quây thu gom"},
        "sample_notes": {}
    },
    "weather": {
        "id": "weather",
        "title": "Quỹ đạo bão trên địa cầu 3D (Weather)",
        "short_title": "Dự báo quỹ đạo bão",
        "icon": "Weather",
        "badge": "Khí tượng & Quỹ đạo bão",
        "teacher_page": "simulations/WeatherForecast.html",
        "student_page": "simulations/WeatherForecast.html",
        "correct_answers": {1: 0, 2: 0, 3: 0, 4: 0, 5: 0},
        "topics": {1: "Áp thấp nhiệt đới", 2: "Độ phân tán dự báo", 3: "Quỹ đạo bão", 4: "Nhiệt độ mặt biển", 5: "Vùng ảnh hưởng"},
        "sample_notes": {}
    },
    "dust": {
        "id": "dust",
        "title": "Phát tán bụi mịn PM2.5 tại TP.HCM (Dust)",
        "short_title": "Bụi mịn TP.HCM",
        "icon": "Dust",
        "badge": "Môi trường đô thị & Bản đồ GIS",
        "teacher_page": "simulations/Dust.html",
        "student_page": "simulations/Dust.html",
        "correct_answers": {1: 0, 2: 0, 3: 0, 4: 0, 5: 0},
        "topics": {
            1: "Gió mùa & luồng gió qua khe cao ốc",
            2: "Không khí tù đọng buổi sáng sớm",
            3: "Mưa rào & mảng cây xanh đô thị",
            4: "Gió giật quanh nhà cao tầng & số đo cảm biến",
            5: "Khói xe di chuyển & bụi cuốn mặt đường"
        },
        "sample_notes": {}
    },
    "fire": {
        "id": "fire",
        "title": "Lan truyền cháy rừng theo địa hình & gió (Fire)",
        "short_title": "Mô phỏng cháy rừng",
        "icon": "Fire",
        "badge": "Địa hình 2D/3D & Phòng chống cháy rừng",
        "teacher_page": "simulations/Fire.html",
        "student_page": "simulations/Fire.html",
        "correct_answers": {1: 0, 2: 0, 3: 0, 4: 0, 5: 0},
        "topics": {
            1: "Tốc độ cháy lan qua thảm thực vật",
            2: "Hướng gió & tác động của sườn dốc",
            3: "Độ ẩm thảm thực vật & ngưỡng tắt lửa",
            4: "Đường băng cản lửa & tàn lửa bay theo gió",
            5: "Cường độ đám cháy & công tác dập lửa"
        },
        "sample_notes": {}
    }
}

# Tên mẫu tiếng Việt cho giả lập học sinh
SAMPLE_NAMES = [
    "Nguyễn Hoàng Nam", "Trần Thu Hà", "Lê Quốc Bảo", "Phạm Minh Anh",
    "Đỗ Hải Đăng", "Vũ Phương Linh", "Bùi Tiến Dũng", "Hoàng Khánh Vy",
    "Ngô Đức Trọng", "Dương Ngọc Mai", "Đặng Tuấn Kiệt", "Lý Gia Hân",
    "Trịnh Bảo Ngọc", "Mai Văn Hưng", "Phan Thùy Trang", "Hồ Nhật Minh",
    "Đinh Thanh Thảo", "Võ Hữu Phước", "Lương Diệu Linh", "Cao Thái Sơn",
    "Tạ Hồng Nhung", "Đào Minh Quân", "Lâm Mỹ Duyên", "Khổng Minh Tâm",
    "Chu Đình Trọng"
]
