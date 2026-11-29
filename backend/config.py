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
        "title": "Truyền Nhiệt & Thuyết Động Học Phân Tử (Cooking)",
        "short_title": "Mô phỏng Nấu Ăn (Cooking)",
        "icon": "🍳",
        "badge": "Nhiệt Học & Chuyển Động Phân Tử",
        "teacher_page": "classroom/teacher_cooking.html",
        "student_page": "classroom/student_cooking.html",
        "correct_answers": {
            1: 0,  # Tăng nhiệt độ -> Vận tốc hỗn loạn tăng, va chạm mạnh hơn
            2: 1,  # Truyền từ đáy lên: Các hạt sát đáy nóng và tăng tốc trước rồi truyền lên trên (Đáp án B)
            3: 0,  # Hạt nặng có quán tính lớn hơn nên vận tốc trung bình nhỏ hơn (v ~ 1/sqrt(m))
            4: 0,  # Quỹ đạo ziczac ngẫu nhiên Random Walk do va chạm liên tục
            5: 0   # Mật độ tăng làm quãng đường tự do trung bình giảm, tần số va chạm tăng vọt
        },
        "topics": {
            1: "Nhiệt độ & Vận tốc phân tử",
            2: "Quá trình lan tỏa nhiệt (Dẫn nhiệt & Đối lưu)",
            3: "Khối lượng & Quán tính chuyển động nhiệt",
            4: "Bản chất Chuyển động Brown (10 hạt theo dõi)",
            5: "Mật độ hạt & Tần số va chạm"
        },
        "sample_notes": {
            1: [
                "Nhiệt độ là thước đo động năng trung bình nên phân tử chuyển động nhanh hơn.",
                "Vì nhiệt năng chuyển hóa thành động năng.",
                "Em nghĩ nhiệt độ chỉ làm nóng nở thể tích."
            ],
            2: [
                "Nhiệt từ mâm nhiệt đáy truyền dần lên qua dẫn nhiệt và đối lưu chất lỏng.",
                "Lớp nước dưới đáy nhận nhiệt trực tiếp nên sôi trước.",
                "Tất cả cùng nóng lên một lượt."
            ],
            3: [
                "Hạt nặng quán tính lớn hơn nên vận tốc nhỏ hơn theo định luật cân bằng động năng.",
                "Hạt có khối lượng lớn đầm hơn ít bị văng khi va chạm."
            ],
            4: [
                "Chuyển động Brown là đường gấp khúc ngẫu nhiên do vô số cú va chạm bẻ hướng.",
                "Đường đi dích dắc không thể đoán trước."
            ],
            5: [
                "Mật độ phân tử tăng làm quãng đường tự do trung bình giảm, va chạm xảy ra liên tục.",
                "Nhiều hạt trong bình thì chen chúc nhau hơn."
            ]
        }
    },
    "drunk": {
        "id": "drunk",
        "title": "Bước Đi Ngẫu Nhiên & Khái Niệm Khuếch Tán (Random Walk)",
        "short_title": "Mô phỏng Gã Say Rượu (Drunk)",
        "icon": "🍻",
        "badge": "Xác Suất & Khuếch Tán 1D, 2D, 3D",
        "teacher_page": "classroom/teacher_drunk.html",
        "student_page": "classroom/student_drunk.html",
        "correct_answers": {
            1: 0,  # Kỳ vọng = 0 (trung bình quay về gốc (0,0))
            2: 0,  # Tỉ lệ căn bậc hai d ~ sqrt(N) (bước tăng 4 lần -> d tăng 2 lần)
            3: 0,  # Định lý George Pólya (1D, 2D hồi quy 100%, 3D nhất thời ~34%)
            4: 0,  # Phân bố Gauss hình chuông e^(-r^2 / 2sigma^2)
            5: 0   # Quỹ đạo dích dắc ngẫu nhiên fractal tự cắt, không khả vi
        },
        "topics": {
            1: "Kỳ vọng vị trí trung bình",
            2: "Quy luật khoảng cách theo số bước",
            3: "Số chiều không gian & Khả năng về nhà",
            4: "Phân bố của đám đông hạt & Khuếch tán",
            5: "Bản chất hình học của quỹ đạo"
        },
        "sample_notes": {
            1: [
                "Các hướng ngẫu nhiên triệt tiêu nhau đối xứng nên trung bình phải ở gốc 0.",
                "Em nghĩ các hạt sẽ dạt đi khắp nơi.",
                "Vì xác suất rẽ trái phải bằng nhau 50-50."
            ],
            2: [
                "Theo định luật Einstein d tỉ lệ căn N, căn 4 bằng 2 lần.",
                "Đi 4 lần thì em nghĩ xa gấp 4 lần chứ ạ.",
                "Tăng chậm hơn số bước vì có bước đi lùi."
            ],
            3: [
                "Định lý Pólya: chim say lạc mãi trong không gian 3 chiều.",
                "Không gian 3D nhiều hướng hơn nên khó về điểm cũ hơn.",
                "1D và 2D chắc chắn về nhà 100%."
            ],
            4: [
                "Định lý giới hạn trung tâm tạo ra phân bố Gauss hình chuông.",
                "Càng xa gốc thì mật độ hạt càng loãng dần.",
                "Giống hình dạng giọt mực loang trong nước."
            ],
            5: [
                "Đường gấp khúc fractal tự cắt chính mình, không có đạo hàm.",
                "Hình dạng đường đi ziczac không thể đoán trước hướng bước tới.",
                "Quỹ đạo chuyển động Brown hỗn loạn."
            ]
        }
    },
    "oil": {
        "id": "oil",
        "title": "Mô Phỏng Sự Cố Tràn Dầu (Oil Spill Diffusion)",
        "short_title": "Mô phỏng Tràn Dầu (Oil)",
        "icon": "🛢️",
        "badge": "Môi Trường & Khuếch Tán Trên Biển",
        "teacher_page": "simulations/Oil.html",
        "student_page": "simulations/Oil.html",
        "correct_answers": {1: 0, 2: 0, 3: 0, 4: 0, 5: 0},
        "topics": {1: "Độ nhớt", 2: "Dòng chảy", 3: "Khuếch tán váng dầu", 4: "Gió đối lưu", 5: "Thu gom"},
        "sample_notes": {}
    },
    "weather": {
        "id": "weather",
        "title": "Dự Báo Siêu Bão SPDE 3D (Weather Forecast)",
        "short_title": "Dự Báo Bão (Weather)",
        "icon": "🌪️",
        "badge": "Khí Quyển & Phương Trình Đạo Hàm Ngẫu Nhiên",
        "teacher_page": "simulations/WeatherForecast.html",
        "student_page": "simulations/WeatherForecast.html",
        "correct_answers": {1: 0, 2: 0, 3: 0, 4: 0, 5: 0},
        "topics": {1: "Áp thấp nhiệt đới", 2: "Nhiễu ngẫu nhiên", 3: "Quỹ đạo bão", 4: "Nhiệt độ nước biển", 5: "Độ lệch chuẩn"},
        "sample_notes": {}
    },
    "dust": {
        "id": "dust",
        "title": "Mô Phỏng Phát Tán Bụi Mịn PM2.5 Tại TP.HCM (Dust SPDE)",
        "short_title": "Bụi Mịn TP.HCM (Dust)",
        "icon": "🌫️",
        "badge": "Khí Quyển Đô Thị & Bản Đồ GIS TP.HCM",
        "teacher_page": "simulations/Dust.html",
        "student_page": "simulations/Dust.html",
        "correct_answers": {1: 0, 2: 0, 3: 0, 4: 0, 5: 0},
        "topics": {
            1: "Đối lưu gió mùa tại TP.HCM",
            2: "Khuếch tán xoáy rối & Nghịch nhiệt sáng sớm",
            3: "Lắng đọng khô & Mưa rào rửa trôi",
            4: "Nhiễu ngẫu nhiên khí quyển đô thị",
            5: "Chồng chất đa nguồn phát thải"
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
