"""
Ứng dụng Streamlit tổng hợp các mô phỏng STEM tương tác.
"""

import streamlit as st

from backend.streamlit_loader import load_local_html

# Cấu hình trang mở rộng toàn màn hình
st.set_page_config(layout="wide", page_title="Hệ thống Mô phỏng")

st.title("Tổng hợp các Mô phỏng bằng Streamlit")

# Tạo 5 Tabs trong Streamlit
tab1, tab2, tab3, tab4, tab5 = st.tabs([
    "🍳 Mô phỏng Cooking",
    "🍺 Mô phỏng Drunk",
    "🛢️ Mô phỏng Oil",
    "🌫️ Bụi mịn TP.HCM (Dust)",
    "🔥 Cháy rừng 2D & 3D (Fire)",
])

with tab1:
    st.header("Mô phỏng Cooking")
    load_local_html("simulations/Cooking.html")

with tab2:
    st.header("Mô phỏng Drunk")
    load_local_html("simulations/Drunk.html")

with tab3:
    st.header("Mô phỏng Oil")
    load_local_html("simulations/Oil.html")

with tab4:
    st.header("Mô phỏng Phát tán Bụi mịn PM2.5 tại TP.HCM")
    load_local_html("simulations/Dust.html")

with tab5:
    st.header("Mô phỏng Cháy rừng 2D & 3D (SPDE)")
    load_local_html("simulations/Fire.html")
