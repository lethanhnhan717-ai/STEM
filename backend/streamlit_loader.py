"""
Bộ nạp HTML cục bộ cho Streamlit (tự động nhúng các tệp CSS/JS cục bộ vào iframe srcdoc).
"""

import os
import re

from .config import ROOT_DIR


def resolve_html_path(file_name: str, base_dir: str = ROOT_DIR) -> str:
    """Tìm đường dẫn thực tế của tệp HTML (hỗ trợ cả đường dẫn trực tiếp và thư mục con)."""
    direct = os.path.join(base_dir, file_name)
    if os.path.isfile(direct):
        return direct

    lower_target = os.path.basename(file_name).lower()
    search_dirs = [
        base_dir,
        os.path.join(base_dir, "simulations"),
        os.path.join(base_dir, "classroom"),
    ]
    for folder in search_dirs:
        if os.path.isdir(folder):
            for entry in os.listdir(folder):
                if entry.lower() == lower_target:
                    return os.path.join(folder, entry)

    return direct


def inline_local_assets(html_data: str, html_dir: str = ROOT_DIR) -> str:
    """Nhúng nội dung CSS/JS cục bộ (./assets/... hoặc ../assets/...) vào chuỗi HTML."""
    def replace_stylesheet(match):
        rel_href = match.group(1)
        if rel_href.startswith(("http://", "https://", "//")):
            return match.group(0)
        clean_rel = rel_href.split("?", 1)[0].split("#", 1)[0]
        asset_path = os.path.normpath(os.path.join(html_dir, clean_rel))
        if os.path.isfile(asset_path):
            with open(asset_path, "r", encoding="utf-8") as css_file:
                return f"<style>\n{css_file.read()}\n</style>"
        return match.group(0)

    def replace_script(match):
        rel_src = match.group(1)
        if rel_src.startswith(("http://", "https://", "//")):
            return match.group(0)
        clean_rel = rel_src.split("?", 1)[0].split("#", 1)[0]
        asset_path = os.path.normpath(os.path.join(html_dir, clean_rel))
        if os.path.isfile(asset_path):
            with open(asset_path, "r", encoding="utf-8") as js_file:
                return f"<script>\n{js_file.read()}\n</script>"
        return match.group(0)

    html_data = re.sub(
        r'<link\s+rel=["\']stylesheet["\']\s+href=["\']([^"\']+)["\']\s*/?>',
        replace_stylesheet,
        html_data,
    )
    html_data = re.sub(
        r'<script\s+src=["\']([^"\']+)["\']\s*>\s*</script>',
        replace_script,
        html_data,
    )
    return html_data


def load_local_html(file_name: str, base_dir: str = ROOT_DIR):
    """Đọc tệp HTML cục bộ và hiển thị trong Streamlit với đầy đủ CSS/JS."""
    import streamlit as st
    import streamlit.components.v1 as components

    file_path = resolve_html_path(file_name, base_dir=base_dir)
    try:
        with open(file_path, "r", encoding="utf-8") as f:
            html_dir = os.path.dirname(os.path.abspath(file_path))
            html_data = inline_local_assets(f.read(), html_dir=html_dir)
            components.html(html_data, height=800, scrolling=True)
    except FileNotFoundError:
        st.error(
            f"❌ Không tìm thấy file `{file_name}`. "
            "Vui lòng đảm bảo file HTML nằm trong thư mục dự án (ví dụ: `simulations/`)."
        )
