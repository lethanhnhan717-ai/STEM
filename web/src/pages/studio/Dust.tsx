import type { CSSProperties } from 'react';
import { useLegacyPage } from '../../lib/useLegacyPage';
import '../../styles/pages/dust.css';

const legacy = window as unknown as Record<string, any>;

const engines = [
  () => import('../../engines/theme.js'),
  () => import('../../engines/logger-config.js'),
  () => import('../../engines/research-logger.js'),
  () => import('../../engines/simulations/dust.js')
];

export default function Dust() {
  useLegacyPage({"title": "Mô phỏng Bụi Mịn PM2.5 Tại TP.HCM", "accent": "dust", "className": ""}, engines);

  return (
    <>
      {/* THANH TIÊU ĐỀ TRÊN CÙNG (GỌN, KHÔNG CHỨA PHƯƠNG TRÌNH) */}
      <header className="ds-topbar">
        <div className="ds-brand">
          <span className="ds-brand-dot" />
          {" "}
          <h1 className="ds-brand-title">
            Bụi Mịn PM2.5 Tại TP.HCM
          </h1>
          {" "}
          <p className="ds-brand-sub">
            Khảo sát phát tán khói bụi theo hướng gió, xe cộ, cao ốc và mưa rào
          </p>
        </div>
        {" "}
        <div className="ds-topbar-actions">
          <div className="ds-tabs">
            <button id="tabBtnSim" type="button" onClick={() => { legacy.switchDustTab('sim'); }} className="ds-tab active">
              Bản đồ mô phỏng
            </button>
            {" "}
            <button id="tabBtnQuiz" type="button" onClick={() => { legacy.switchDustTab('quiz'); }} className="ds-tab">
              <span>
                Câu hỏi dự đoán
              </span>
              {" "}
              <span id="quizBadgeCounter" className="ds-badge">
                0/5
              </span>
            </button>
          </div>
          {" "}
          <button type="button" id="btnToggleDustSidebar" className="ds-sidebar-toggle" onClick={() => { legacy.toggleDustSidebar(); }} title="Thu gọn hoặc mở cột công cụ bên trái">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="3" width="18" height="18" rx="2" />
              <line x1="9" y1="3" x2="9" y2="21" />
            </svg>
            {" "}
            <span>
              Bảng điều khiển
            </span>
          </button>
          {" "}
          <button type="button" className="ds-theme-toggle" data-theme-toggle="" data-theme-compact="">
            Tối
          </button>
        </div>
      </header>
      {/* ==================== VIEW 1: BẢN ĐỒ MÔ PHỎNG ==================== */}
      <div id="simViewContainer" className="dust-page">
        <main className="dust-grid" id="dustGrid">
          {/* CỘT TRÁI: CÔNG CỤ BẢN ĐỒ & THỜI TIẾT */}
          {" "}
          <aside className="dust-sidebar">
            {/* THẺ 1: CÔNG CỤ TƯƠNG TÁC & KỊCH BẢN */}
            {" "}
            <section className="ds-card side-sec">
              <div className="sec-head">
                <h2>
                  {"1. Nguồn thải & Công trình"}
                </h2>
                {" "}
                <div className="badge-pair">
                  <span id="sourceCountBadge" className="ds-badge ds-badge-neutral">
                    4 nguồn
                  </span>
                  {" "}
                  <span id="buildingCountBadge" className="ds-badge ds-badge-neutral">
                    0 ô nhà
                  </span>
                </div>
              </div>
              {" "}
              {/* 4 Chế độ tương tác trên bản đồ */}
              {" "}
              <div className="mode-grid" role="group" aria-label="Chế độ tương tác bản đồ">
                <button type="button" data-mode="station" className="mode-select-btn active-station">
                  <svg className="ds-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                    <circle cx="12" cy="10" r="3" />
                  </svg>
                  {" "}
                  <span>
                    Trạm đo AQI
                  </span>
                </button>
                {" "}
                <button type="button" data-mode="static_source" className="mode-select-btn">
                  <svg className="ds-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M2 20h20" />
                    <path d="M4 20V10l6 4V10l6 4V6h4v14" />
                  </svg>
                  {" "}
                  <span>
                    Nguồn cố định
                  </span>
                </button>
                {" "}
                <button type="button" data-mode="mobile_source" className="mode-select-btn">
                  <svg className="ds-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="1" y="3" width="15" height="13" rx="2" />
                    <polygon points="16 8 20 8 23 11 23 16 16 16 16 8" />
                    <circle cx="5.5" cy="18.5" r="2.5" />
                    <circle cx="18.5" cy="18.5" r="2.5" />
                  </svg>
                  {" "}
                  <span>
                    Xe / Tàu chạy
                  </span>
                </button>
                {" "}
                <button type="button" data-mode="building" className="mode-select-btn">
                  <svg className="ds-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="4" y="2" width="16" height="20" rx="2" />
                    <path d="M9 22v-4h6v4" />
                    <path d="M8 6h.01M16 6h.01M8 10h.01M16 10h.01M8 14h.01M16 14h.01" />
                  </svg>
                  {" "}
                  <span>
                    Vẽ tòa nhà
                  </span>
                </button>
              </div>
              {" "}
              <p id="interactionHintText" className="hint-box">
                {" Nhấp lên vùng thoáng trên bản đồ TP.HCM để dời vị trí Trạm đo chất lượng không khí. "}
              </p>
              {" "}
              {/* BẢNG PHỤ A: CẤU HÌNH XE / TÀU DI ĐỘNG */}
              {" "}
              <div id="mobileSourceSubPanel" className="sub-panel hidden">
                <div className="sub-head">
                  <span>
                    Thiết lập tuyến xe / tàu
                  </span>
                  {" "}
                  <span id="waypointDraftBadge" className="ds-badge ds-badge-neutral">
                    0 điểm
                  </span>
                </div>
                {" "}
                <div className="sub-row-3">
                  <button type="button" data-traj="waypoints" className="traj-type-btn active">
                    Tuyến tự vẽ
                  </button>
                  {" "}
                  <button type="button" data-traj="loop" className="traj-type-btn">
                    Vòng khép kín
                  </button>
                  {" "}
                  <button type="button" data-traj="random" className="traj-type-btn">
                    Đi ngẫu nhiên
                  </button>
                </div>
                {" "}
                <div id="polylineActionRow" className="btn-row">
                  <button id="finishRouteBtn" type="button" className="ds-btn ds-btn-primary ds-btn-sm" style={{ flex: "1" } as CSSProperties}>
                    Hoàn tất tuyến (Enter)
                  </button>
                  {" "}
                  <button id="cancelRouteBtn" type="button" className="ds-btn ds-btn-sm">
                    Hủy
                  </button>
                </div>
                {" "}
                <div className="ctrl-field">
                  <div className="ctrl-row">
                    <label htmlFor="sliderMobileSpeed">
                      Tốc độ di chuyển
                    </label>
                    {" "}
                    <span id="valMobileSpeed" className="ctrl-num">
                      2.6 ô/s (~42 km/h)
                    </span>
                  </div>
                  {" "}
                  <input id="sliderMobileSpeed" type="range" min="0.5" max="6.5" step="0.2" defaultValue="2.6" />
                </div>
                {" "}
                <div className="ctrl-field">
                  <label htmlFor="selectRouteBehavior">
                    Kiểu lặp hành trình
                  </label>
                  {" "}
                  <select id="selectRouteBehavior">
                    <option value="pingpong">
                      Đi – Về hai chiều
                    </option>
                    <option value="loop">
                      Chạy vòng lặp
                    </option>
                  </select>
                </div>
                {" "}
                <div className="check-stack">
                  <label>
                    <input id="chkMobileVIT" type="checkbox" defaultChecked={true} />
                    {" Khuấy động không khí sau đuôi xe"}
                  </label>
                  {" "}
                  <label>
                    <input id="chkMobileResusp" type="checkbox" defaultChecked={true} />
                    {" Cuốn thêm bụi mặt đường khi chạy nhanh"}
                  </label>
                </div>
                {" "}
                <div className="sub-presets">
                  <span className="sub-label">
                    Thả nhanh trên tuyến thực tế:
                  </span>
                  {" "}
                  <div className="sub-row-3">
                    <button type="button" data-route-preset="hanoi_hw" className="mobile-route-preset-btn">
                      Xa lộ Hà Nội
                    </button>
                    {" "}
                    <button type="button" data-route-preset="vovankiet" className="mobile-route-preset-btn">
                      Võ Văn Kiệt
                    </button>
                    {" "}
                    <button type="button" data-route-preset="saigon_ship" className="mobile-route-preset-btn">
                      Tàu Cát Lái
                    </button>
                  </div>
                </div>
              </div>
              {" "}
              {/* BẢNG PHỤ B: VẼ TÒA NHÀ & TƯỜNG CÂY XANH */}
              {" "}
              <div id="buildingSubPanel" className="sub-panel hidden">
                <div className="sub-head">
                  <span>
                    {"Công cụ tòa nhà & mặt tường"}
                  </span>
                  {" "}
                  <button id="clearBuildingsBtn" type="button" className="ds-btn ds-btn-danger ds-btn-sm">
                    Xóa hết nhà
                  </button>
                </div>
                {" "}
                <div className="sub-row-3">
                  <button type="button" data-btool="rect" className="btool-btn active">
                    Khối chữ nhật
                  </button>
                  {" "}
                  <button type="button" data-btool="brush" className="btool-btn">
                    Cọ vẽ nhà
                  </button>
                  {" "}
                  <button type="button" data-btool="erase" className="btool-btn">
                    Tẩy xóa
                  </button>
                </div>
                {" "}
                <div className="ctrl-field">
                  <label>
                    Bề mặt tường công trình
                  </label>
                  {" "}
                  <div className="sub-row-2">
                    <button type="button" data-wallbc="neumann" className="wallbc-btn active">
                      Tường bê tông (chắn bụi)
                    </button>
                    {" "}
                    <button type="button" data-wallbc="robin" className="wallbc-btn">
                      Tường cây xanh (hút bụi)
                    </button>
                  </div>
                </div>
                {" "}
                <div id="robinSliderBox" className="ctrl-field">
                  <div className="ctrl-row">
                    <label htmlFor="sliderVWall">
                      Khả năng giữ bụi của cây xanh
                    </label>
                    {" "}
                    <span id="valVWall" className="ctrl-num">
                      0.25
                    </span>
                  </div>
                  {" "}
                  <input id="sliderVWall" type="range" min="0.02" max="0.80" step="0.02" defaultValue="0.25" />
                </div>
                {" "}
                <div className="sub-presets">
                  <span className="sub-label">
                    Dựng nhanh cụm cao ốc mẫu:
                  </span>
                  {" "}
                  <div className="sub-row-2">
                    <button type="button" data-bpreset="q1_canyon" className="building-preset-btn">
                      Hẻm cao ốc Quận 1
                    </button>
                    {" "}
                    <button type="button" data-bpreset="riverside_towers" className="building-preset-btn">
                      Bình Thạnh – Thủ Thiêm
                    </button>
                  </div>
                </div>
              </div>
              {" "}
              {/* Danh sách nguồn đang hoạt động */}
              {" "}
              <div className="sources-box">
                <div className="sub-label">
                  Nguồn thải đang hoạt động:
                </div>
                {" "}
                <div id="activeSourcesList" className="sources-pills" />
              </div>
              {" "}
              <div className="sub-row-2">
                <button id="clearSourcesBtn" type="button" className="ds-btn ds-btn-danger ds-btn-sm">
                  Xóa tất cả nguồn
                </button>
                {" "}
                <button id="clearAirBtn" type="button" className="ds-btn ds-btn-sm">
                  Làm sạch không khí
                </button>
              </div>
              {" "}
              {/* 5 Tình huống mẫu TP.HCM */}
              {" "}
              <div className="presets-block">
                <div className="ctrl-row" style={{ marginBottom: "6px" } as CSSProperties}>
                  <span className="sub-label">
                    Tình huống thực tế tại TP.HCM
                  </span>
                  {" "}
                  <span id="activePresetName" className="preset-active-label">
                    {"Cảng Cát Lái & KCN"}
                  </span>
                </div>
                {" "}
                <div className="sub-row-2">
                  <button type="button" data-preset="industrial" className="preset-btn">
                    {"Cảng Cát Lái & Tàu sông"}
                  </button>
                  {" "}
                  <button type="button" data-preset="traffic" className="preset-btn">
                    Giờ cao điểm sáng sớm
                  </button>
                  {" "}
                  <button type="button" data-preset="canyon_q1" className="preset-btn span-2">
                    {"Hẻm phố cao ốc Quận 1 (khe gió & tụ bụi)"}
                  </button>
                  {" "}
                  <button type="button" data-preset="straw" className="preset-btn">
                    Đốt rơm rạ ngoại thành
                  </button>
                  {" "}
                  <button type="button" data-preset="rain" className="preset-btn">
                    Mưa rào chiều rửa bụi
                  </button>
                </div>
              </div>
            </section>
            {" "}
            {/* THẺ 2: ĐIỀU KIỆN GIÓ & THỜI TIẾT */}
            {" "}
            <section className="ds-card side-sec">
              <div className="sec-head">
                <h2>
                  {"2. Gió & Thời tiết"}
                </h2>
                {" "}
                <button id="pauseResumeBtn" type="button" className="ds-btn ds-btn-sm">
                  <span id="pauseResumeIcon" />
                  {" "}
                  <span id="pauseResumeText">
                    Tạm dừng
                  </span>
                </button>
              </div>
              {" "}
              {/* La bàn & Tốc độ gió */}
              {" "}
              <div className="wind-box">
                <div className="compass-col">
                  <canvas id="compassCanvas" width="66" height="66" title="Kéo trên la bàn để đổi hướng gió" />
                  {" "}
                  <span id="valWindDirText" className="compass-label">
                    Tây-Bắc (135°)
                  </span>
                </div>
                {" "}
                <div className="wind-sliders">
                  <div className="ctrl-field">
                    <div className="ctrl-row">
                      <label htmlFor="sliderU">
                        Tốc độ gió
                      </label>
                      {" "}
                      <span id="valU" className="ctrl-num">
                        2.2 m/s
                      </span>
                    </div>
                    {" "}
                    <input id="sliderU" type="range" min="0.0" max="6.0" step="0.1" defaultValue="2.2" />
                  </div>
                  {" "}
                  <div className="ctrl-field">
                    <div className="ctrl-row">
                      <label htmlFor="sliderTheta">
                        Hướng gió thổi tới
                      </label>
                      {" "}
                      <span id="valTheta" className="ctrl-num">
                        135°
                      </span>
                    </div>
                    {" "}
                    <input id="sliderTheta" type="range" min="0" max="360" step="1" defaultValue="135" />
                  </div>
                </div>
              </div>
              {" "}
              <div className="ctrl-field">
                <div className="ctrl-row">
                  <label htmlFor="sliderK">
                    Độ khuếch tán không khí
                  </label>
                  {" "}
                  <span id="valK" className="ctrl-num">
                    28 m²/s
                  </span>
                </div>
                {" "}
                <input id="sliderK" type="range" min="0.05" max="1.50" step="0.01" defaultValue="0.28" />
              </div>
              {" "}
              <div className="ctrl-field">
                <div className="ctrl-row">
                  <label htmlFor="sliderLambda">
                    {"Mức độ mưa & lắng bụi"}
                  </label>
                  {" "}
                  <span id="valLambda" className="ctrl-num">
                    Khô ráo
                  </span>
                </div>
                {" "}
                <input id="sliderLambda" type="range" min="0.005" max="0.450" step="0.005" defaultValue="0.025" />
              </div>
              {" "}
              <div className="ctrl-field">
                <div className="ctrl-row">
                  <label htmlFor="sliderS0">
                    Lượng khói bụi mỗi nguồn
                  </label>
                  {" "}
                  <span id="valS0" className="ctrl-num">
                    165 µg/m³·s
                  </span>
                </div>
                {" "}
                <input id="sliderS0" type="range" min="20" max="400" step="5" defaultValue="165" />
              </div>
              {" "}
              {/* TÙY CHỌN NÂNG CAO (Đóng mặc định theo Lựa chọn 1) */}
              {" "}
              <details className="ds-advanced">
                <summary>
                  {"Tùy chọn & thông số nâng cao"}
                </summary>
                {" "}
                <div className="ds-advanced-body">
                  <div className="ctrl-field">
                    <div className="ctrl-row">
                      <label htmlFor="sliderSigma">
                        Độ nhiễu gió đô thị
                      </label>
                      {" "}
                      <span id="valSigma" className="ctrl-num">
                        0.24
                      </span>
                    </div>
                    {" "}
                    <input id="sliderSigma" type="range" min="0.00" max="0.80" step="0.02" defaultValue="0.24" />
                  </div>
                  {" "}
                  <div className="adv-readouts">
                    <div>
                      <span>
                        Gió mạnh nhất qua khe nhà:
                      </span>
                      {" "}
                      <strong id="valUMaxReadout">
                        2.2 m/s
                      </strong>
                    </div>
                    {" "}
                    <div>
                      <span>
                        Trung bình toàn thành phố:
                      </span>
                      {" "}
                      <strong id="domainMeanVal">
                        0.0 µg/m³
                      </strong>
                    </div>
                    {" "}
                    <div>
                      <span>
                        Dao động tức thời tại trạm:
                      </span>
                      {" "}
                      <strong id="stationNoiseDelta">
                        ±0.0
                      </strong>
                    </div>
                    {" "}
                    <div>
                      <span>
                        Chế độ mặt tường:
                      </span>
                      {" "}
                      <strong id="headerBcBadge">
                        Tường chắn
                      </strong>
                    </div>
                    {" "}
                    <div>
                      <span>
                        Trạng thái tính toán:
                      </span>
                      {" "}
                      <strong id="cflStatusBadge">
                        Ổn định
                      </strong>
                    </div>
                  </div>
                </div>
              </details>
            </section>
          </aside>
          {" "}
          {/* CỘT PHẢI: BẢN ĐỒ TP.HCM + TRẠM QUAN TRẮC & BIỂU ĐỒ */}
          {" "}
          <section className="dust-main">
            <div className="ds-card map-panel">
              {/* Thanh công cụ trên bản đồ */}
              {" "}
              <div className="map-toolbar">
                <div className="ds-tabs">
                  <button id="view2DBtn" type="button" className="ds-tab active">
                    Bản đồ 2D
                  </button>
                  {" "}
                  <button id="view3DBtn" type="button" className="ds-tab">
                    {"Khối bụi & Nhà 3D"}
                  </button>
                </div>
                {" "}
                <div className="quick-modes">
                  <button type="button" data-mode="station" className="toolbar-mode-btn active-station">
                    Trạm đo
                  </button>
                  {" "}
                  <button type="button" data-mode="static_source" className="toolbar-mode-btn">
                    Nguồn cố định
                  </button>
                  {" "}
                  <button type="button" data-mode="mobile_source" className="toolbar-mode-btn">
                    Xe / Tàu
                  </button>
                  {" "}
                  <button type="button" data-mode="building" className="toolbar-mode-btn">
                    Tòa nhà
                  </button>
                </div>
                {" "}
                <div className="layer-checks">
                  <label>
                    <input id="toggleWindVectors" type="checkbox" />
                    {" Mũi tên gió"}
                  </label>
                  {" "}
                  <label>
                    <input id="toggleParticles" type="checkbox" defaultChecked={true} />
                    {" Hạt gió"}
                  </label>
                  {" "}
                  <label>
                    <input id="toggleHcmLabels" type="checkbox" defaultChecked={true} />
                    {" Địa danh"}
                  </label>
                  {" "}
                  <label>
                    <input id="toggleContours" type="checkbox" defaultChecked={true} />
                    {" Vùng AQI"}
                  </label>
                  {" "}
                  <button id="resetCamera3DBtn" type="button" className="ds-btn ds-btn-sm hidden">
                    Góc chuẩn
                  </button>
                </div>
              </div>
              {" "}
              {/* Khung bản đồ Leaflet + Canvas */}
              {" "}
              <div className="map-viewport">
                <div id="hcmLeafletMap" className="leaflet-underlay" />
                {" "}
                <canvas id="simCanvas" />
                {" "}
                <div id="canvasModeBanner" className="map-overlay-left">
                  <span id="bannerIndicatorDot" className="overlay-dot" />
                  {" "}
                  <span id="bannerModeText">
                    Nhấp lên bản đồ TP.HCM để đặt Trạm đo chất lượng không khí
                  </span>
                </div>
                {" "}
                <div className="map-overlay-right">
                  <span>
                    Nơi cao nhất:
                  </span>
                  {" "}
                  <strong id="domainMaxVal">
                    0.0 µg/m³
                  </strong>
                </div>
                {" "}
                <div className="map-aqi-legend">
                  <span className="aqi-title">
                    Mức PM2.5 (µg/m³):
                  </span>
                  {" "}
                  <div className="aqi-chips">
                    <span className="aqi-chip aqi-good">
                      0–25 Tốt
                    </span>
                    {" "}
                    <span className="aqi-chip aqi-mod">
                      26–50 Trung bình
                    </span>
                    {" "}
                    <span className="aqi-chip aqi-poor">
                      51–100 Kém
                    </span>
                    {" "}
                    <span className="aqi-chip aqi-bad">
                      101–150 Xấu
                    </span>
                    {" "}
                    <span className="aqi-chip aqi-vbad">
                      151–250 Rất xấu
                    </span>
                    {" "}
                    <span className="aqi-chip aqi-haz">
                      {">250 Nguy hại"}
                    </span>
                  </div>
                </div>
              </div>
            </div>
            {" "}
            {/* HÀNG DƯỚI: TRẠM ĐO AQI + ĐỒ THỊ THEO THỜI GIAN */}
            {" "}
            <div className="bottom-analytics">
              <div className="ds-card station-card">
                <div className="station-head">
                  <h3>
                    Trạm đo chất lượng không khí
                  </h3>
                  {" "}
                  <span id="stationCoordsBadge" className="ds-badge ds-badge-neutral">
                    Quận 1
                  </span>
                </div>
                {" "}
                <div className="station-reading">
                  <div>
                    <div className="reading-label">
                      Nồng độ bụi mịn PM2.5
                    </div>
                    {" "}
                    <div className="reading-num">
                      <strong id="stationPmValue">
                        42.5
                      </strong>
                      {" "}
                      <span>
                        µg/m³
                      </span>
                    </div>
                  </div>
                  {" "}
                  <span id="stationAqiBadge" className="aqi-status aqi-mod">
                    Trung bình
                  </span>
                </div>
                {" "}
                <div className="aqi-meter-wrap" aria-label="Thang đo mức độ bụi mịn PM2.5">
                  <div className="aqi-meter-bar">
                    <span className="aqi-seg-good" />
                    {" "}
                    <span className="aqi-seg-mod" />
                    {" "}
                    <span className="aqi-seg-poor" />
                    {" "}
                    <span className="aqi-seg-bad" />
                    {" "}
                    <span className="aqi-seg-vbad" />
                    {" "}
                    <span className="aqi-seg-haz" />
                    {" "}
                    <div id="aqiMeterMarker" className="aqi-meter-marker" style={{ left: "16%" } as CSSProperties} />
                  </div>
                  {" "}
                  <div className="aqi-meter-ticks">
                    <span>
                      0
                    </span>
                    <span>
                      25
                    </span>
                    <span>
                      50
                    </span>
                    <span>
                      100
                    </span>
                    <span>
                      150
                    </span>
                    <span>
                      250+
                    </span>
                  </div>
                </div>
                {" "}
                <p id="stationHealthAdvice" className="station-advice">
                  {" Chất lượng không khí ở mức chấp nhận được theo chuẩn QCVN 05:2023. "}
                </p>
              </div>
              {" "}
              <div className="ds-card chart-card">
                <div className="chart-top">
                  <h3>
                    Diễn biến PM2.5 tại trạm đo theo thời gian
                  </h3>
                  {" "}
                  <div className="chart-key">
                    <span>
                      <i className="key-line key-instant" />
                      Tức thời
                    </span>
                    {" "}
                    <span>
                      <i className="key-line key-mean" />
                      Trung bình
                    </span>
                  </div>
                </div>
                {" "}
                <div className="chart-wrap">
                  <canvas id="chartCanvas" />
                </div>
              </div>
            </div>
          </section>
        </main>
      </div>
      {/* ==================== VIEW 2: PHIẾU DỰ ĐOÁN 5 CÂU HỎI ==================== */}
      <div id="quizViewContainer" className="ds-quiz-container hidden">
        <div className="ds-quiz-header">
          <div>
            <h2>
              Phiếu dự đoán: Bụi mịn PM2.5 tại TP.HCM
            </h2>
            {" "}
            <p>
              Dự đoán cách khói bụi lan truyền trong thành phố trước khi kiểm chứng trực tiếp trên bản đồ.
            </p>
          </div>
          {" "}
          <div>
            <div className="quiz-progress-label">
              {"Đã chọn: "}
              <strong id="quizAnsweredCount">
                0
              </strong>
              /5 câu
            </div>
            {" "}
            <div className="ds-progress-track">
              <div id="quizProgressBar" className="ds-progress-fill" style={{ width: "0%" } as CSSProperties} />
            </div>
          </div>
        </div>
        {" "}
        <div id="quizScoreBanner" className="ds-quiz-score hidden">
          <div>
            <span id="quizScoreIcon" className="quiz-score-badge">
              Kết quả
            </span>
            {" "}
            <h3 id="quizScoreTitle" className="quiz-score-heading">
              Kết quả dự đoán
            </h3>
            {" "}
            <p id="quizScoreDesc" className="quiz-score-sub" />
          </div>
          {" "}
          <button type="button" onClick={() => { legacy.switchDustTab('sim'); }} className="ds-btn ds-btn-primary">
            Mở bản đồ kiểm chứng →
          </button>
        </div>
        {" "}
        <div id="quizCardsList" className="quiz-cards-stack" />
        {" "}
        <div className="quiz-actions-bar">
          <button type="button" id="btnSubmitDustQuiz" onClick={() => { legacy.submitDustQuiz(); }} className="ds-btn ds-btn-primary">
            Nộp dự đoán
          </button>
          {" "}
          <button type="button" onClick={() => { legacy.resetDustQuiz(); }} className="ds-btn">
            Làm lại
          </button>
          {" "}
          <button type="button" onClick={() => { legacy.switchDustTab('sim'); }} className="ds-btn ds-btn-subtle">
            Mở bản đồ TP.HCM →
          </button>
        </div>
      </div>
      <div id="dustToast" className="ds-toast" />
    </>
  );
}
