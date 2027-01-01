import type { CSSProperties } from 'react';
import { useLegacyPage } from '../../lib/useLegacyPage';
import '../../styles/pages/fire.css';

const legacy = window as unknown as Record<string, any>;

const engines = [
  () => import('../../engines/theme.js'),
  () => import('../../engines/logger-config.js'),
  () => import('../../engines/research-logger.js'),
  () => import('../../engines/simulations/fire.js')
];

export default function Fire() {
  useLegacyPage({"title": "Mô phỏng Cháy Rừng 2D & 3D", "accent": "fire", "className": ""}, engines);

  return (
    <>
      <div className="app-shell" id="fireAppShell">
        {/* BẢNG ĐIỀU KHIỂN BÊN TRÁI */}
        {" "}
        <aside className="sidebar">
          <div className="brand">
            <div className="brand-row">
              <div className="brand-title-wrap">
                <span className="ds-brand-dot" />
                {" "}
                <h1>
                  {"Cháy Rừng 2D & 3D"}
                </h1>
              </div>
              {" "}
              <button type="button" className="ds-theme-toggle" data-theme-toggle="" data-theme-compact="">
                Tối
              </button>
            </div>
            {" "}
            <p>
              Quan sát lửa lan theo gió, sườn dốc và tàn lửa bay
            </p>
            {" "}
            <button type="button" className="fire-poe-invite" onClick={() => { legacy.switchFireTab('quiz'); }}>
              <span>
                Phiếu câu hỏi dự đoán POE
              </span>
              {" "}
              <span id="fireSidebarQuizBadge" className="ds-badge">
                0/5
              </span>
            </button>
          </div>
          {" "}
          {/* Điều khiển chạy & Chế độ khung nhìn */}
          {" "}
          <div className="sec">
            <div className="sec-title">
              <span>
                Điều khiển
              </span>
              {" "}
              <span id="statusBadge" className="status-running">
                Đang chạy
              </span>
            </div>
            {" "}
            <div className="btn-row btn-row-spaced">
              <button className="btn primary" id="btnPlay" type="button">
                Tạm dừng
              </button>
              {" "}
              <button className="btn" id="btnStep" type="button" title="Chạy 1 bước thời gian">
                Bước tiếp
              </button>
              {" "}
              <button className="btn danger" id="btnReset" type="button">
                Đặt lại
              </button>
            </div>
            {" "}
            <div className="btn-row btn-row-spaced">
              <button className="btn active" type="button" data-view="split">
                2D + 3D
              </button>
              {" "}
              <button className="btn" type="button" data-view="2d">
                Chỉ 2D
              </button>
              {" "}
              <button className="btn" type="button" data-view="3d">
                Chỉ 3D
              </button>
            </div>
            {" "}
            <div className="ctrl">
              <div className="ctrl-head">
                <label htmlFor="slSpeed">
                  Tốc độ tua
                </label>
                {" "}
                <span className="ctrl-val" id="valSpeed">
                  8× (8 s/s)
                </span>
              </div>
              {" "}
              <input type="range" id="slSpeed" min="1" max="20" step="1" defaultValue="8" />
            </div>
          </div>
          {" "}
          {/* Kịch bản thực tế */}
          {" "}
          <div className="sec">
            <div className="sec-title">
              <span>
                Tình huống mẫu
              </span>
            </div>
            {" "}
            <div className="preset-grid" id="presetGrid">
              <button className="preset-btn" type="button" data-preset="kb1">
                <span className="p-name">
                  Lặng gió
                </span>
                {" "}
                <span className="p-sub">
                  Đất phẳng · Lan tròn đều
                </span>
              </button>
              {" "}
              <button className="preset-btn active" type="button" data-preset="kb2">
                <span className="p-name">
                  {"Gió & Đồi dốc"}
                </span>
                {" "}
                <span className="p-sub">
                  Lửa leo nhanh lên đỉnh đồi
                </span>
              </button>
              {" "}
              <button className="preset-btn" type="button" data-preset="kb3">
                <span className="p-name">
                  Băng cản lửa 9 m
                </span>
                {" "}
                <span className="p-sub">
                  Tàn lửa bay vượt băng
                </span>
              </button>
              {" "}
              <button className="preset-btn" type="button" data-preset="kb4a">
                <span className="p-name">
                  Rừng ẩm khó cháy
                </span>
                {" "}
                <span className="p-sub">
                  Độ ẩm cao · Tự tắt dần
                </span>
              </button>
              {" "}
              <button className="preset-btn" type="button" data-preset="kb4b">
                <span className="p-name">
                  Thoát nhiệt nhanh
                </span>
                {" "}
                <span className="p-sub">
                  Không đủ nhiệt duy trì
                </span>
              </button>
              {" "}
              <button className="preset-btn" type="button" data-preset="kb5">
                <span className="p-name">
                  Hẻm núi gió mạnh
                </span>
                {" "}
                <span className="p-sub">
                  Hút gió khe núi · Cháy lớn
                </span>
              </button>
            </div>
          </div>
          {" "}
          {/* Công cụ tương tác trực tiếp trên bản đồ */}
          {" "}
          <div className="sec">
            <div className="sec-title">
              <span>
                Công cụ tác động
              </span>
              {" "}
              <span className="sec-hint">
                3D: giữ Shift + Kéo
              </span>
            </div>
            {" "}
            <div className="tool-grid tool-grid-spaced" id="toolGrid">
              <button className="tool-btn active" type="button" data-tool="ignite">
                <span className="tool-dot dot-ignite" />
                Châm lửa
              </button>
              {" "}
              <button className="tool-btn" type="button" data-tool="firebreak">
                <span className="tool-dot dot-break" />
                Băng cản
              </button>
              {" "}
              <button className="tool-btn" type="button" data-tool="water">
                <span className="tool-dot dot-water" />
                Phun nước
              </button>
              {" "}
              <button className="tool-btn" type="button" data-tool="forest">
                <span className="tool-dot dot-forest" />
                Trồng cây
              </button>
            </div>
            {" "}
            <div className="ctrl">
              <div className="ctrl-head">
                <label htmlFor="slBrush">
                  Bán kính vùng tác động
                </label>
                {" "}
                <span className="ctrl-val" id="valBrush">
                  6 m
                </span>
              </div>
              {" "}
              <input type="range" id="slBrush" min="2" max="14" step="1" defaultValue="6" />
            </div>
          </div>
          {" "}
          {/* Điều kiện địa hình & thời tiết chính */}
          {" "}
          <div className="sec">
            <div className="sec-title">
              <span>
                {"Địa hình & Thời tiết"}
              </span>
            </div>
            {" "}
            <div className="ctrl">
              <div className="ctrl-head">
                <label htmlFor="selTerrain">
                  Địa hình khu rừng
                </label>
              </div>
              {" "}
              <select id="selTerrain" defaultValue="hill">
                <option value="flat">
                  Đất bằng phẳng
                </option>
                <option value="slope20">
                  Sườn dốc thoải (20%)
                </option>
                <option value="slope40">
                  Sườn dốc đứng (40%)
                </option>
                <option value="hill">
                  {"Đồi & Thung lũng (cao 24 m)"}
                </option>
                <option value="canyon">
                  Hẻm núi chữ V
                </option>
              </select>
            </div>
            {" "}
            <div className="ctrl">
              <div className="ctrl-head">
                <label htmlFor="slWind">
                  Tốc độ gió
                </label>
                {" "}
                <span className="ctrl-val" id="valWind">
                  6,0 m/s
                </span>
              </div>
              {" "}
              <input type="range" id="slWind" min="0" max="12" step="0.5" defaultValue="6" />
            </div>
            {" "}
            <div className="ctrl">
              <div className="ctrl-head">
                <label htmlFor="slWindDir">
                  Hướng gió thổi tới
                </label>
                {" "}
                <span className="ctrl-val" id="valWindDir">
                  0° (Đông +x)
                </span>
              </div>
              {" "}
              <input type="range" id="slWindDir" min="0" max="355" step="5" defaultValue="0" />
            </div>
            {" "}
            <div className="ctrl">
              <div className="ctrl-head">
                <label htmlFor="slMf">
                  {"Độ ẩm lá khô & cành củi"}
                </label>
                {" "}
                <span className="ctrl-val" id="valMf">
                  8,0%
                </span>
              </div>
              {" "}
              <input type="range" id="slMf" min="0" max="30" step="0.5" defaultValue="8" />
            </div>
            {" "}
            <div className="check-row">
              <label>
                <input type="checkbox" id="chkSpot" defaultChecked={true} />
                {" Có tàn lửa bay theo gió"}
              </label>
            </div>
          </div>
          {" "}
          {/* Tùy chọn hiển thị 2D & 3D + Ngăn Nâng cao */}
          {" "}
          <div className="sec">
            <div className="sec-title">
              <span>
                Lớp hiển thị
              </span>
            </div>
            {" "}
            <div className="check-row">
              <label>
                <input type="checkbox" id="chkTrees" defaultChecked={true} />
                {" Hiện rừng cây 3D"}
              </label>
            </div>
            {" "}
            <div className="check-row">
              <label>
                <input type="checkbox" id="chkParticles" defaultChecked={true} />
                {" Hiện ngọn lửa & khói 3D"}
              </label>
            </div>
            {" "}
            <div className="check-row">
              <label>
                <input type="checkbox" id="chkContours" defaultChecked={true} />
                {" Hiện đường cao độ & mũi tên gió 2D"}
              </label>
            </div>
            {" "}
            {/* TÙY CHỌN NÂNG CAO (Mặc định đóng theo Lựa chọn 1) */}
            {" "}
            <details className="ds-advanced">
              <summary>
                {"Tùy chọn & thông số nâng cao"}
              </summary>
              {" "}
              <div className="ds-advanced-body">
                <div className="ctrl">
                  <div className="ctrl-head">
                    <label htmlFor="slH">
                      Mức tản nhiệt ra không khí
                    </label>
                    {" "}
                    <span className="ctrl-val" id="valH">
                      4,0 kW/(m³·K)
                    </span>
                  </div>
                  {" "}
                  <input type="range" id="slH" min="1.0" max="10.0" step="0.2" defaultValue="4.0" />
                </div>
                {" "}
                <div className="ctrl">
                  <div className="ctrl-head">
                    <label htmlFor="slEta">
                      Độ nhiễu gió giật
                    </label>
                    {" "}
                    <span className="ctrl-val" id="valEta">
                      1,00
                    </span>
                  </div>
                  {" "}
                  <input type="range" id="slEta" min="0" max="1.5" step="0.05" defaultValue="1.0" />
                </div>
                {" "}
                <div className="ctrl">
                  <div className="ctrl-head">
                    <label htmlFor="slSpotRate">
                      Tần suất phát sinh tàn lửa
                    </label>
                    {" "}
                    <span className="ctrl-val" id="valSpotRate">
                      0,012 s⁻¹
                    </span>
                  </div>
                  {" "}
                  <input type="range" id="slSpotRate" min="0.002" max="0.040" step="0.002" defaultValue="0.012" />
                </div>
                {" "}
                <div className="ctrl">
                  <div className="ctrl-head">
                    <label htmlFor="selScheme">
                      Phương pháp tính truyền gió
                    </label>
                  </div>
                  {" "}
                  <select id="selScheme" defaultValue="tvd">
                    <option value="tvd">
                      Độ chính xác cao (TVD bậc 2)
                    </option>
                    <option value="upwind">
                      Cơ bản (Upwind bậc 1)
                    </option>
                  </select>
                </div>
                {" "}
                <div className="adv-kpi-grid">
                  <div className="adv-kpi-item">
                    <span>
                      Cường độ tuyến lửa
                    </span>
                    {" "}
                    <strong id="kpiByram">
                      0
                      <span className="k-sub">
                        kW/m
                      </span>
                    </strong>
                  </div>
                  {" "}
                  <div className="adv-kpi-item">
                    <span>
                      Chế độ gió / đẩy nổi
                    </span>
                    {" "}
                    <strong id="kpiFroude">
                      0,00
                      <span className="k-sub">
                        Đẩy nổi
                      </span>
                    </strong>
                  </div>
                  {" "}
                  <div className="adv-kpi-item">
                    <span>
                      Chỉ số ổn định lưới
                    </span>
                    {" "}
                    <strong id="kpiStab" className="badge-ok">
                      0,04 / 0,04
                    </strong>
                  </div>
                </div>
                {" "}
                <div className="derived-note" id="derivedPhys" />
                {" "}
                <div className="derived-note" id="derivedStoch" />
              </div>
            </details>
          </div>
        </aside>
        {" "}
        {/* KHÔNG GIAN LÀM VIỆC CHÍNH BÊN PHẢI */}
        {" "}
        <main className="main-area" id="fireMainArea">
          {/* THANH 5 CHỈ SỐ TRỰC QUAN + NÚT THU GỌN SIDEBAR + CHUYỂN TAB POE */}
          {" "}
          <header className="telemetry-bar">
            <button type="button" id="btnToggleFireSidebar" className="ds-sidebar-toggle fire-sidebar-btn" onClick={() => { legacy.toggleFireSidebar(); }} title="Thu gọn hoặc mở bảng điều khiển bên trái">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="3" width="18" height="18" rx="2" />
                <line x1="9" y1="3" x2="9" y2="21" />
              </svg>
            </button>
            {" "}
            <div className="kpi">
              <span className="k-lbl">
                Thời gian
              </span>
              {" "}
              <span className="k-val" id="kpiTime">
                0,0
                <span className="k-sub">
                  s
                </span>
              </span>
            </div>
            {" "}
            <div className="kpi">
              <span className="k-lbl">
                Nhiệt độ cao nhất
              </span>
              {" "}
              <span className="k-val" id="kpiTmax">
                750,0
                <span className="k-sub">
                  K
                </span>
              </span>
            </div>
            {" "}
            <div className="kpi">
              <span className="k-lbl">
                Diện tích đã cháy
              </span>
              {" "}
              <span className="k-val" id="kpiArea">
                0
                <span className="k-sub">
                  m²
                </span>
              </span>
            </div>
            {" "}
            <div className="kpi">
              <span className="k-lbl">
                Tốc độ lan
              </span>
              {" "}
              <span className="k-val" id="kpiRos">
                0,000
                <span className="k-sub">
                  m/s
                </span>
              </span>
            </div>
            {" "}
            <div className="kpi">
              <span className="k-lbl">
                Tàn lửa / Đốm cháy mới
              </span>
              {" "}
              <span className="k-val" id="kpiEmbers">
                0 / 0
              </span>
            </div>
            {" "}
            <div className="ds-tabs fire-main-tabs">
              <button id="tabBtnFireSim" type="button" onClick={() => { legacy.switchFireTab('sim'); }} className="ds-tab active">
                Mô phỏng
              </button>
              {" "}
              <button id="tabBtnFireQuiz" type="button" onClick={() => { legacy.switchFireTab('quiz'); }} className="ds-tab">
                <span>
                  Câu hỏi dự đoán
                </span>
                {" "}
                <span id="fireQuizBadgeCounter" className="ds-badge">
                  0/5
                </span>
              </button>
            </div>
          </header>
          {" "}
          {/* KHUNG HIỂN THỊ ĐỒNG BỘ 2D & 3D */}
          {" "}
          <section className="viewports" id="viewports">
            {/* Bản đồ 2D HTML5 Canvas */}
            {" "}
            <div className="vp-card vp-2d">
              <div className="vp-header">
                <div className="vp-pill">
                  <span>
                    Bản đồ 2D (180 × 120 m)
                  </span>
                  {" "}
                  <select id="selLayer2d" defaultValue="realistic">
                    <option value="realistic">
                      Thực tế
                    </option>
                    <option value="temp">
                      Nhiệt độ
                    </option>
                    <option value="fuel">
                      Thảm cây còn lại
                    </option>
                    <option value="topo">
                      {"Địa hình & Gió"}
                    </option>
                  </select>
                </div>
                {" "}
                <div className="vp-pill" id="pillTool2d">
                  Công cụ: Châm lửa
                </div>
              </div>
              {" "}
              <canvas id="canvas2d" />
              {" "}
              <div className="vp-footer">
                <div className="hover-readout" id="hover2d">
                  Di chuột lên bản đồ 2D để xem thông số tại từng vị trí
                </div>
                {" "}
                <div className="colorbar-box">
                  <div>
                    Nhiệt độ (K)
                  </div>
                  {" "}
                  <div className="colorbar-grad" />
                  {" "}
                  <div className="colorbar-ticks">
                    <span>
                      300
                    </span>
                    {" "}
                    <span>
                      400
                    </span>
                    {" "}
                    <span>
                      800
                    </span>
                    {" "}
                    <span>
                      1400+
                    </span>
                  </div>
                </div>
              </div>
            </div>
            {" "}
            {/* Cảnh quan 3D WebGL Three.js */}
            {" "}
            <div className="vp-card vp-3d">
              <div className="vp-header">
                <div className="vp-pill">
                  <span>
                    Khung cảnh 3D
                  </span>
                </div>
                {" "}
                <div className="vp-pill">
                  <button id="btnCamReset" type="button">
                    Góc mặc định
                  </button>
                  {" "}
                  <button id="btnCamTop" type="button">
                    Nhìn từ trên
                  </button>
                </div>
              </div>
              {" "}
              <div id="container3d" />
              {" "}
              <div className="vp-footer">
                <div className="hover-readout">
                  Kéo chuột trái: xoay · Chuột phải: dịch · Cuộn: phóng · Shift + Kéo: dùng công cụ
                </div>
              </div>
            </div>
          </section>
          {" "}
          {/* ĐỒ THỊ THEO THỜI GIAN & MẶT CẮT NGANG */}
          {" "}
          <section className="charts-strip" id="fireChartsStrip">
            <div className="chart-box">
              <div className="chart-head">
                <span>
                  {"Diễn biến nhiệt độ & diện tích cháy"}
                </span>
                {" "}
                <div className="chart-legend">
                  <span>
                    <i className="dot dot-tmax" />
                    Nhiệt độ (K)
                  </span>
                  {" "}
                  <span>
                    <i className="dot dot-area" />
                    Diện tích (m²)
                  </span>
                  {" "}
                  <span>
                    <i className="dot dot-tign" />
                    Ngưỡng bén lửa
                  </span>
                </div>
              </div>
              {" "}
              <div className="chart-canvas-wrap">
                <canvas id="chartTime" />
              </div>
            </div>
            {" "}
            <div className="chart-box">
              <div className="chart-head">
                <span>
                  Mặt cắt ngang giữa khu rừng (Đông – Tây)
                </span>
                {" "}
                <div className="chart-legend">
                  <span>
                    <i className="dot dot-temp" />
                    Nhiệt độ
                  </span>
                  {" "}
                  <span>
                    <i className="dot dot-fuel" />
                    Cây rừng còn lại
                  </span>
                </div>
              </div>
              {" "}
              <div className="chart-canvas-wrap">
                <canvas id="chartTransect" />
              </div>
            </div>
          </section>
          {" "}
          {/* PHIẾU DỰ ĐOÁN KHOA HỌC POE (5 CÂU HỎI) */}
          {" "}
          <section id="fireQuizView" className="fire-quiz-scroll hidden">
            <div className="ds-quiz-container">
              <div className="ds-quiz-header">
                <div>
                  <h2>
                    {"Phiếu dự đoán POE: Mô phỏng Cháy Rừng 2D & 3D"}
                  </h2>
                  {" "}
                  <p>
                    Dự đoán hiện tượng trước, sau đó chạy các tình huống trên bản đồ rừng để quan sát và giải thích.
                  </p>
                </div>
                {" "}
                <div>
                  <div className="quiz-progress-label">
                    {"Đã chọn: "}
                    <strong id="fireQuizAnsweredCount">
                      0
                    </strong>
                    /5 câu
                  </div>
                  {" "}
                  <div className="ds-progress-track">
                    <div id="fireQuizProgressBar" className="ds-progress-fill" style={{ width: "0%" } as CSSProperties} />
                  </div>
                </div>
              </div>
              {" "}
              <div id="fireQuizScoreBanner" className="ds-quiz-score hidden">
                <div>
                  <span id="fireQuizScoreIcon" className="quiz-score-badge">
                    Kết quả
                  </span>
                  {" "}
                  <h3 id="fireQuizScoreTitle" className="quiz-score-heading">
                    Kết quả dự đoán
                  </h3>
                  {" "}
                  <p id="fireQuizScoreDesc" className="quiz-score-sub" />
                </div>
                {" "}
                <button type="button" onClick={() => { legacy.switchFireTab('sim'); }} className="ds-btn ds-btn-primary">
                  Mở mô phỏng kiểm chứng →
                </button>
              </div>
              {" "}
              <div id="fireQuizCardsList" className="quiz-cards-stack" />
              {" "}
              <div className="quiz-actions-bar">
                <button type="button" id="btnSubmitFireQuiz" onClick={() => { legacy.submitFireQuiz(); }} className="ds-btn ds-btn-primary">
                  Nộp dự đoán
                </button>
                {" "}
                <button type="button" onClick={() => { legacy.resetFireQuiz(); }} className="ds-btn">
                  Làm lại
                </button>
                {" "}
                <button type="button" onClick={() => { legacy.switchFireTab('sim'); }} className="ds-btn ds-btn-subtle">
                  Chạy mô phỏng kiểm chứng →
                </button>
              </div>
            </div>
          </section>
        </main>
      </div>
      <div id="fireToast" className="ds-toast" />
    </>
  );
}
