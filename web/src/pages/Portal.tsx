import { useLegacyPage } from '../lib/useLegacyPage';
import '../styles/pages/portal.css';

const legacy = window as unknown as Record<string, any>;

const engines = [
  () => import('../engines/theme.js'),
  () => import('../engines/logger-config.js'),
  () => import('../engines/research-logger.js'),
  () => import('../engines/portal.js')
];

export default function Portal() {
  useLegacyPage({"title": "Phòng Thí Nghiệm Mô Phỏng STEM", "accent": "", "className": ""}, engines);

  return (
    <>
      <div className="portal-shell">
        <header className="portal-header">
          <div className="portal-header-inner">
            <div className="portal-brand-cluster">
              <button type="button" className="portal-logo" onClick={() => { legacy.switchViewMode('hub'); }} aria-label="Về trang tổng quan STEM Studio">
                <span className="portal-logo-mark" aria-hidden="true">
                  <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="12" cy="12" r="2.6" />
                    {" "}
                    <path d="M12 2.5v4M12 17.5v4M4.9 4.9l2.8 2.8M16.3 16.3l2.8 2.8M2.5 12h4M17.5 12h4M4.9 19.1l2.8-2.8M16.3 7.7l2.8-2.8" />
                  </svg>
                </span>
                {" "}
                <span className="portal-logo-text">
                  <span className="portal-logo-title">
                    STEM Studio
                  </span>
                  {" "}
                  <span className="portal-logo-sub">
                    {"Mô phỏng ngẫu nhiên & khuếch tán"}
                  </span>
                </span>
              </button>
              {" "}
              <nav className="portal-nav" id="portalPrimaryNav" aria-label="Điều hướng chính">
                <button id="nav-hub" type="button" onClick={() => { legacy.switchViewMode('hub'); }} className="nav-btn active">
                  Tổng quan
                </button>
                {" "}
                <a href="#catalog-section" onClick={(event: any) => { legacy.jumpToPortalSection('catalog-section', event); }} className="nav-btn">
                  Thư viện (6)
                </a>
                {" "}
                <a href="#scale-bridge" onClick={(event: any) => { legacy.jumpToPortalSection('scale-bridge', event); }} className="nav-btn">
                  Lộ trình 4 tầng
                </a>
                {" "}
                <button type="button" onClick={(event: any) => { legacy.toggleModal('lanModal', event.currentTarget); }} className="nav-btn">
                  Lớp học LAN
                </button>
                {" "}
                <button type="button" onClick={(event: any) => { legacy.toggleModal('githubModal', event.currentTarget); }} className="nav-btn">
                  Triển khai
                </button>
              </nav>
            </div>
            {" "}
            <div className="portal-actions">
              <button type="button" id="mobileMenuBtn" className="ds-btn ds-btn-sm portal-menu-toggle" onClick={() => { legacy.toggleMobileDrawer(); }} aria-expanded="false" aria-controls="mobileNavDrawer">
                {" Danh mục "}
              </button>
              {" "}
              <button type="button" className="ds-theme-toggle" data-theme-toggle="" data-theme-compact="">
                Tối
              </button>
            </div>
          </div>
          {" "}
          <div id="mobileNavDrawer" className="mobile-nav-drawer hidden" role="region" aria-label="Danh mục di động">
            <div className="mobile-nav-links">
              <button type="button" className="mobile-nav-item" onClick={() => { legacy.switchViewMode('hub'); legacy.closeMobileDrawer(); }}>
                Trang tổng quan
              </button>
              {" "}
              <a href="#catalog-section" className="mobile-nav-item" onClick={(event: any) => { legacy.jumpToPortalSection('catalog-section', event); legacy.closeMobileDrawer(); }}>
                Thư viện 6 mô phỏng
              </a>
              {" "}
              <a href="#scale-bridge" className="mobile-nav-item" onClick={(event: any) => { legacy.jumpToPortalSection('scale-bridge', event); legacy.closeMobileDrawer(); }}>
                Lộ trình 4 tầng nhận thức
              </a>
              {" "}
              <button type="button" className="mobile-nav-item" onClick={(event: any) => { legacy.closeMobileDrawer(); legacy.toggleModal('lanModal', event.currentTarget); }}>
                Phòng học mạng LAN
              </button>
              {" "}
              <button type="button" className="mobile-nav-item" onClick={(event: any) => { legacy.closeMobileDrawer(); legacy.toggleModal('githubModal', event.currentTarget); }}>
                Hướng dẫn triển khai
              </button>
            </div>
          </div>
        </header>
        {" "}
        <main id="view-hub" className="portal-hub">
          <section className="hero-editorial" aria-labelledby="portalHeroHeading">
            <div className="hero-copy">
              <h1 id="portalHeroHeading">
                Quan sát hiện tượng tự nhiên qua mô phỏng tính toán trực tiếp
              </h1>
              {" "}
              <p className="hero-lead">
                {" Điều chỉnh nhiệt độ, trường gió, vật cản đô thị hoặc độ ẩm thảm thực vật để kiểm chứng mối liên hệ giữa chuyển động ngẫu nhiên của hạt vi mô và quá trình khuếch tán vĩ mô ngay trên trình duyệt. "}
              </p>
              {" "}
              <div className="hero-cta-row">
                <button type="button" onClick={() => { legacy.launchSimulation('dust'); }} className="ds-btn ds-btn-primary hero-cta-primary">
                  {" Mở bài trọng tâm: Bụi mịn TP.HCM "}
                </button>
                {" "}
                <button type="button" onClick={(event: any) => { legacy.toggleModal('lanModal', event.currentTarget); }} className="ds-btn hero-cta-secondary">
                  {" Mở phòng học mạng LAN "}
                </button>
              </div>
              {" "}
              <dl className="hero-facts" aria-label="Thông số hệ thống học liệu">
                <div className="hero-fact">
                  <dt>
                    Không gian thí nghiệm
                  </dt>
                  {" "}
                  <dd className="tabular-nums">
                    {"06 mô phỏng 2D & 3D"}
                  </dd>
                </div>
                {" "}
                <div className="hero-fact">
                  <dt>
                    Cam kết nhận thức POE
                  </dt>
                  {" "}
                  <dd className="tabular-nums">
                    04 bộ phiếu 5 câu hỏi
                  </dd>
                </div>
                {" "}
                <div className="hero-fact">
                  <dt>
                    Vận hành lớp học
                  </dt>
                  {" "}
                  <dd>
                    {"Tĩnh trên web & đồng bộ LAN"}
                  </dd>
                </div>
              </dl>
            </div>
            {" "}
            <aside id="scale-bridge" className="showcase-stage" aria-label="Cầu nối 4 tầng nhận thức từ vi mô đến vĩ mô">
              <div className="showcase-top">
                <span className="showcase-kicker">
                  Lộ trình nhận thức 4 tầng
                </span>
                {" "}
                <span className="showcase-scale-code" id="showcaseScaleCode">
                  TẦNG 03 / VĨ MÔ ĐÔ THỊ
                </span>
              </div>
              {" "}
              <div className="showcase-tabs" role="tablist" aria-label="Chọn tầng mô hình khoa học">
                <button type="button" role="tab" id="stage-tab-cooking" className="showcase-tab" aria-selected="false" aria-controls="showcasePanel" data-stage="cooking" onClick={() => { legacy.selectShowcaseStage('cooking'); }}>
                  <span className="st-num">
                    01
                  </span>
                  {" "}
                  <span className="st-lbl">
                    Vi mô
                  </span>
                </button>
                {" "}
                <button type="button" role="tab" id="stage-tab-drunk" className="showcase-tab" aria-selected="false" aria-controls="showcasePanel" data-stage="drunk" onClick={() => { legacy.selectShowcaseStage('drunk'); }}>
                  <span className="st-num">
                    02
                  </span>
                  {" "}
                  <span className="st-lbl">
                    Trung gian
                  </span>
                </button>
                {" "}
                <button type="button" role="tab" id="stage-tab-dust" className="showcase-tab active" aria-selected="true" aria-controls="showcasePanel" data-stage="dust" onClick={() => { legacy.selectShowcaseStage('dust'); }}>
                  <span className="st-num">
                    03
                  </span>
                  {" "}
                  <span className="st-lbl">
                    Vĩ mô
                  </span>
                </button>
                {" "}
                <button type="button" role="tab" id="stage-tab-fire" className="showcase-tab" aria-selected="false" aria-controls="showcasePanel" data-stage="fire" onClick={() => { legacy.selectShowcaseStage('fire'); }}>
                  <span className="st-num">
                    04
                  </span>
                  {" "}
                  <span className="st-lbl">
                    Phi tuyến
                  </span>
                </button>
              </div>
              {" "}
              <div id="showcasePanel" className="showcase-panel" role="tabpanel" aria-labelledby="stage-tab-dust">
                <div className="showcase-canvas">
                  <svg id="showcaseSvg" viewBox="0 0 460 184" width="460" height="184" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" />
                </div>
                {" "}
                <div className="showcase-meta">
                  <div className="showcase-eq" id="showcaseEquation">
                    dC = [∇·(K∇C) − ∇·(uC) − λC + S] dt + σ(C) dW
                  </div>
                  {" "}
                  <h2 className="showcase-title" id="showcaseTitle">
                    Bụi Mịn PM2.5 Tại TP.HCM
                  </h2>
                  {" "}
                  <p className="showcase-desc" id="showcaseDesc">
                    {" Kết hợp trường gió Navier-Stokes 2D quanh cao ốc, nguồn xe di động và tường cây xanh hấp thụ để phân tích điểm nóng ô nhiễm cục bộ so với quy chuẩn QCVN 05:2023. "}
                  </p>
                  {" "}
                  <div className="showcase-actions">
                    <button type="button" id="showcaseLaunchBtn" className="showcase-cta" onClick={() => { legacy.launchSimulation('dust'); }}>
                      {" Chạy mô phỏng này "}
                    </button>
                    {" "}
                    <span className="showcase-hint" id="showcaseHint">
                      Buổi 4 đến Buổi 6 · Tích hợp 5 câu dự đoán POE
                    </span>
                  </div>
                </div>
              </div>
            </aside>
          </section>
          {" "}
          <section id="catalog-section" className="catalog-section" aria-labelledby="catalogHeading">
            <div className="catalog-toolbar">
              <div className="catalog-title-group">
                <h2 id="catalogHeading">
                  Thư viện mô phỏng
                </h2>
                {" "}
                <span className="catalog-count" id="catalog-count-label">
                  Hiển thị 6 / 6 bài
                </span>
              </div>
              {" "}
              <div className="filter-pills" role="group" aria-label="Lọc mô phỏng theo chủ đề">
                <button type="button" className="filter-pill active" data-filter="all" aria-pressed="true" onClick={() => { legacy.filterCatalog('all'); }}>
                  Tất cả (6)
                </button>
                {" "}
                <button type="button" className="filter-pill" data-filter="environment" aria-pressed="false" onClick={() => { legacy.filterCatalog('environment'); }}>
                  {"Môi trường & Khí tượng"}
                </button>
                {" "}
                <button type="button" className="filter-pill" data-filter="physics" aria-pressed="false" onClick={() => { legacy.filterCatalog('physics'); }}>
                  {"Vật lý & Nhiệt"}
                </button>
                {" "}
                <button type="button" className="filter-pill" data-filter="probability" aria-pressed="false" onClick={() => { legacy.filterCatalog('probability'); }}>
                  Xác suất
                </button>
                {" "}
                <button type="button" className="filter-pill" data-filter="quiz" aria-pressed="false" onClick={() => { legacy.filterCatalog('quiz'); }}>
                  Có phiếu dự đoán (4)
                </button>
              </div>
            </div>
            {" "}
            <div id="sim-grid" className="catalog-architecture">
              <div className="flagship-pair" id="flagshipPair">
                <article className="sim-card flagship-item" data-sim-id="dust" data-accent="dust" data-category="environment" data-quiz="true">
                  <button type="button" className="flagship-visual" onClick={() => { legacy.launchSimulation('dust'); }} aria-label="Mở mô phỏng Bụi Mịn PM2.5 Tại TP.HCM">
                    <svg className="sim-svg" viewBox="0 0 460 190" width="460" height="190" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                      <path className="svg-water" d="M-10 154 C 70 142, 130 174, 215 150 C 295 128, 365 156, 470 132" strokeWidth="18" strokeLinecap="round" />
                      {" "}
                      <ellipse className="svg-plume-soft" cx="255" cy="94" rx="145" ry="44" transform="rotate(-7 255 94)" />
                      {" "}
                      <ellipse className="svg-plume-mid" cx="195" cy="100" rx="86" ry="27" transform="rotate(-7 195 100)" />
                      {" "}
                      <ellipse className="svg-plume-core" cx="136" cy="106" rx="34" ry="14" transform="rotate(-7 136 106)" />
                      {" "}
                      <path className="svg-flow" d="M52 108 C 115 102, 162 96, 210 72 C 254 50, 320 56, 405 48" strokeWidth="2" strokeDasharray="6 5" strokeLinecap="round" />
                      {" "}
                      <path className="svg-flow" d="M62 126 C 140 120, 198 118, 260 112 C 318 106, 366 94, 418 88" strokeWidth="2" strokeLinecap="round" />
                      {" "}
                      <polyline className="svg-flow" points="396,42 408,48 397,55" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                      {" "}
                      <rect className="svg-building" x="206" y="76" width="24" height="58" rx="3" />
                      {" "}
                      <rect className="svg-building" x="242" y="54" width="28" height="80" rx="3" />
                      {" "}
                      <rect className="svg-building" x="282" y="86" width="22" height="48" rx="3" />
                      {" "}
                      <circle className="svg-accent-fill" cx="122" cy="108" r="7" />
                      {" "}
                      <circle className="svg-accent-ring" cx="122" cy="108" r="14" strokeWidth="1.5" />
                      {" "}
                      <g transform="translate(338, 58)">
                        <rect className="svg-pill" x="0" y="0" width="84" height="26" rx="6" />
                        {" "}
                        <text className="svg-label" x="12" y="17">
                          AQI 68
                        </text>
                      </g>
                    </svg>
                  </button>
                  {" "}
                  <div className="flagship-body">
                    <div className="sim-meta-line">
                      <span className="sim-domain">
                        Bối cảnh trọng tâm · Không khí đô thị
                      </span>
                      {" "}
                      <span className="sim-spec">
                        Bản đồ GIS TP.HCM · 5 câu POE
                      </span>
                    </div>
                    {" "}
                    <h3>
                      Bụi Mịn PM2.5 Tại TP.HCM
                    </h3>
                    {" "}
                    <p className="sim-desc">
                      {" Khảo sát luồng khói bụi từ cảng, khu công nghiệp và dòng xe di chuyển qua các quận TP.HCM khi bị bẫy lại trong hẻm cao ốc hoặc được mưa rào và tường cây xanh hấp thụ. "}
                    </p>
                    {" "}
                    <div className="sim-actions">
                      <button type="button" onClick={() => { legacy.launchSimulation('dust'); }} className="ds-btn ds-btn-primary">
                        Mở mô phỏng
                      </button>
                      {" "}
                      <a id="link-direct-dust" href="/studio/dust" target="_blank" rel="noopener" className="ds-btn">
                        Mở tab riêng
                      </a>
                    </div>
                  </div>
                </article>
                {" "}
                <article className="sim-card flagship-item" data-sim-id="fire" data-accent="fire" data-category="environment" data-quiz="true">
                  <button type="button" className="flagship-visual" onClick={() => { legacy.launchSimulation('fire'); }} aria-label="Mở mô phỏng Cháy Rừng 2D và 3D">
                    <svg className="sim-svg" viewBox="0 0 460 190" width="460" height="190" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                      <path className="svg-contour" d="M-10 160 C 90 120, 170 40, 265 44 C 350 48, 405 110, 470 135" strokeWidth="1.5" />
                      {" "}
                      <path className="svg-contour" d="M25 178 C 115 135, 182 68, 262 72 C 332 76, 382 126, 445 154" strokeWidth="1.5" />
                      {" "}
                      <path className="svg-firebreak" d="M276 26 L 308 168" strokeWidth="9" strokeLinecap="round" />
                      {" "}
                      <path className="svg-plume-soft" d="M78 138 C 92 84, 154 56, 218 68 C 254 75, 264 114, 240 144 C 212 174, 108 176, 78 138 Z" />
                      {" "}
                      <path className="svg-plume-mid" d="M126 130 C 142 88, 188 72, 232 82 C 258 88, 264 118, 242 138 C 216 160, 140 158, 126 130 Z" />
                      {" "}
                      <path className="svg-accent-stroke" d="M214 66 C 246 72, 265 98, 256 128 C 248 150, 224 162, 198 164" strokeWidth="4" strokeLinecap="round" />
                      {" "}
                      <path className="svg-flow" d="M252 84 C 288 68, 326 68, 356 80" strokeWidth="1.8" strokeDasharray="4 4" strokeLinecap="round" />
                      {" "}
                      <circle className="svg-accent-fill" cx="348" cy="78" r="4" />
                      {" "}
                      <circle className="svg-accent-fill" cx="372" cy="96" r="3" />
                      {" "}
                      <g className="svg-tree">
                        <polygon points="366,120 356,142 376,142" />
                        {" "}
                        <polygon points="392,110 380,136 404,136" />
                        {" "}
                        <polygon points="418,124 408,146 428,146" />
                      </g>
                      {" "}
                      <g transform="translate(328, 24)">
                        <rect className="svg-pill" x="0" y="0" width="98" height="26" rx="6" />
                        {" "}
                        <text className="svg-label" x="12" y="17">
                          Gió 9 m/s
                        </text>
                      </g>
                    </svg>
                  </button>
                  {" "}
                  <div className="flagship-body">
                    <div className="sim-meta-line">
                      <span className="sim-domain">
                        Mô-đun chuyển giao · Hệ phi tuyến
                      </span>
                      {" "}
                      <span className="sim-spec">
                        {"2D & 3D đồng bộ · 5 câu POE"}
                      </span>
                    </div>
                    {" "}
                    <h3>
                      {"Cháy Rừng 2D & 3D"}
                    </h3>
                    {" "}
                    <p className="sim-desc">
                      {" So sánh mô hình truyền nhiệt tất định với hiện tượng tàn lửa bay ngẫu nhiên vượt qua đường băng cản lửa 9 m trên địa hình đồi dốc và khe núi chữ V. "}
                    </p>
                    {" "}
                    <div className="sim-actions">
                      <button type="button" onClick={() => { legacy.launchSimulation('fire'); }} className="ds-btn ds-btn-primary">
                        Mở mô phỏng
                      </button>
                      {" "}
                      <a id="link-direct-fire" href="/studio/fire" target="_blank" rel="noopener" className="ds-btn">
                        Mở tab riêng
                      </a>
                    </div>
                  </div>
                </article>
              </div>
              {" "}
              <div className="ledger-wrap" id="ledgerWrap">
                <div className="ledger-heading-row">
                  <span className="ledger-kicker">
                    {"Các mô phỏng nền tảng & mở rộng"}
                  </span>
                  {" "}
                  <span className="ledger-col-hint">
                    Nhấp vào tên bài hoặc nút bên phải để khởi chạy
                  </span>
                </div>
                {" "}
                <div className="sim-ledger">
                  <article className="sim-card ledger-row" data-sim-id="cooking" data-accent="cooking" data-category="physics" data-quiz="true">
                    <span className="ledger-idx tabular-nums">
                      01
                    </span>
                    {" "}
                    <button type="button" className="ledger-thumb" onClick={() => { legacy.launchSimulation('cooking'); }} aria-label="Mở mô phỏng Đun Nước và Chuyển Động Hạt">
                      <svg className="sim-svg" viewBox="0 0 180 92" width="132" height="68" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                        <rect className="svg-container-box" x="28" y="12" width="124" height="62" rx="8" strokeWidth="1.8" />
                        {" "}
                        <polyline className="svg-accent-stroke" points="48,56 68,40 62,26 88,32 104,22 122,42 134,34" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                        {" "}
                        <circle className="svg-accent-fill" cx="48" cy="56" r="4" />
                        {" "}
                        <circle className="svg-accent-fill" cx="104" cy="22" r="4.5" />
                        {" "}
                        <circle className="svg-dot-muted" cx="80" cy="54" r="3.5" />
                        {" "}
                        <rect className="svg-accent-fill" x="54" y="80" width="72" height="5" rx="2.5" />
                      </svg>
                    </button>
                    {" "}
                    <div className="ledger-main">
                      <div className="ledger-title-line">
                        <h3>
                          <button type="button" className="ledger-title-btn" onClick={() => { legacy.launchSimulation('cooking'); }}>
                            {"Đun Nước & Chuyển Động Hạt"}
                          </button>
                        </h3>
                        {" "}
                        <span className="ledger-domain">
                          Nhiệt học vi mô
                        </span>
                      </div>
                      {" "}
                      <p className="ledger-desc">
                        Phóng to từ nồi nước trên bếp vào buồng phân tử 3D để theo dõi va chạm nhiệt và vết đường đi gấp khúc của 10 hạt đánh dấu.
                      </p>
                    </div>
                    {" "}
                    <div className="ledger-spec">
                      3D WebGL · 5 câu POE
                    </div>
                    {" "}
                    <div className="ledger-actions">
                      <button type="button" onClick={() => { legacy.launchSimulation('cooking'); }} className="ds-btn ds-btn-primary ds-btn-sm">
                        Mở mô phỏng
                      </button>
                      {" "}
                      <a id="link-direct-cooking" href="/studio/cooking" target="_blank" rel="noopener" className="ds-btn ds-btn-sm" aria-label="Mở Đun Nước ở tab riêng">
                        Tab riêng
                      </a>
                    </div>
                  </article>
                  {" "}
                  <article className="sim-card ledger-row" data-sim-id="drunk" data-accent="drunk" data-category="probability" data-quiz="true">
                    <span className="ledger-idx tabular-nums">
                      02
                    </span>
                    {" "}
                    <button type="button" className="ledger-thumb" onClick={() => { legacy.launchSimulation('drunk'); }} aria-label="Mở mô phỏng Bước Đi Ngẫu Nhiên">
                      <svg className="sim-svg" viewBox="0 0 180 92" width="132" height="68" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                        <path className="svg-grid" d="M22 46H158M90 10V82" strokeWidth="1.2" />
                        {" "}
                        <circle className="svg-contour" cx="90" cy="46" r="28" strokeWidth="1.2" strokeDasharray="3 3" />
                        {" "}
                        <polyline className="svg-accent-stroke" points="90,46 104,46 104,30 120,30 120,52 138,52 138,24" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
                        {" "}
                        <circle className="svg-ink-fill" cx="90" cy="46" r="3.5" />
                        {" "}
                        <circle className="svg-accent-fill" cx="138" cy="24" r="4.5" />
                      </svg>
                    </button>
                    {" "}
                    <div className="ledger-main">
                      <div className="ledger-title-line">
                        <h3>
                          <button type="button" className="ledger-title-btn" onClick={() => { legacy.launchSimulation('drunk'); }}>
                            Bước Đi Ngẫu Nhiên
                          </button>
                        </h3>
                        {" "}
                        <span className="ledger-domain">
                          {"Xác suất & Xích Markov"}
                        </span>
                      </div>
                      {" "}
                      <p className="ledger-desc">
                        Kiểm chứng quy luật căn bậc hai trong không gian 1D, 2D, 3D và đối chiếu mẫu Monte Carlo với nghiệm ma trận Markov trên khu phố có tường chắn.
                      </p>
                    </div>
                    {" "}
                    <div className="ledger-spec">
                      1D đến 3D · 5 câu POE
                    </div>
                    {" "}
                    <div className="ledger-actions">
                      <button type="button" onClick={() => { legacy.launchSimulation('drunk'); }} className="ds-btn ds-btn-primary ds-btn-sm">
                        Mở mô phỏng
                      </button>
                      {" "}
                      <a id="link-direct-drunk" href="/studio/drunk" target="_blank" rel="noopener" className="ds-btn ds-btn-sm" aria-label="Mở Bước Đi Ngẫu Nhiên ở tab riêng">
                        Tab riêng
                      </a>
                    </div>
                  </article>
                  {" "}
                  <article className="sim-card ledger-row" data-sim-id="oil" data-accent="oil" data-category="environment" data-quiz="false">
                    <span className="ledger-idx tabular-nums">
                      03
                    </span>
                    {" "}
                    <button type="button" className="ledger-thumb" onClick={() => { legacy.launchSimulation('oil'); }} aria-label="Mở mô phỏng Vết Dầu Loang Trên Biển">
                      <svg className="sim-svg" viewBox="0 0 180 92" width="132" height="68" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                        <path className="svg-plume-soft" d="M32 50 C 38 30, 78 24, 122 34 C 148 40, 156 50, 146 60 C 134 70, 88 70, 54 64 C 36 60, 28 58, 32 50 Z" />
                        {" "}
                        <path className="svg-accent-stroke" d="M48 48 C 78 42, 112 44, 140 50" strokeWidth="2.2" strokeLinecap="round" />
                        {" "}
                        <polyline className="svg-accent-stroke" points="132,44 142,50 131,55" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                        {" "}
                        <circle className="svg-accent-fill" cx="48" cy="48" r="4.5" />
                      </svg>
                    </button>
                    {" "}
                    <div className="ledger-main">
                      <div className="ledger-title-line">
                        <h3>
                          <button type="button" className="ledger-title-btn" onClick={() => { legacy.launchSimulation('oil'); }}>
                            Vết Dầu Loang Trên Biển
                          </button>
                        </h3>
                        {" "}
                        <span className="ledger-domain">
                          Môi trường biển
                        </span>
                      </div>
                      {" "}
                      <p className="ledger-desc">
                        Đặt nguồn rò rỉ trên mặt biển 3D và quan sát váng dầu biến dạng dưới tác động đồng thời của hải lưu, gió bề mặt và độ cuộn rối sóng.
                      </p>
                    </div>
                    {" "}
                    <div className="ledger-spec">
                      {"3D & Bản đồ 2D"}
                    </div>
                    {" "}
                    <div className="ledger-actions">
                      <button type="button" onClick={() => { legacy.launchSimulation('oil'); }} className="ds-btn ds-btn-primary ds-btn-sm">
                        Mở mô phỏng
                      </button>
                      {" "}
                      <a id="link-direct-oil" href="/studio/oil" target="_blank" rel="noopener" className="ds-btn ds-btn-sm" aria-label="Mở Vết Dầu Loang ở tab riêng">
                        Tab riêng
                      </a>
                    </div>
                  </article>
                  {" "}
                  <article className="sim-card ledger-row" data-sim-id="weather" data-accent="weather" data-category="environment" data-quiz="false">
                    <span className="ledger-idx tabular-nums">
                      04
                    </span>
                    {" "}
                    <button type="button" className="ledger-thumb" onClick={() => { legacy.launchSimulation('weather'); }} aria-label="Mở mô phỏng Quỹ Đạo Bão 3D">
                      <svg className="sim-svg" viewBox="0 0 180 92" width="132" height="68" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                        <circle className="svg-container-box" cx="90" cy="46" r="34" strokeWidth="1.6" />
                        {" "}
                        <path className="svg-plume-soft" d="M114 58 C 98 48, 84 34, 70 20 L 58 32 C 76 44, 96 52, 114 58 Z" />
                        {" "}
                        <path className="svg-accent-stroke" d="M114 58 C 96 48, 82 38, 66 26" strokeWidth="2.2" strokeLinecap="round" />
                        {" "}
                        <circle className="svg-accent-fill" cx="114" cy="58" r="4.5" />
                      </svg>
                    </button>
                    {" "}
                    <div className="ledger-main">
                      <div className="ledger-title-line">
                        <h3>
                          <button type="button" className="ledger-title-btn" onClick={() => { legacy.launchSimulation('weather'); }}>
                            Quỹ Đạo Bão 3D
                          </button>
                        </h3>
                        {" "}
                        <span className="ledger-domain">
                          {"Khí tượng & Dự báo tổ hợp"}
                        </span>
                      </div>
                      {" "}
                      <p className="ledger-desc">
                        Chạm vào đại dương trên quả địa cầu 3D để khởi tạo tâm bão và quan sát hình nón bất định tỏa rộng theo số ngày dự báo.
                      </p>
                    </div>
                    {" "}
                    <div className="ledger-spec">
                      Quả địa cầu 3D
                    </div>
                    {" "}
                    <div className="ledger-actions">
                      <button type="button" onClick={() => { legacy.launchSimulation('weather'); }} className="ds-btn ds-btn-primary ds-btn-sm">
                        Mở mô phỏng
                      </button>
                      {" "}
                      <a id="link-direct-weather" href="/studio/weather" target="_blank" rel="noopener" className="ds-btn ds-btn-sm" aria-label="Mở Quỹ Đạo Bão ở tab riêng">
                        Tab riêng
                      </a>
                    </div>
                  </article>
                </div>
              </div>
              {" "}
              <div id="catalog-empty-state" className="catalog-empty hidden" role="status">
                <p>
                  Không có mô phỏng nào khớp với bộ lọc đang chọn.
                </p>
                {" "}
                <button type="button" className="ds-btn ds-btn-sm" onClick={() => { legacy.filterCatalog('all'); }}>
                  Hiển thị lại tất cả 6 mô phỏng
                </button>
              </div>
            </div>
            {" "}
          </section>
        </main>
        {" "}
        <div id="view-studio" className="studio-view hidden">
          <div className="studio-toolbar">
            <div className="studio-left">
              <button type="button" onClick={() => { legacy.switchViewMode('hub'); }} className="ds-btn ds-btn-sm">
                {" Quay lại thư viện "}
              </button>
              {" "}
              <div className="studio-divider" />
              {" "}
              <div className="studio-meta-wrap">
                <span id="studio-dot" className="studio-accent-dot" aria-hidden="true" />
                {" "}
                <div>
                  <div className="studio-meta-title">
                    <h2 id="studio-title">
                      Bụi Mịn PM2.5 Tại TP.HCM
                    </h2>
                    {" "}
                    <span id="studio-badge" className="ds-badge ds-badge-neutral">
                      Bản đồ TP.HCM
                    </span>
                  </div>
                  {" "}
                  <p id="studio-tag" className="studio-meta-tag">
                    Không khí đô thị
                  </p>
                </div>
              </div>
              {" "}
              <label htmlFor="studio-sim-select" className="sr-only">
                Chuyển nhanh bài mô phỏng
              </label>
              {" "}
              <select id="studio-sim-select" className="studio-sim-select" onChange={(event: any) => { legacy.launchSimulation(event.currentTarget.value); }}>
                <option value="dust">
                  Bụi Mịn PM2.5 Tại TP.HCM
                </option>
                <option value="fire">
                  {"Cháy Rừng 2D & 3D"}
                </option>
                <option value="cooking">
                  {"Đun Nước & Chuyển Động Hạt"}
                </option>
                <option value="drunk">
                  Bước Đi Ngẫu Nhiên
                </option>
                <option value="oil">
                  Vết Dầu Loang Trên Biển
                </option>
                <option value="weather">
                  Quỹ Đạo Bão 3D
                </option>
              </select>
            </div>
            {" "}
            <div className="studio-right">
              <div className="device-switcher" role="group" aria-label="Kích thước khung xem trước">
                <button type="button" onClick={() => { legacy.setStudioDevice('desktop'); }} id="dev-desktop" className="dev-btn active">
                  Máy tính
                </button>
                {" "}
                <button type="button" onClick={() => { legacy.setStudioDevice('tablet'); }} id="dev-tablet" className="dev-btn">
                  Tablet
                </button>
                {" "}
                <button type="button" onClick={() => { legacy.setStudioDevice('mobile'); }} id="dev-mobile" className="dev-btn">
                  Di động
                </button>
              </div>
              {" "}
              <button type="button" onClick={() => { legacy.reloadActiveSimulation(); }} className="ds-btn ds-btn-sm">
                Tải lại
              </button>
              {" "}
              <a id="studio-open-external" href="/studio/dust" target="_blank" rel="noopener" className="ds-btn ds-btn-sm">
                Tab riêng
              </a>
              {" "}
              <button type="button" onClick={() => { legacy.toggleStudioFullscreen(); }} className="ds-btn ds-btn-primary ds-btn-sm">
                Toàn màn hình
              </button>
            </div>
          </div>
          {" "}
          <div id="studio-stage" className="studio-stage">
            <div id="studio-loading" className="studio-loader" role="status" aria-live="polite">
              <div className="spinner" aria-hidden="true" />
              {" "}
              <span>
                Đang nạp không gian mô phỏng...
              </span>
            </div>
            {" "}
            <div id="studio-error" className="studio-error hidden" role="alert">
              <h3>
                Không tải được tệp mô phỏng
              </h3>
              {" "}
              <p>
                Kiểm tra lại thư mục nguồn hoặc mở trực tiếp tệp mô phỏng trong tab riêng.
              </p>
              {" "}
              <div className="studio-error-actions">
                {" "}
                <button type="button" className="ds-btn ds-btn-sm" onClick={() => { legacy.reloadActiveSimulation(); }}>
                  Thử tải lại
                </button>
              </div>
            </div>
            {" "}
            <div id="device-wrapper" className="device-desktop">
              <iframe id="simulation-frame" title="Khung tương tác mô phỏng STEM" width="1280" height="800" src="about:blank" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen" onLoad={() => { legacy.onFrameLoaded(); }} />
            </div>
          </div>
        </div>
        {" "}
        <footer className="portal-footer">
          <div className="portal-footer-inner">
            <div className="footer-brand-line">
              <strong>
                Phòng Thí Nghiệm Mô Phỏng STEM
              </strong>
              {" "}
              <span>
                {"Học liệu tương tác môn Toán, Vật lí & Tin học THPT"}
              </span>
            </div>
            {" "}
            <div className="footer-links">
              <button type="button" onClick={(event: any) => { legacy.toggleModal('githubModal', event.currentTarget); }} className="footer-link-btn">
                Hướng dẫn triển khai
              </button>
              {" "}
              <button type="button" onClick={(event: any) => { legacy.toggleModal('lanModal', event.currentTarget); }} className="footer-link-btn">
                Phòng học mạng LAN
              </button>
              {" "}
            </div>
          </div>
        </footer>
      </div>
      <div id="githubModal" className="modal-backdrop hidden" role="dialog" aria-modal="true" aria-labelledby="githubModalTitle" onClick={(event: any) => { legacy.onModalBackdropClick(event, 'githubModal'); }}>
        <div className="modal-card">
          <div className="modal-head">
            <div>
              <h3 id="githubModalTitle">
                Triển khai bản web tĩnh
              </h3>
              {" "}
              <p>
                Toàn bộ 6 bài mô phỏng đều chạy tĩnh trên trình duyệt, không yêu cầu cài đặt máy chủ phụ trợ.
              </p>
            </div>
            {" "}
            <button type="button" onClick={() => { legacy.toggleModal('githubModal'); }} className="modal-close" aria-label="Đóng hộp thoại hướng dẫn triển khai">
              ✕
            </button>
          </div>
          {" "}
          <ol className="modal-steps-list">
            <li className="modal-step">
              <strong>Bước 1: Build</strong>{" Chạy "}<code>npm run build</code>{" để tạo thư mục "}<code>web/dist</code>.
            </li>
            <li className="modal-step">
              <strong>Bước 2: Triển khai</strong>{" Đưa "}<code>web/dist</code>{" lên máy chủ tĩnh có chuyển mọi đường dẫn về "}<code>index.html</code>{" (đã cấu hình sẵn cho Vercel)."}
            </li>
            <li className="modal-step">
              <strong>Lưu ý</strong>{" Phòng học LAN cần máy chủ NestJS: "}<code>npm run start:api</code>.
            </li>
          </ol>
          {" "}
          <div className="modal-actions">
            <button type="button" onClick={() => { legacy.toggleModal('githubModal'); }} className="ds-btn ds-btn-primary">
              Đóng hướng dẫn
            </button>
          </div>
        </div>
      </div>
      <div id="lanModal" className="modal-backdrop hidden" role="dialog" aria-modal="true" aria-labelledby="lanModalTitle" onClick={(event: any) => { legacy.onModalBackdropClick(event, 'lanModal'); }}>
        <div className="modal-card">
          <div className="modal-head">
            <div>
              <h3 id="lanModalTitle">
                Chế độ lớp học tương tác qua mạng LAN
              </h3>
              {" "}
              <p>
                Học sinh quét mã QR trên điện thoại hoặc máy tính bảng để gửi phiếu dự đoán trực tiếp lên màn hình giáo viên.
              </p>
            </div>
            {" "}
            <button type="button" onClick={() => { legacy.toggleModal('lanModal'); }} className="modal-close" aria-label="Đóng hộp thoại phòng học mạng LAN">
              ✕
            </button>
          </div>
          {" "}
          <div className="modal-step">
            <strong>
              Khởi động máy chủ cục bộ trên máy giáo viên
            </strong>
            {" Mở Terminal tại thư mục dự án và chạy lệnh: "}
            <code className="modal-code">
              {"npm run build && npm run build:api && npm run start:api"}
            </code>
          </div>
          {" "}
          <div className="modal-grid-2">
            <div className="modal-step">
              <strong>
                Bài Đun nước (Cooking)
              </strong>
              {" Giáo viên: "}
              <a href="/classroom/teacher_cooking" target="_blank" rel="noopener">
                /classroom/teacher_cooking
              </a>
              <br />
              {" Học sinh: "}
              <a href="/classroom/student_cooking" target="_blank" rel="noopener">
                /classroom/student_cooking
              </a>
            </div>
            {" "}
            <div className="modal-step">
              <strong>
                Bài Bước đi ngẫu nhiên (Drunk)
              </strong>
              {" Giáo viên: "}
              <a href="/classroom/teacher_drunk" target="_blank" rel="noopener">
                /classroom/teacher_drunk
              </a>
              <br />
              {" Học sinh: "}
              <a href="/classroom/student_drunk" target="_blank" rel="noopener">
                /classroom/student_drunk
              </a>
            </div>
          </div>
          {" "}
          <div className="modal-actions">
            <button type="button" onClick={() => { legacy.toggleModal('lanModal'); }} className="ds-btn ds-btn-primary">
              Đóng
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
