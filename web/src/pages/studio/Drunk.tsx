import type { CSSProperties } from 'react';
import { useLegacyPage } from '../../lib/useLegacyPage';
import '../../styles/pages/drunk.css';

const legacy = window as unknown as Record<string, any>;

const engines = [
  () => import('../../engines/theme.js'),
  () => import('../../engines/logger-config.js'),
  () => import('../../engines/research-logger.js'),
  () => import('../../engines/simulations/drunk.js')
];

export default function Drunk() {
  useLegacyPage({"title": "Mô phỏng Bước Đi Ngẫu Nhiên", "accent": "drunk", "className": ""}, engines);

  return (
    <>
      {/* THANH TIÊU ĐỀ TRÊN CÙNG */}
      <header className="ds-topbar">
        <div className="ds-brand">
          <span className="ds-brand-dot" />
          {" "}
          <h1 className="ds-brand-title">
            Bước Đi Ngẫu Nhiên
          </h1>
          {" "}
          <p className="ds-brand-sub">
            Khảo sát chuyển động ngẫu nhiên trong không gian mở và khu phố có vật cản
          </p>
        </div>
        {" "}
        <div className="ds-topbar-actions">
          <div className="ds-tabs">
            <button id="tabNavSim" type="button" onClick={() => { legacy.switchMainTab('sim'); }} className="ds-tab active">
              Mô phỏng
            </button>
            {" "}
            <button id="tabNavQuiz" type="button" onClick={() => { legacy.switchMainTab('quiz'); }} className="ds-tab">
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
          <button type="button" className="ds-theme-toggle" data-theme-toggle="" data-theme-compact="">
            Giao diện tối
          </button>
        </div>
      </header>
      {/* ==================== 1. GIAO DIỆN MÔ PHỎNG ==================== */}
      <div id="simView" className="drunk-page">
        {/* Thanh chọn chế độ con */}
        {" "}
        <div className="submode-bar">
          <div className="ds-tabs">
            <button id="subModeBasicBtn" type="button" onClick={() => { legacy.switchSubMode('basic'); }} className="ds-tab active">
              {" 1. Không gian mở (1D / 2D / 3D) "}
            </button>
            {" "}
            <button id="subModeUrbanBtn" type="button" onClick={() => { legacy.switchSubMode('urban'); }} className="ds-tab">
              {" 2. Đường phố có vật cản (2D) "}
            </button>
          </div>
        </div>
        {" "}
        {/* CHẾ ĐỘ 1: KHÔNG GIAN MỞ 1D / 2D / 3D */}
        {" "}
        <main id="basicModeMain" className="basic-grid">
          <aside className="ds-card side-panel">
            <div id="contextBox" className="context-card">
              <h3 id="contextTitle">
                Quảng trường (2D)
              </h3>
              {" "}
              <p id="contextDesc">
                {" Người đi đứng ở giữa quảng trường, mỗi bước rẽ ngẫu nhiên theo 1 trong 4 hướng Đông, Tây, Nam, Bắc với khả năng ngang nhau. "}
              </p>
            </div>
            {" "}
            <div className="ctrl-stack">
              <div className="ctrl-field">
                <label htmlFor="dimSelect">
                  Không gian di chuyển
                </label>
                {" "}
                <select id="dimSelect" defaultValue="2">
                  <option value="1">
                    1 chiều: Con hẻm thẳng (2 hướng)
                  </option>
                  <option value="2">
                    2 chiều: Quảng trường phẳng (4 hướng)
                  </option>
                  <option value="3">
                    3 chiều: Không trung (6 hướng)
                  </option>
                </select>
              </div>
              {" "}
              <div className="ctrl-field">
                <div className="ctrl-row">
                  <label htmlFor="numDrunks">
                    Số người cùng xuất phát
                  </label>
                  {" "}
                  <span id="numDrunksVal" className="ctrl-num">
                    5
                  </span>
                </div>
                {" "}
                <input type="range" id="numDrunks" min="1" max="50" defaultValue="5" />
              </div>
              {" "}
              <div className="ctrl-field">
                <div className="ctrl-row">
                  <label htmlFor="numSteps">
                    Tổng số bước đi
                  </label>
                  {" "}
                  <span id="numStepsVal" className="ctrl-num">
                    200
                  </span>
                </div>
                {" "}
                <input type="range" id="numSteps" min="10" max="500" defaultValue="200" />
              </div>
              {" "}
              <div className="ctrl-field">
                <div className="ctrl-row">
                  <label htmlFor="speed">
                    Tốc độ chạy (bước/giây)
                  </label>
                  {" "}
                  <span id="speedVal" className="ctrl-num">
                    30
                  </span>
                </div>
                {" "}
                <input type="range" id="speed" min="1" max="60" defaultValue="30" />
              </div>
            </div>
            {" "}
            <div className="action-grid">
              <button id="btnPlay" type="button" className="ds-btn ds-btn-primary">
                Chạy
              </button>
              {" "}
              <button id="btnPause" type="button" className="ds-btn">
                Tạm dừng
              </button>
              {" "}
              <button id="btnReset" type="button" className="ds-btn span-2">
                Tạo lượt đi mới
              </button>
            </div>
            {" "}
            <div className="step-readout">
              {" Tiến độ: "}
              <strong id="progressText">
                0
              </strong>
              {" / "}
              <span id="progressTotal">
                200
              </span>
              {" bước "}
            </div>
          </aside>
          {" "}
          <section className="ds-card charts-panel">
            <div className="basic-charts-grid">
              <div id="plotlyChart" className="plot-box" />
              {" "}
              <div id="plotlyDistanceChart" className="plot-box" />
            </div>
          </section>
        </main>
        {" "}
        {/* CHẾ ĐỘ 2: ĐƯỜNG PHỐ CÓ VẬT CẢN 2D */}
        {" "}
        <section id="urbanModeSection" className="urban-grid" style={{ display: "none" } as CSSProperties}>
          {/* CỘT TRÁI: ĐIỀU KHIỂN */}
          {" "}
          <aside className="ds-card side-panel">
            <div id="urbanContextBox" className="context-card">
              <h3 id="urbanContextTitle">
                Tình huống 1: Đi hoàn toàn ngẫu nhiên
              </h3>
              {" "}
              <p id="urbanContextDesc">
                {" Người đi chọn ngẫu nhiên một lối rẽ trống ở mỗi ngã tư, không nhớ hướng nhà và không giữ đà bước thẳng. "}
              </p>
            </div>
            {" "}
            {/* 4 Tình huống hành vi */}
            {" "}
            <div className="panel-group">
              <div className="group-title">
                Kiểu di chuyển mẫu
              </div>
              {" "}
              <div className="chip-grid">
                <button id="behavPreset-drunk" type="button" onClick={() => { legacy.applyBehaviorPreset('drunk'); }} className="preset-chip active">
                  <strong>
                    1. Ngẫu nhiên hoàn toàn
                  </strong>
                  {" "}
                  <span>
                    Không nhớ hướng · Không đà
                  </span>
                </button>
                {" "}
                <button id="behavPreset-inertia" type="button" onClick={() => { legacy.applyBehaviorPreset('inertia'); }} className="preset-chip">
                  <strong>
                    2. Có đà đi thẳng
                  </strong>
                  {" "}
                  <span>
                    Ít quay đầu ngược lại
                  </span>
                </button>
                {" "}
                <button id="behavPreset-crow" type="button" onClick={() => { legacy.applyBehaviorPreset('crow'); }} className="preset-chip">
                  <strong>
                    3. Nhắm hướng chim bay
                  </strong>
                  {" "}
                  <span>
                    Dễ kẹt khi gặp tường chắn
                  </span>
                </button>
                {" "}
                <button id="behavPreset-tipsy" type="button" onClick={() => { legacy.applyBehaviorPreset('tipsy'); }} className="preset-chip">
                  <strong>
                    {"4. Có định hướng & đà"}
                  </strong>
                  {" "}
                  <span>
                    Vừa nhớ hướng vừa giữ nhịp
                  </span>
                </button>
              </div>
            </div>
            {" "}
            {/* Công cụ chỉnh bản đồ & bản đồ mẫu */}
            {" "}
            <div className="panel-group">
              <div className="group-title">
                Bản đồ khu phố (21 × 21 ô)
              </div>
              {" "}
              <div className="chip-grid" style={{ marginBottom: "8px" } as CSSProperties}>
                <button id="urbanTool-wall" type="button" onClick={() => { legacy.setUrbanTool('wall'); }} className="urban-tool-btn active">
                  Vẽ / xóa tường
                </button>
                {" "}
                <button id="urbanTool-pub" type="button" onClick={() => { legacy.setUrbanTool('pub'); }} className="urban-tool-btn">
                  Đặt điểm đi (A)
                </button>
                {" "}
                <button id="urbanTool-home" type="button" onClick={() => { legacy.setUrbanTool('home'); }} className="urban-tool-btn">
                  Đặt đích nhà (H)
                </button>
                {" "}
                <button id="urbanTool-clear" type="button" onClick={() => { legacy.clearUrbanObstacles(); }} className="urban-tool-btn danger">
                  Xóa hết tường
                </button>
              </div>
              {" "}
              <div className="chip-grid">
                <button id="mapPreset-open" type="button" onClick={() => { legacy.applyMapPreset('open'); }} className="preset-chip">
                  1. Khu đất trống
                </button>
                {" "}
                <button id="mapPreset-utrap" type="button" onClick={() => { legacy.applyMapPreset('utrap'); }} className="preset-chip active">
                  2. Tường chắn chữ U
                </button>
                {" "}
                <button id="mapPreset-deadends" type="button" onClick={() => { legacy.applyMapPreset('deadends'); }} className="preset-chip">
                  3. Nhiều hẻm cụt
                </button>
                {" "}
                <button id="mapPreset-blocks" type="button" onClick={() => { legacy.applyMapPreset('blocks'); }} className="preset-chip">
                  4. Phố ô bàn cờ
                </button>
              </div>
            </div>
            {" "}
            {/* Cách tìm đường & Thanh trượt chính */}
            {" "}
            <div className="panel-group">
              <div className="group-title">
                {"Mức độ nhớ đường & Số lượng thử"}
              </div>
              {" "}
              <div className="seg-row" style={{ marginBottom: "10px" } as CSSProperties}>
                <button id="phiBtn-euclidean" type="button" onClick={() => { legacy.setUrbanPotential('euclidean'); }} className="phi-switch-btn active">
                  {" Nhắm thẳng đường chim bay "}
                </button>
                {" "}
                <button id="phiBtn-geodesic" type="button" onClick={() => { legacy.setUrbanPotential('geodesic'); }} className="phi-switch-btn">
                  {" Biết đường vòng qua tường "}
                </button>
              </div>
              {" "}
              <div className="ctrl-stack">
                <div className="ctrl-field">
                  <div className="ctrl-row">
                    <label htmlFor="urbanBeta">
                      Xu hướng đi về phía nhà
                    </label>
                    {" "}
                    <span id="urbanBetaVal" className="ctrl-num">
                      0.0
                    </span>
                  </div>
                  {" "}
                  <input type="range" id="urbanBeta" min="0" max="4" step="0.1" defaultValue="0" />
                </div>
                {" "}
                <div className="ctrl-field">
                  <div className="ctrl-row">
                    <label htmlFor="urbanGamma">
                      Đà bước thẳng
                    </label>
                    {" "}
                    <span id="urbanGammaVal" className="ctrl-num">
                      0.0
                    </span>
                  </div>
                  {" "}
                  <input type="range" id="urbanGamma" min="0" max="3" step="0.1" defaultValue="0" />
                </div>
                {" "}
                <div className="ctrl-2col">
                  <div className="ctrl-field">
                    <div className="ctrl-row">
                      <label htmlFor="urbanNumWalkers">
                        Số người đi
                      </label>
                      {" "}
                      <span id="urbanNumWalkersVal" className="ctrl-num">
                        60
                      </span>
                    </div>
                    {" "}
                    <input type="range" id="urbanNumWalkers" min="1" max="200" step="1" defaultValue="60" />
                  </div>
                  {" "}
                  <div className="ctrl-field">
                    <div className="ctrl-row">
                      <label htmlFor="urbanMaxSteps">
                        Số bước tối đa
                      </label>
                      {" "}
                      <span id="urbanMaxStepsVal" className="ctrl-num">
                        300
                      </span>
                    </div>
                    {" "}
                    <input type="range" id="urbanMaxSteps" min="50" max="1000" step="10" defaultValue="300" />
                  </div>
                </div>
              </div>
            </div>
            {" "}
            {/* Nút điều khiển chạy */}
            {" "}
            <div className="action-grid">
              <button id="btnUrbanPlay" type="button" onClick={() => { legacy.playUrbanSim(); }} className="ds-btn ds-btn-primary">
                Chạy
              </button>
              {" "}
              <button id="btnUrbanPause" type="button" onClick={() => { legacy.pauseUrbanSim(true); }} className="ds-btn">
                Tạm dừng
              </button>
              {" "}
              <button id="btnUrbanReset" type="button" onClick={() => { legacy.resetUrbanSim(); }} className="ds-btn span-2">
                Đặt lại lượt mới
              </button>
              {" "}
              <button id="btnUrbanFastMC" type="button" onClick={() => { legacy.runFastMonteCarlo1000(); }} className="ds-btn ds-btn-subtle span-2">
                {" Thử nhanh 1.000 người đi "}
              </button>
            </div>
            {" "}
            <div className="step-readout step-readout-between">
              <span>
                {"Bước: "}
                <strong id="urbanStepText">
                  0
                </strong>
                {" / "}
                <span id="urbanStepTotal">
                  300
                </span>
              </span>
              {" "}
              <span id="urbanEnsembleBadge" className="ds-badge ds-badge-neutral">
                60 người đi
              </span>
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
                    <label htmlFor="urbanSpeed">
                      Tốc độ mô phỏng (FPS)
                    </label>
                    {" "}
                    <span id="urbanSpeedVal" className="ctrl-num">
                      30
                    </span>
                  </div>
                  {" "}
                  <input type="range" id="urbanSpeed" min="1" max="60" step="1" defaultValue="30" />
                </div>
                {" "}
                <div className="check-list">
                  <label>
                    <input type="checkbox" id="togglePotentialLayer" defaultChecked={true} onChange={() => { legacy.updateUrbanOverlays(); }} />
                    {" Hiện màu khoảng cách tới nhà"}
                  </label>
                  {" "}
                  <label>
                    <input type="checkbox" id="toggleHeatmapLayer" defaultChecked={true} onChange={() => { legacy.updateUrbanOverlays(); }} />
                    {" Hiện vùng đi qua nhiều lần"}
                  </label>
                  {" "}
                  <label>
                    <input type="checkbox" id="toggleTrailsLayer" defaultChecked={true} onChange={() => { legacy.updateUrbanOverlays(); }} />
                    {" Hiện vết đường đi mờ"}
                  </label>
                  {" "}
                  <label>
                    <input type="checkbox" id="urbanLazyToggle" onChange={(event: any) => { legacy.toggleUrbanLazyReflection(event.currentTarget.checked); }} />
                    {" Va vào tường thì đứng lại 1 nhịp"}
                  </label>
                </div>
                {" "}
                <div className="adv-summary-box">
                  <div className="adv-row">
                    <span>
                      Xác suất lý thuyết:
                    </span>
                    {" "}
                    <strong id="kpiTheoryProb">
                      0.0%
                    </strong>
                  </div>
                  {" "}
                  <div className="adv-sub" id="kpiTheorySub">
                    Cuối lượt: --%
                  </div>
                  {" "}
                  <div className="adv-pills">
                    <span id="formulaBetaBadge" className="ds-badge ds-badge-neutral">
                      Xu hướng = 0.0
                    </span>
                    {" "}
                    <span id="formulaGammaBadge" className="ds-badge ds-badge-neutral">
                      Đà = 0.0
                    </span>
                    {" "}
                    <span id="formulaPhiBadge" className="ds-badge ds-badge-neutral">
                      Đường chim bay
                    </span>
                    {" "}
                    <span id="formulaBoundaryBadge" className="ds-badge ds-badge-neutral">
                      Rẽ lối trống
                    </span>
                  </div>
                </div>
              </div>
            </details>
          </aside>
          {" "}
          {/* CỘT PHẢI: CHỈ SỐ + BẢN ĐỒ KHU PHỐ + ĐỒ THỊ */}
          {" "}
          <div className="urban-main">
            <div id="urbanDisconnectAlert" className="urban-alert-banner hidden">
              <strong>
                Lối đi từ điểm xuất phát (A) đến Nhà (H) đang bị tường chắn kín.
              </strong>
              {" Hãy dùng công cụ "}
              <em>
                Vẽ / xóa tường
              </em>
              {" để mở ít nhất một lối thông trước khi chạy. "}
            </div>
            {" "}
            {/* 3 Thẻ chỉ số trực quan */}
            {" "}
            <div className="urban-kpi-row">
              <div className="ds-card urban-kpi-card">
                <div className="kpi-label">
                  Tỉ lệ đã về đến nhà
                </div>
                {" "}
                <div id="kpiEmpProb" className="kpi-value">
                  0.0%
                </div>
                {" "}
                <div id="kpiEmpSub" className="kpi-sub">
                  0 / 60 người đã tới đích
                </div>
              </div>
              {" "}
              <div className="ds-card urban-kpi-card">
                <div className="kpi-label">
                  Số bước trung bình để tới nhà
                </div>
                {" "}
                <div id="kpiMfpt" className="kpi-value">
                  --
                </div>
                {" "}
                <div id="kpiMfptSub" className="kpi-sub">
                  Dự kiến: -- bước
                </div>
              </div>
              {" "}
              <div className="ds-card urban-kpi-card">
                <div className="kpi-label">
                  Đường đi ngắn nhất (A → H)
                </div>
                {" "}
                <div id="kpiShortestPath" className="kpi-value">
                  --
                </div>
                {" "}
                <div id="kpiShortestSub" className="kpi-sub">
                  Khoảng cách thẳng: --
                </div>
              </div>
            </div>
            {" "}
            {/* Bản đồ 2D + Biểu đồ */}
            {" "}
            <div className="urban-visuals">
              <div className="ds-card map-card">
                <div className="card-bar">
                  <div className="card-bar-left">
                    <h3>
                      Sơ đồ khu phố (21 × 21)
                    </h3>
                    {" "}
                    <span id="urbanActiveToolBadge" className="ds-badge ds-badge-neutral">
                      Công cụ: Vẽ / xóa tường
                    </span>
                  </div>
                  {" "}
                  <div className="map-legend">
                    <span>
                      <i className="lg-box lg-pub" />
                      Điểm đi (A)
                    </span>
                    {" "}
                    <span>
                      <i className="lg-box lg-home" />
                      Nhà (H)
                    </span>
                    {" "}
                    <span>
                      <i className="lg-dot lg-walker" />
                      Người đi
                    </span>
                  </div>
                </div>
                {" "}
                <div className="urban-canvas-wrap">
                  <canvas id="urbanCanvas" width="630" height="630" />
                  {" "}
                  <div id="urbanCanvasTooltip" className="urban-canvas-tooltip hidden" />
                </div>
                {" "}
                <p className="map-hint">
                  Nhấp hoặc kéo chuột trên các ô để dựng thêm hoặc xóa bớt tường chắn.
                </p>
              </div>
              {" "}
              <div className="ds-card plot-card">
                <div className="card-bar">
                  <div className="ds-tabs">
                    <button id="urbanTabProbBtn" type="button" onClick={() => { legacy.switchUrbanPlotTab('prob'); }} className="ds-tab active">
                      {" Tỉ lệ về nhà theo bước "}
                    </button>
                    {" "}
                    <button id="urbanTabHistBtn" type="button" onClick={() => { legacy.switchUrbanPlotTab('hist'); }} className="ds-tab">
                      {" Phân bố số bước tới đích "}
                    </button>
                  </div>
                </div>
                {" "}
                <div id="urbanPlotlyChart" className="urban-plot-box" />
              </div>
            </div>
          </div>
        </section>
      </div>
      {/* ==================== 2. PHIẾU DỰ ĐOÁN 5 CÂU HỎI ==================== */}
      <div id="quizView" className="ds-quiz-container" style={{ display: "none" } as CSSProperties}>
        <div className="ds-quiz-header">
          <div>
            <h2>
              Phiếu dự đoán: Bước đi ngẫu nhiên
            </h2>
            {" "}
            <p>
              Dự đoán kết quả của các bước đi ngẫu nhiên trước khi chạy mô phỏng kiểm chứng.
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
            <h4 id="quizScoreTitle" className="quiz-score-heading">
              Kết quả dự đoán
            </h4>
            {" "}
            <p id="quizScoreDesc" className="quiz-score-sub" />
          </div>
        </div>
        {" "}
        <div id="quizCardsContainer" className="quiz-cards-stack" />
        {" "}
        <div className="quiz-actions-bar">
          <button id="btnSubmitQuiz" type="button" onClick={() => { legacy.submitQuiz(); }} className="ds-btn ds-btn-primary">
            Nộp dự đoán
          </button>
          {" "}
          <button id="btnResetQuiz" type="button" onClick={() => { legacy.resetQuiz(); }} className="ds-btn">
            Làm lại
          </button>
          {" "}
          <button id="btnGoSim" type="button" onClick={() => { legacy.startSimFromQuiz(); }} className="ds-btn ds-btn-subtle">
            Mở mô phỏng kiểm chứng →
          </button>
        </div>
      </div>
    </>
  );
}
