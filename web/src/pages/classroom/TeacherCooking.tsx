import type { CSSProperties } from 'react';
import { useLegacyPage } from '../../lib/useLegacyPage';
import '../../styles/pages/teachercooking.css';

const legacy = window as unknown as Record<string, any>;

const engines = [
  () => import('../../engines/theme.js'),
  () => import('../../engines/classroom/teacher_cooking.js')
];

export default function TeacherCooking() {
  useLegacyPage({"title": "Bảng Giáo Viên — Bài Đun Nước & Chuyển Động Hạt", "accent": "cooking", "className": ""}, engines);

  return (
    <>
      {/* THANH TIÊU ĐỀ GIÁO VIÊN */}
      <header className="ds-topbar">
        <div className="ds-brand">
          <span className="ds-brand-dot" />
          {" "}
          <h1 className="ds-brand-title">
            Bảng Điều Hành Giáo Viên
          </h1>
          {" "}
          <select onChange={(event: any) => { legacy.switchModule(event.currentTarget.value); }} aria-label="Chuyển bài học" defaultValue="cooking">
            <option value="cooking">
              {"Bài: Đun nước & chuyển động hạt"}
            </option>
            <option value="drunk">
              Bài: Bước đi ngẫu nhiên
            </option>
            <option value="portal">
              Về trang tổng quan
            </option>
          </select>
        </div>
        {" "}
        <div className="ds-topbar-actions">
          <span id="connStatusBadge" className="ds-badge ds-badge-success">
            <span className="cl-conn-dot" />
            {" "}
            <span id="connStatusText">
              Đang kết nối...
            </span>
          </span>
          {" "}
          <button type="button" onClick={() => { legacy.openQRModal(); }} className="ds-btn ds-btn-primary ds-btn-sm">
            Mã QR học sinh
          </button>
          {" "}
          <button type="button" onClick={() => { legacy.copyStudentUrl(); }} className="ds-btn ds-btn-sm">
            <span id="copyBtnText">
              Sao chép link
            </span>
          </button>
          {" "}
          <button type="button" className="ds-theme-toggle" data-theme-toggle="" data-theme-compact="">
            Giao diện tối
          </button>
        </div>
      </header>
      <div className="cl-page">
        {/* THANH CHUYỂN TAB & ĐỊA CHỈ LAN */}
        {" "}
        <nav className="cl-subbar">
          <div className="ds-tabs">
            <button id="tabBtnAnalytics" type="button" onClick={() => { legacy.switchTab('analytics'); }} className="ds-tab active">
              <span>
                Kết quả dự đoán
              </span>
              {" "}
              <span id="badgeSubmissions" className="ds-badge">
                0 đã nộp
              </span>
            </button>
            {" "}
            <button id="tabBtnSim" type="button" onClick={() => { legacy.switchTab('sim'); }} className="ds-tab">
              <span>
                Mô phỏng trình chiếu
              </span>
              {" "}
              <span id="broadcastBadge" className="ds-badge ds-badge-danger hidden">
                Đang phát
              </span>
            </button>
            {" "}
            <button id="tabBtnStudents" type="button" onClick={() => { legacy.switchTab('students'); }} className="ds-tab">
              <span>
                Danh sách học sinh
              </span>
            </button>
          </div>
          {" "}
          <div className="cl-ip-box">
            <span>
              Địa chỉ LAN:
            </span>
            {" "}
            <code id="displayLocalIp">
              127.0.0.1:8000
            </code>
          </div>
        </nav>
        {" "}
        {/* ==================== TAB 1: THỐNG KÊ CÂU TRẢ LỜI ==================== */}
        {" "}
        <main id="viewAnalytics" className="cl-view">
          <div className="cl-kpi-grid">
            <div className="ds-card cl-kpi-card">
              <div className="cl-kpi-label">
                Học sinh kết nối
              </div>
              {" "}
              <div className="cl-kpi-row">
                <span id="kpiTotalStudents" className="cl-kpi-num">
                  0
                </span>
                {" "}
                <span className="cl-kpi-meta">
                  Trực tuyến
                </span>
              </div>
            </div>
            {" "}
            <div className="ds-card cl-kpi-card">
              <div className="cl-kpi-label">
                Bài đã nộp
              </div>
              {" "}
              <div className="cl-kpi-row">
                <span id="kpiSubmittedCount" className="cl-kpi-num">
                  0
                </span>
                {" "}
                <span id="kpiSubmitRate" className="cl-kpi-meta">
                  0%
                </span>
              </div>
            </div>
            {" "}
            <div className="ds-card cl-kpi-card">
              <div className="cl-kpi-label">
                Điểm trung bình
              </div>
              {" "}
              <div className="cl-kpi-row">
                <span id="kpiAvgScore" className="cl-kpi-num">
                  0.0
                </span>
                {" "}
                <span className="cl-kpi-meta">
                  Thang 5
                </span>
              </div>
            </div>
            {" "}
            <div className="ds-card cl-kpi-card">
              <div className="cl-kpi-label">
                Trạng thái lớp
              </div>
              {" "}
              <div className="cl-kpi-row">
                <strong id="kpiQuizStatus">
                  Đang nhận bài
                </strong>
                {" "}
                <span id="kpiAnswerLockStatus" className="cl-kpi-meta">
                  Chưa mở đáp án
                </span>
              </div>
            </div>
          </div>
          {" "}
          <div className="ds-card cl-toolbar">
            <div className="cl-btn-group">
              <button id="btnUnlockAnswers" type="button" onClick={() => { legacy.toggleUnlockAnswers(); }} className="ds-btn ds-btn-primary">
                <span id="unlockIcon" />
                <span id="unlockText">
                  Mở đáp án cho học sinh
                </span>
              </button>
              {" "}
              <button id="btnToggleAccepting" type="button" onClick={() => { legacy.toggleAccepting(); }} className="ds-btn">
                <span id="acceptingIcon" />
                <span id="acceptingText">
                  Khóa nhận bài
                </span>
              </button>
              {" "}
              <button type="button" onClick={() => { legacy.generateMockStudents(); }} className="ds-btn ds-btn-subtle">
                {" Tạo 25 bài mẫu (Demo) "}
              </button>
            </div>
            {" "}
            <div className="cl-btn-group">
              <button type="button" onClick={() => { legacy.resetSession(); }} className="ds-btn ds-btn-danger">
                Làm mới phiên
              </button>
              {" "}
              <button type="button" onClick={() => { legacy.exportCSV(); }} className="ds-btn">
                Xuất CSV
              </button>
            </div>
          </div>
          {" "}
          <div className="ds-card cl-chart-card">
            <div className="cl-card-head">
              <h3>
                Phổ điểm dự đoán của lớp (0 – 5 điểm)
              </h3>
              {" "}
              <span className="cl-kpi-meta">
                Cập nhật trực tiếp
              </span>
            </div>
            {" "}
            <div id="chartScoreDist" className="cl-score-plot" />
          </div>
          {" "}
          <div className="cl-q-grid">
            <div className="ds-card cl-chart-card">
              <div className="cl-card-head">
                <div>
                  <span className="cl-q-topic">
                    {"Câu 1 • Nhiệt độ & tốc độ hạt"}
                  </span>
                  {" "}
                  <h4>
                    Khi nước nóng lên, chuyển động các hạt thay đổi ra sao?
                  </h4>
                </div>
                {" "}
                <span id="q1RateBadge" className="ds-badge ds-badge-success">
                  Đúng: 0%
                </span>
              </div>
              {" "}
              <div id="chartQ1" className="cl-q-plot" />
              {" "}
              <p className="cl-ans-note">
                <b>
                  Đáp án A:
                </b>
                {" Nước nóng hơn làm các hạt chuyển động hỗn loạn nhanh hơn và va chạm mạnh hơn."}
              </p>
            </div>
            {" "}
            <div className="ds-card cl-chart-card">
              <div className="cl-card-head">
                <div>
                  <span className="cl-q-topic">
                    Câu 2 • Hướng lan truyền nhiệt
                  </span>
                  {" "}
                  <h4>
                    Khi mới bật bếp dưới đáy nồi, phần nước nào nóng lên trước?
                  </h4>
                </div>
                {" "}
                <span id="q2RateBadge" className="ds-badge ds-badge-success">
                  Đúng: 0%
                </span>
              </div>
              {" "}
              <div id="chartQ2" className="cl-q-plot" />
              {" "}
              <p className="cl-ans-note">
                <b>
                  Đáp án B:
                </b>
                {" Lớp nước sát đáy nóng và chuyển động nhanh trước rồi mới truyền dần lên mặt nước."}
              </p>
            </div>
            {" "}
            <div className="ds-card cl-chart-card">
              <div className="cl-card-head">
                <div>
                  <span className="cl-q-topic">
                    Câu 3 • Hạt nặng và hạt nhẹ
                  </span>
                  {" "}
                  <h4>
                    Ở cùng nhiệt độ, hạt nặng hơn chuyển động khác hạt nhẹ thế nào?
                  </h4>
                </div>
                {" "}
                <span id="q3RateBadge" className="ds-badge ds-badge-success">
                  Đúng: 0%
                </span>
              </div>
              {" "}
              <div id="chartQ3" className="cl-q-plot" />
              {" "}
              <p className="cl-ans-note">
                <b>
                  Đáp án A:
                </b>
                {" Hạt nặng di chuyển chậm, đầm hơn và ít bị bật ngoặt gấp khi va chạm."}
              </p>
            </div>
            {" "}
            <div className="ds-card cl-chart-card">
              <div className="cl-card-head">
                <div>
                  <span className="cl-q-topic">
                    Câu 4 • Hình dạng vết đường đi
                  </span>
                  {" "}
                  <h4>
                    Vết di chuyển của một hạt được đánh dấu màu có hình dạng gì?
                  </h4>
                </div>
                {" "}
                <span id="q4RateBadge" className="ds-badge ds-badge-success">
                  Đúng: 0%
                </span>
              </div>
              {" "}
              <div id="chartQ4" className="cl-q-plot" />
              {" "}
              <p className="cl-ans-note">
                <b>
                  Đáp án A:
                </b>
                {" Đường gấp khúc ngẫu nhiên, đổi hướng liên tục sau mỗi lần va chạm."}
              </p>
            </div>
            {" "}
            <div className="ds-card cl-chart-card span-2">
              <div className="cl-card-head">
                <div>
                  <span className="cl-q-topic">
                    Câu 5 • Mật độ hạt trong bình
                  </span>
                  {" "}
                  <h4>
                    Khi thêm nhiều hạt vào cùng một chiếc nồi, điều gì dễ nhận thấy nhất?
                  </h4>
                </div>
                {" "}
                <span id="q5RateBadge" className="ds-badge ds-badge-success">
                  Đúng: 0%
                </span>
              </div>
              {" "}
              <div id="chartQ5" className="cl-q-plot" />
              {" "}
              <p className="cl-ans-note">
                <b>
                  Đáp án A:
                </b>
                {" Khoảng trống thu hẹp nên các hạt chạm nhau dày hơn, đoạn đi thẳng giữa hai lần chạm ngắn lại."}
              </p>
            </div>
          </div>
        </main>
        {" "}
        {/* ==================== TAB 2: MÔ PHỎNG TRÌNH CHIẾU ==================== */}
        {" "}
        <main id="viewSim" className="cl-view" style={{ display: "none" } as CSSProperties}>
          <div className="ds-card cl-broadcast-bar">
            <div>
              <h3>
                Đồng bộ màn hình mô phỏng xuống điện thoại học sinh
              </h3>
              {" "}
              <p>
                Khi bật, thao tác bật bếp hoặc chuyển sang góc nhìn 3D sẽ hiển thị trực tiếp trên máy học sinh.
              </p>
            </div>
            {" "}
            <label className="cl-switch-label">
              <input type="checkbox" id="broadcastToggle" onChange={(event: any) => { legacy.toggleBroadcast(event.currentTarget.checked); }} />
              {" "}
              <span id="broadcastLabel">
                Chưa phát sóng
              </span>
            </label>
          </div>
          {" "}
          <div className="cl-sim-grid">
            <aside className="ds-card cl-sim-sidebar">
              <div className="ds-tabs" style={{ width: "100%" } as CSSProperties}>
                <button id="btnViewMacro" type="button" onClick={() => { legacy.switchSimViewMode('macro'); }} className="ds-tab active" style={{ flex: "1", justifyContent: "center" } as CSSProperties}>
                  Nồi nước
                </button>
                {" "}
                <button id="btnViewMicro" type="button" onClick={() => { legacy.switchSimViewMode('micro'); }} className="ds-tab" style={{ flex: "1", justifyContent: "center" } as CSSProperties}>
                  Buồng hạt 3D
                </button>
              </div>
              {" "}
              <button id="btnToggleStove" type="button" onClick={() => { legacy.toggleStove(); }} className="ds-btn ds-btn-primary" style={{ width: "100%" } as CSSProperties}>
                <span id="stoveBtnText">
                  Bật bếp đun nước
                </span>
              </button>
              {" "}
              <div className="cl-ctrl-field">
                <div className="cl-ctrl-row">
                  <span>
                    Nhiệt độ trung bình
                  </span>
                  {" "}
                  <span id="tempValText" className="cl-ctrl-num">
                    0.1
                  </span>
                </div>
                {" "}
                <div className="ds-progress-track" style={{ width: "100%" } as CSSProperties}>
                  <div id="tempBarFill" className="ds-progress-fill" style={{ width: "2%" } as CSSProperties} />
                </div>
                {" "}
                <div className="cl-ctrl-row" style={{ marginTop: "4px", fontSize: "11px", color: "var(--text-muted)" } as CSSProperties}>
                  <span>
                    {"Đáy: "}
                    <b id="bottomTempText">
                      0.1
                    </b>
                  </span>
                  {" "}
                  <span>
                    {"Mặt nước: "}
                    <b id="topTempText">
                      0.1
                    </b>
                  </span>
                </div>
              </div>
              {" "}
              <div className="cl-ctrl-field">
                <div className="cl-ctrl-row">
                  <label htmlFor="paramMass">
                    Khối lượng hạt
                  </label>
                  {" "}
                  <span id="massVal" className="cl-ctrl-num">
                    0.2
                  </span>
                </div>
                {" "}
                <input type="range" id="paramMass" min="0.05" max="1.5" step="0.05" defaultValue="0.2" onInput={(event: any) => { legacy.changeParamMass(event.currentTarget.value); }} />
              </div>
              {" "}
              <div className="cl-ctrl-field">
                <div className="cl-ctrl-row">
                  <label htmlFor="paramExtra">
                    Số hạt thêm vào
                  </label>
                  {" "}
                  <span id="extraCountVal" className="cl-ctrl-num">
                    0
                  </span>
                </div>
                {" "}
                <input type="range" id="paramExtra" min="0" max="120" step="5" defaultValue="0" onInput={(event: any) => { legacy.changeParamExtra(event.currentTarget.value); }} />
              </div>
              {" "}
              <button id="btnToggleTrails" type="button" onClick={() => { legacy.toggleTrails(); }} className="ds-btn" style={{ width: "100%" } as CSSProperties}>
                {" Hiện vết đường đi (10 hạt) "}
              </button>
            </aside>
            {" "}
            <div className="ds-card cl-sim-stage">
              <div id="simMacroContainer" className="cl-macro-wrap">
                <div>
                  <h3 style={{ margin: "0 0 4px" } as CSSProperties}>
                    Góc nhìn vĩ mô: Nồi nước trên bếp
                  </h3>
                  {" "}
                  <p className="cl-kpi-meta" style={{ margin: "0" } as CSSProperties}>
                    Bật bếp để quan sát nước nóng dần từ đáy nồi
                  </p>
                </div>
                {" "}
                <div className="pot-container">
                  <div className="pot-body">
                    <div id="macroWaterFill" className="water-fill" />
                  </div>
                  {" "}
                  <div id="macroFire" className="pot-fire">
                    <div className="fire-flame" />
                    {" "}
                    <div className="fire-flame" />
                    {" "}
                    <div className="fire-flame" />
                  </div>
                </div>
                {" "}
                <div>
                  <p id="macroStatusText" className="cl-kpi-meta" style={{ margin: "0 0 10px" } as CSSProperties}>
                    Bếp đang tắt • Nhiệt độ phòng
                  </p>
                  {" "}
                  <button type="button" onClick={() => { legacy.switchSimViewMode('micro'); }} className="ds-btn ds-btn-primary">
                    {" Phóng to vào buồng hạt 3D → "}
                  </button>
                </div>
              </div>
              {" "}
              <div id="simMicroContainer" className="cl-three-box hidden">
                <div id="threeCanvasContainer" className="cl-three-canvas" />
                {" "}
                <div className="cl-three-hint">
                  Kéo chuột để xoay · Cuộn chuột để thu phóng
                </div>
              </div>
            </div>
          </div>
        </main>
        {" "}
        {/* ==================== TAB 3: DANH SÁCH HỌC SINH ==================== */}
        {" "}
        <main id="viewStudents" className="cl-view" style={{ display: "none" } as CSSProperties}>
          <div className="ds-card cl-toolbar">
            <div className="cl-btn-group">
              <h3 style={{ margin: "0", fontSize: "15px" } as CSSProperties}>
                Bài làm chi tiết của học sinh
              </h3>
              {" "}
              <span id="studentsCountBadge" className="ds-badge ds-badge-neutral">
                0 học sinh
              </span>
            </div>
            {" "}
            <div className="cl-btn-group">
              <input type="text" id="searchStudentInput" onInput={() => { legacy.filterStudentsTable(); }} placeholder="Tìm tên học sinh..." />
              {" "}
              <select id="scoreFilterSelect" onChange={() => { legacy.filterStudentsTable(); }}>
                <option value="all">
                  Tất cả điểm số
                </option>
                <option value="5">
                  Đúng 5/5 câu
                </option>
                <option value="high">
                  Từ 4 – 5 điểm
                </option>
                <option value="low">
                  Dưới 3 điểm
                </option>
              </select>
            </div>
          </div>
          {" "}
          <div className="ds-card cl-table-wrap">
            <table className="cl-table">
              <thead>
                <tr>
                  <th>
                    Học sinh
                  </th>
                  <th className="cl-center">
                    Trạng thái
                  </th>
                  <th className="cl-center">
                    Điểm
                  </th>
                  <th className="cl-center">
                    Câu 1
                  </th>
                  <th className="cl-center">
                    Câu 2
                  </th>
                  <th className="cl-center">
                    Câu 3
                  </th>
                  <th className="cl-center">
                    Câu 4
                  </th>
                  <th className="cl-center">
                    Câu 5
                  </th>
                  <th>
                    Ghi chú giải thích
                  </th>
                </tr>
              </thead>
              <tbody id="studentsTableBody">
                <tr>
                  <td colSpan={9} className="cl-center" style={{ padding: "24px", color: "var(--text-muted)" } as CSSProperties}>
                    Chưa có học sinh nào nộp bài.
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </main>
      </div>
      {/* MODAL MÃ QR */}
      <div id="qrModal" className="cl-modal-backdrop hidden">
        <div className="cl-modal-card">
          <div>
            <h3 style={{ margin: "0 0 4px" } as CSSProperties}>
              Quét mã QR vào lớp học
            </h3>
            {" "}
            <p className="cl-kpi-meta" style={{ margin: "0" } as CSSProperties}>
              Học sinh mở Camera điện thoại để vào trang dự đoán
            </p>
          </div>
          {" "}
          <div className="cl-qr-frame">
            <div id="qrcodeContainer" />
          </div>
          {" "}
          <div className="cl-url-box">
            <span>
              Đường dẫn trực tiếp
            </span>
            {" "}
            <code id="modalStudentUrl">
              http://...
            </code>
          </div>
          {" "}
          <div className="cl-btn-group" style={{ width: "100%" } as CSSProperties}>
            <button type="button" onClick={() => { legacy.copyStudentUrl(); }} className="ds-btn ds-btn-primary" style={{ flex: "1" } as CSSProperties}>
              Sao chép liên kết
            </button>
            {" "}
            <button type="button" onClick={() => { legacy.closeQRModal(); }} className="ds-btn">
              Đóng
            </button>
          </div>
        </div>
      </div>
      <div id="appToast" className="ds-toast" />
    </>
  );
}
