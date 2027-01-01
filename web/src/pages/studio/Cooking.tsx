import type { CSSProperties } from 'react';
import { useLegacyPage } from '../../lib/useLegacyPage';
import '../../styles/pages/cooking.css';

const legacy = window as unknown as Record<string, any>;

const engines = [
  () => import('../../engines/theme.js'),
  () => import('../../engines/logger-config.js'),
  () => import('../../engines/research-logger.js'),
  () => import('../../engines/simulations/cooking.js')
];

export default function Cooking() {
  useLegacyPage({"title": "Mô phỏng Đun Nước & Chuyển Động Hạt", "accent": "cooking", "className": ""}, engines);

  return (
    <>
      {/* THANH TIÊU ĐỀ CỐ ĐỊNH GỌN */}
      <header id="top-header-window" className="ds-topbar">
        <div className="ds-brand">
          <span className="ds-brand-dot" />
          {" "}
          <h1 className="ds-brand-title">
            {"Đun Nước & Chuyển Động Hạt"}
          </h1>
          {" "}
          <p id="status-text" className="ds-brand-sub">
            Góc nhìn vĩ mô: Nồi nước trên bếp
          </p>
        </div>
        {" "}
        <div className="ds-topbar-actions">
          <div className="ds-tabs">
            <button type="button" className="ds-tab active" id="tab-nav-sim" onClick={() => { legacy.switchMainTab('sim'); }}>
              Mô phỏng
            </button>
            {" "}
            <button type="button" className="ds-tab" id="tab-nav-quiz" onClick={() => { legacy.switchMainTab('quiz'); }}>
              <span>
                Câu hỏi dự đoán
              </span>
              {" "}
              <span className="ds-badge" id="quiz-badge-counter">
                0/5
              </span>
            </button>
          </div>
          {" "}
          <button type="button" className="ds-theme-toggle" data-theme-toggle="" data-theme-compact="">
            Giao diện tối
          </button>
        </div>
      </header>
      <div className="container">
        {/* GIAO DIỆN NỒI NƯỚC (MACRO VIEW) */}
        {" "}
        <div id="macro-view">
          <div className="macro-card">
            <div className="macro-head">
              <h2>
                {"Đun nóng nồi nước & quan sát bên trong"}
              </h2>
              {" "}
              <p className="macro-instruction">
                Bật bếp để cấp nhiệt cho đáy nồi, hoặc nhấp trực tiếp vào lòng nước để phóng to vào buồng phân tử 3D.
              </p>
            </div>
            {" "}
            <div className="macro-stage">
              <div className="stove-container" role="button" tabIndex={0} aria-label="Phóng to vào buồng phân tử nước 3D" onClick={() => { legacy.enterMicroView(); }} onKeyDown={(event: any) => { if(event.key==='Enter'||event.key===' '){event.preventDefault();legacy.enterMicroView();}; }}>
                <div className="pot">
                  <div className="pot-rim" />
                  {" "}
                  <div className="pot-handle-left" />
                  {" "}
                  <div className="pot-handle-right" />
                  {" "}
                  <div className="water">
                    <div className="water-surface-line" />
                    {" "}
                    <div className="water-text">
                      {" Nhấp vào nước để xem bên trong (3D) "}
                      <span>
                        {"Quan sát các hạt va chạm & lan truyền nhiệt"}
                      </span>
                    </div>
                  </div>
                </div>
                {" "}
                <div className="stove">
                  <div className="stove-knob" />
                  {" "}
                  <div className="stove-knob" />
                  {" "}
                  <div className="fire" id="macro-fire">
                    <div className="flame" />
                    {" "}
                    <div className="flame" />
                    {" "}
                    <div className="flame" />
                    {" "}
                    <div className="flame" />
                  </div>
                </div>
              </div>
            </div>
            {" "}
            <div className="macro-controls">
              <button type="button" className="ds-btn ds-btn-primary macro-btn-lg" id="toggle-stove-btn" onClick={(event: any) => { legacy.toggleStove(event); }}>
                Bật bếp đun
              </button>
              {" "}
              <button type="button" className="ds-btn macro-btn-lg" onClick={() => { legacy.enterMicroView(); }}>
                Phóng to buồng hạt 3D
              </button>
            </div>
          </div>
        </div>
        {" "}
        {/* NÚT QUAY LẠI KHI ĐANG Ở 3D */}
        {" "}
        <button type="button" className="ds-btn back-btn" id="back-btn" onClick={() => { legacy.returnToMacroView(); }}>
          Quay lại nồi nước
        </button>
        {" "}
        {/* MÔ PHỎNG 3D MICRO VIEW */}
        {" "}
        <div id="micro-view">
          <div id="canvas-container" />
        </div>
        {" "}
        {/* GIAO DIỆN PHIẾU DỰ ĐOÁN HIỆN TƯỢNG (5 CÂU HỎI) */}
        {" "}
        <div id="quiz-view">
          <div className="ds-quiz-container">
            <div className="ds-quiz-header">
              <div>
                <h2>
                  Phiếu dự đoán trước khi thí nghiệm
                </h2>
                {" "}
                <p>
                  Thử dự đoán chuyển động của các hạt trong nước khi đun nóng, sau đó mở mô phỏng 3D để kiểm chứng.
                </p>
              </div>
              {" "}
              <div>
                <div className="quiz-progress-label">
                  {"Đã chọn: "}
                  <strong id="quiz-answered-count">
                    0
                  </strong>
                  /5 câu
                </div>
                {" "}
                <div className="ds-progress-track">
                  <div className="ds-progress-fill" id="quiz-progress-bar" style={{ width: "0%" } as CSSProperties} />
                </div>
              </div>
            </div>
            {" "}
            <div className="ds-quiz-score" id="quiz-score-banner" style={{ display: "none" } as CSSProperties}>
              <div>
                <span id="quiz-score-icon" className="quiz-score-badge">
                  Kết quả
                </span>
                {" "}
                <h4 id="quiz-score-title" className="quiz-score-heading">
                  Kết quả dự đoán
                </h4>
                {" "}
                <p id="quiz-score-desc" className="quiz-score-sub" />
              </div>
            </div>
            {" "}
            <div id="quiz-cards-container" className="quiz-cards-stack">
              {/* Render tự động bằng JS */}
            </div>
            {" "}
            <div className="quiz-actions-bar">
              <button type="button" className="ds-btn ds-btn-primary" id="btn-submit-quiz" onClick={() => { legacy.submitQuiz(); }}>
                Nộp dự đoán
              </button>
              {" "}
              <button type="button" className="ds-btn" id="btn-reset-quiz" onClick={() => { legacy.resetQuiz(); }}>
                Làm lại
              </button>
              {" "}
              <button type="button" className="ds-btn ds-btn-subtle" id="btn-go-sim" onClick={() => { legacy.startSimFromQuiz(); }}>
                Mở mô phỏng 3D kiểm chứng
              </button>
            </div>
          </div>
        </div>
        {" "}
        {/* BẢNG ĐIỀU KHIỂN THAM SỐ MÔ PHỎNG 3D */}
        {" "}
        <aside className="controls-panel" id="controls-panel">
          <button type="button" className="panel-peek-tab" id="panel-peek-tab" onClick={() => { legacy.toggleControlsPanel(); }} title="Mở hoặc thu gọn bảng điều khiển" aria-label="Mở hoặc thu gọn bảng điều khiển">
            <span className="peek-tab-label">
              Điều khiển
            </span>
            {" "}
            <span className="peek-tab-arrow" id="peek-tab-arrow" aria-hidden="true">
              ◀
            </span>
          </button>
          {" "}
          <div className="controls-panel-inner">
            <div className="panel-header-row">
              <h3>
                Điều khiển buồng hạt 3D
              </h3>
              {" "}
              <div className="panel-header-tools">
                <button type="button" className="btn-icon-panel" id="btn-pin-panel" onClick={() => { legacy.togglePinControlsPanel(); }} title="Ghim bảng cố định">
                  <span id="pin-icon">
                    Ghim
                  </span>
                </button>
                {" "}
                <button type="button" className="btn-icon-panel" onClick={() => { legacy.collapseControlsPanelManually(); }} title="Thu gọn bảng">
                  <span>
                    ✕
                  </span>
                </button>
              </div>
            </div>
            {" "}
            <div className="panel-hint-bar" id="panel-hint-bar">
              Bảng tự thu gọn khi đưa chuột ra xa
            </div>
            {" "}
            {/* Thước đo lan tỏa nhiệt độ phân lớp */}
            {" "}
            <div className="thermal-gradient-panel">
              <div className="thermal-row">
                <span>
                  Mặt nước (trên)
                </span>
                {" "}
                <span className="thermal-badge cool" id="val-temp-top">
                  0.1
                </span>
              </div>
              {" "}
              <div className="thermal-bar-container">
                <div className="thermal-bar-fill" id="thermal-bar-fill" />
              </div>
              {" "}
              <div className="thermal-row">
                <span>
                  Đáy nồi (gần bếp)
                </span>
                {" "}
                <span className="thermal-badge hot" id="val-temp-bottom">
                  0.1
                </span>
              </div>
            </div>
            {" "}
            <div className="control-item">
              <label htmlFor="param-temp">
                <span>
                  Nhiệt độ trung bình
                </span>
                <span className="ctrl-num" id="val-temp">
                  0.1
                </span>
              </label>
              {" "}
              <input type="range" id="param-temp" min="0.1" max="5.0" step="0.1" defaultValue="0.1" onInput={(event: any) => { event.currentTarget.title=event.currentTarget.value; legacy.setGlobalTemperatureManual(parseFloat(event.currentTarget.value)); }} />
            </div>
            {" "}
            <div className="control-item">
              <label htmlFor="param-size">
                <span>
                  Kích thước hạt
                </span>
                <span className="ctrl-num" id="val-size">
                  0.5
                </span>
              </label>
              {" "}
              <input type="range" id="param-size" min="0.5" max="2.5" step="0.1" defaultValue="0.5" onInput={(event: any) => { event.currentTarget.title=event.currentTarget.value; document.getElementById('val-size')!.innerText=parseFloat(event.currentTarget.value).toFixed(1); legacy.params.particleSize=parseFloat(event.currentTarget.value); legacy.updateParticlesConfig(); }} />
            </div>
            {" "}
            <div className="control-item">
              <label htmlFor="param-mass">
                <span>
                  Khối lượng hạt
                </span>
                <span className="ctrl-num" id="val-mass">
                  0.2
                </span>
              </label>
              {" "}
              <input type="range" id="param-mass" min="0.2" max="5.0" step="0.2" defaultValue="0.2" onInput={(event: any) => { event.currentTarget.title=event.currentTarget.value; document.getElementById('val-mass')!.innerText=parseFloat(event.currentTarget.value).toFixed(1); legacy.params.particleMass=parseFloat(event.currentTarget.value); legacy.updateParticlesConfig(); }} />
            </div>
            {" "}
            <div className="control-item">
              <label htmlFor="param-extra">
                <span>
                  Số hạt thêm vào
                </span>
                <span className="ctrl-num" id="val-extra">
                  0
                </span>
              </label>
              {" "}
              <input type="range" id="param-extra" min="0" max="150" step="10" defaultValue="0" onInput={(event: any) => { event.currentTarget.title=event.currentTarget.value; document.getElementById('val-extra')!.innerText=event.currentTarget.value; legacy.params.extraCount=parseInt(event.currentTarget.value); legacy.adjustExtraParticles(); }} />
            </div>
            {" "}
            <div className="panel-btn-stack">
              <button type="button" className="ds-btn ds-btn-primary" onClick={() => { legacy.toggleStoveMicro(); }} id="stove-micro-btn">
                Bật bếp đun
              </button>
              {" "}
              <button type="button" className="ds-btn" id="toggle-trail-btn" onClick={() => { legacy.toggleTrails(); }}>
                Hiện vết đường đi (10 hạt)
              </button>
              {" "}
              <button type="button" className="ds-btn ds-btn-subtle" id="reset-cooking-btn" onClick={() => { legacy.resetCookingParams(); }}>
                Đặt lại mặc định
              </button>
            </div>
            {" "}
            <details className="ds-advanced">
              <summary>
                Ghi chú quan sát
              </summary>
              {" "}
              <div className="ds-advanced-body">
                <p className="legend">
                  {" Khi bật bếp, lớp nước sát đáy nhận nhiệt nóng lên trước rồi truyền dần lên trên. 10 hạt đánh dấu màu giúp theo dõi rõ đường đi gấp khúc sau mỗi lần va chạm. "}
                </p>
              </div>
            </details>
          </div>
        </aside>
      </div>
    </>
  );
}
