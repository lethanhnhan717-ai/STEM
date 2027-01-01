import type { CSSProperties } from 'react';
import { useLegacyPage } from '../../lib/useLegacyPage';
import '../../styles/pages/teacherdrunk.css';

const legacy = window as unknown as Record<string, any>;

const engines = [
  () => import('../../engines/theme.js'),
  () => import('../../engines/classroom/teacher_drunk.js')
];

export default function TeacherDrunk() {
  useLegacyPage({"title": "Bảng Giáo Viên — Bài Bước Đi Ngẫu Nhiên", "accent": "drunk", "className": ""}, engines);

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
          <select onChange={(event: any) => { window.location.href=event.currentTarget.value; }} aria-label="Chuyển bài học" defaultValue="./teacher_drunk.html">
            <option value="./teacher_drunk.html">
              Bài: Bước đi ngẫu nhiên
            </option>
            <option value="./teacher_cooking.html">
              {"Bài: Đun nước & chuyển động hạt"}
            </option>
            <option value="../index.html">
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
                    Câu 1 • Vị trí trung tâm đám đông
                  </span>
                  {" "}
                  <h4>
                    Cho 50 người cùng đi ngẫu nhiên 200 bước từ một điểm, tâm đám đông ở đâu?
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
                {" Quanh vị trí xuất phát ban đầu vì các hướng đi ngược nhau bù trừ lẫn nhau."}
              </p>
            </div>
            {" "}
            <div className="ds-card cl-chart-card">
              <div className="cl-card-head">
                <div>
                  <span className="cl-q-topic">
                    Câu 2 • Khoảng cách khi tăng số bước
                  </span>
                  {" "}
                  <h4>
                    Khi số bước tăng gấp 4 lần (100 lên 400 bước), độ xa trung bình tăng bao nhiêu?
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
                  Đáp án A:
                </b>
                {" Chỉ tăng khoảng 2 lần vì có nhiều bước đi ngược làm chậm tốc độ rời xa điểm đầu."}
              </p>
            </div>
            {" "}
            <div className="ds-card cl-chart-card">
              <div className="cl-card-head">
                <div>
                  <span className="cl-q-topic">
                    Câu 3 • Khả năng tình cờ quay lại điểm đầu
                  </span>
                  {" "}
                  <h4>
                    So sánh khả năng đi ngang lại vị trí xuất phát giữa mặt đất (1D, 2D) và không trung (3D)?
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
                {" Ở 1D và 2D sớm muộn cũng quay lại, còn trong không gian 3D phần lớn sẽ đi lạc xa dần (chỉ khoảng 34% quay lại)."}
              </p>
            </div>
            {" "}
            <div className="ds-card cl-chart-card">
              <div className="cl-card-head">
                <div>
                  <span className="cl-q-topic">
                    Câu 4 • Hình dạng đám đông
                  </span>
                  {" "}
                  <h4>
                    Sau 200 bước, 50 người đi ngẫu nhiên phân bố trên mặt sân như thế nào?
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
                {" Đông nhất quanh điểm xuất phát và thưa dần đều khi ra xa, giống vết mực loang trên giấy."}
              </p>
            </div>
            {" "}
            <div className="ds-card cl-chart-card span-2">
              <div className="cl-card-head">
                <div>
                  <span className="cl-q-topic">
                    Câu 5 • Hình dạng vết đường đi
                  </span>
                  {" "}
                  <h4>
                    Vết di chuyển của từng người trên biểu đồ có đặc điểm gì?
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
                {" Đường gấp khúc dích dắc, tự cắt qua lối cũ nhiều lần và không đoán trước được bước kế tiếp."}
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
                Đồng bộ đồ thị mô phỏng xuống điện thoại học sinh
              </h3>
              {" "}
              <p>
                Khi bật, thao tác chạy mô phỏng và chọn không gian 1D / 2D / 3D sẽ truyền trực tiếp tới học sinh.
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
              <div id="simContextBox" style={{ padding: "10px 12px", background: "var(--bg-subtle)", border: "1px solid var(--border)", borderRadius: "var(--radius-md)" } as CSSProperties}>
                <h3 id="simContextTitle" style={{ margin: "0 0 4px", fontSize: "13.5px" } as CSSProperties}>
                  Quảng trường (2D)
                </h3>
                {" "}
                <p id="simContextDesc" style={{ margin: "0", fontSize: "12px", color: "var(--text-secondary)" } as CSSProperties}>
                  {" Mỗi bước rẽ ngẫu nhiên theo 1 trong 4 hướng Đông, Tây, Nam, Bắc. "}
                </p>
              </div>
              {" "}
              <div className="cl-ctrl-field">
                <label htmlFor="simDimSelect">
                  Không gian
                </label>
                {" "}
                <select id="simDimSelect" defaultValue="2">
                  <option value="1">
                    1 chiều — Con hẻm thẳng
                  </option>
                  <option value="2">
                    2 chiều — Quảng trường
                  </option>
                  <option value="3">
                    3 chiều — Không trung
                  </option>
                </select>
              </div>
              {" "}
              <div className="cl-ctrl-field">
                <div className="cl-ctrl-row">
                  <label htmlFor="simDrunks">
                    Số người cùng đi
                  </label>
                  {" "}
                  <span id="simDrunksVal" className="cl-ctrl-num">
                    10
                  </span>
                </div>
                {" "}
                <input type="range" id="simDrunks" min="1" max="50" defaultValue="10" />
              </div>
              {" "}
              <div className="cl-ctrl-field">
                <div className="cl-ctrl-row">
                  <label htmlFor="simSteps">
                    Tổng số bước
                  </label>
                  {" "}
                  <span id="simStepsVal" className="cl-ctrl-num">
                    200
                  </span>
                </div>
                {" "}
                <input type="range" id="simSteps" min="10" max="500" defaultValue="200" />
              </div>
              {" "}
              <div className="cl-ctrl-field">
                <div className="cl-ctrl-row">
                  <label htmlFor="simSpeed">
                    Tốc độ chạy
                  </label>
                  {" "}
                  <span id="simSpeedVal" className="cl-ctrl-num">
                    30
                  </span>
                </div>
                {" "}
                <input type="range" id="simSpeed" min="1" max="60" defaultValue="30" />
              </div>
              {" "}
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px" } as CSSProperties}>
                <button id="simBtnPlay" type="button" onClick={() => { legacy.playSim(); }} className="ds-btn ds-btn-primary">
                  Chạy
                </button>
                {" "}
                <button id="simBtnPause" type="button" onClick={() => { legacy.pauseSim(); }} className="ds-btn">
                  Tạm dừng
                </button>
                {" "}
                <button id="simBtnReset" type="button" onClick={() => { legacy.resetSim(); }} className="ds-btn" style={{ gridColumn: "span 2" } as CSSProperties}>
                  Tạo lượt mới
                </button>
              </div>
              {" "}
              <div style={{ textAlign: "center", fontSize: "12px", color: "var(--text-muted)" } as CSSProperties}>
                {" Bước: "}
                <strong id="simProgressStep" style={{ color: "var(--text-primary)" } as CSSProperties}>
                  0
                </strong>
                {" / "}
                <span id="simProgressTotal">
                  200
                </span>
              </div>
            </aside>
            {" "}
            <div className="ds-card cl-sim-stage">
              <div className="cl-two-plots">
                <div id="plotlyTrajChart" style={{ width: "100%", height: "100%", minHeight: "360px" } as CSSProperties} />
                {" "}
                <div id="plotlyDistChart" style={{ width: "100%", height: "100%", minHeight: "360px" } as CSSProperties} />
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
