import type { CSSProperties } from 'react';
import { useLegacyPage } from '../../lib/useLegacyPage';
import '../../styles/pages/studentcooking.css';

const legacy = window as unknown as Record<string, any>;

const engines = [
  () => import('../../engines/theme.js'),
  () => import('../../engines/classroom/student_cooking.js')
];

export default function StudentCooking() {
  useLegacyPage({"title": "Học Sinh — Bài Đun Nước & Chuyển Động Hạt", "accent": "cooking", "className": ""}, engines);

  return (
    <>
      {/* MÀN HÌNH NHẬP TÊN HỌC SINH */}
      <div id="joinScreen" className="cl-join-overlay">
        <div className="cl-join-card">
          <div>
            <h2>
              {"Bài thực hành: Đun nước & chuyển động hạt"}
            </h2>
            {" "}
            <p>
              Nhập tên của em (hoặc tên nhóm) để gửi phiếu dự đoán lên bảng của giáo viên.
            </p>
          </div>
          {" "}
          <div>
            <label htmlFor="studentNameInput" style={{ display: "block", fontSize: "12.5px", fontWeight: "600", marginBottom: "6px" } as CSSProperties}>
              Họ và tên / Tên nhóm
            </label>
            {" "}
            <input type="text" id="studentNameInput" placeholder="Ví dụ: Nguyễn Minh Anh, Nhóm 1..." />
          </div>
          {" "}
          <button type="button" onClick={() => { legacy.joinClassroom(); }} className="ds-btn ds-btn-primary" style={{ width: "100%", padding: "10px" } as CSSProperties}>
            {" Vào lớp học "}
          </button>
        </div>
      </div>
      {/* THANH TIÊU ĐỀ HỌC SINH */}
      <header className="ds-topbar">
        <div className="ds-brand">
          <span className="ds-brand-dot" />
          {" "}
          <h1 className="ds-brand-title" id="displayStudentName">
            Học sinh
          </h1>
          {" "}
          <span className="ds-badge">
            Đun nước
          </span>
        </div>
        {" "}
        <div className="ds-topbar-actions">
          <span id="studentConnBadge" className="ds-badge ds-badge-success">
            <span className="cl-conn-dot" />
            {" "}
            <span id="studentConnText">
              Đã kết nối
            </span>
          </span>
          {" "}
          <span id="badgeSubmitStatus" className="ds-badge ds-badge-neutral">
            Chưa nộp
          </span>
          {" "}
          <button type="button" className="ds-theme-toggle" data-theme-toggle="" data-theme-compact="">
            Tối
          </button>
        </div>
      </header>
      <div className="cl-student-page">
        {/* CHUYỂN TAB */}
        {" "}
        <div className="ds-tabs" style={{ width: "100%" } as CSSProperties}>
          <button id="navBtnQuiz" type="button" onClick={() => { legacy.switchStudentTab('quiz'); }} className="ds-tab active" style={{ flex: "1", justifyContent: "center" } as CSSProperties}>
            <span>
              Phiếu dự đoán
            </span>
            {" "}
            <span id="quizAnsweredCounter" className="ds-badge">
              0/5
            </span>
          </button>
          {" "}
          <button id="navBtnSim" type="button" onClick={() => { legacy.switchStudentTab('sim'); }} className="ds-tab" style={{ flex: "1", justifyContent: "center" } as CSSProperties}>
            <span>
              Mô phỏng
            </span>
            {" "}
            <span id="liveSyncBadge" className="ds-badge ds-badge-danger hidden">
              Trực tiếp
            </span>
          </button>
        </div>
        {" "}
        {/* TAB 1: PHIẾU DỰ ĐOÁN */}
        {" "}
        <section id="sectionQuiz" className="cl-view">
          <div id="quizResultBanner" className="ds-quiz-score hidden">
            <div>
              <span id="quizScoreEmoji" className="ds-badge ds-badge-success">
                Kết quả
              </span>
              {" "}
              <h3 id="quizScoreTitle" style={{ margin: "4px 0 2px", fontSize: "15px" } as CSSProperties}>
                Kết quả dự đoán
              </h3>
              {" "}
              <p id="quizScoreDesc" style={{ margin: "0", fontSize: "13px", color: "var(--text-secondary)" } as CSSProperties} />
            </div>
          </div>
          {" "}
          <div id="submittedNoticeBanner" className="cl-notice-bar hidden">
            <span>
              Bài dự đoán của em đã được gửi tới giáo viên.
            </span>
            {" "}
            <button type="button" onClick={() => { legacy.allowReEdit(); }} id="btnReEdit" className="ds-btn ds-btn-sm">
              Chỉnh sửa lại
            </button>
          </div>
          {" "}
          <div id="quizCardsContainer" className="cl-view" />
          {" "}
          <div className="cl-sticky-submit">
            <span style={{ fontSize: "13px", color: "var(--text-secondary)" } as CSSProperties}>
              {" Đã chọn: "}
              <strong id="answeredRatioText">
                0 / 5
              </strong>
              {" câu "}
            </span>
            {" "}
            <button id="btnSubmitQuiz" type="button" onClick={() => { legacy.submitQuiz(); }} className="ds-btn ds-btn-primary">
              {" Gửi bài cho giáo viên "}
            </button>
          </div>
        </section>
        {" "}
        {/* TAB 2: MÔ PHỎNG */}
        {" "}
        <section id="sectionSim" className="cl-view" style={{ display: "none" } as CSSProperties}>
          <div className="ds-card cl-toolbar">
            <div>
              <strong style={{ fontSize: "13.5px" } as CSSProperties}>
                Chế độ quan sát
              </strong>
              {" "}
              <div style={{ fontSize: "12px", color: "var(--text-muted)" } as CSSProperties}>
                Xem theo giáo viên hoặc tự bật bếp thử nghiệm
              </div>
            </div>
            {" "}
            <div className="ds-tabs">
              <button id="modeSyncBtn" type="button" onClick={() => { legacy.setSimMode('sync'); }} className="ds-tab active">
                Theo giáo viên
              </button>
              {" "}
              <button id="modeFreeBtn" type="button" onClick={() => { legacy.setSimMode('free'); }} className="ds-tab">
                Tự thử nghiệm
              </button>
            </div>
          </div>
          {" "}
          <div id="syncStatusCard" className="cl-notice-bar">
            <span id="syncStatusText">
              Đang chờ giáo viên phát mô phỏng...
            </span>
            {" "}
            <span id="syncModeBadge" className="ds-badge ds-badge-neutral">
              Nồi nước
            </span>
          </div>
          {" "}
          <div id="freeControlsCard" className="ds-card cl-toolbar hidden">
            <button id="freeToggleStoveBtn" type="button" onClick={() => { legacy.toggleFreeStove(); }} className="ds-btn ds-btn-primary">
              Bật bếp đun
            </button>
            {" "}
            <button id="freeViewToggleBtn" type="button" onClick={() => { legacy.toggleFreeViewMode(); }} className="ds-btn">
              Đổi góc nhìn (Nồi / 3D)
            </button>
          </div>
          {" "}
          <div className="ds-card cl-sim-stage" style={{ minHeight: "400px" } as CSSProperties}>
            <div id="studentMacroView" className="cl-macro-wrap">
              <div className="pot-container">
                <div className="pot-body">
                  <div id="studentWaterFill" className="water-fill" />
                </div>
                {" "}
                <div id="studentFire" className="pot-fire">
                  <div className="fire-flame" />
                  {" "}
                  <div className="fire-flame" />
                  {" "}
                  <div className="fire-flame" />
                </div>
              </div>
              {" "}
              <div>
                <p id="studentStoveStatus" style={{ margin: "0", fontWeight: "600" } as CSSProperties}>
                  Bếp đang tắt • Nhiệt độ phòng
                </p>
                {" "}
                <p style={{ margin: "4px 0 0", fontSize: "12px", color: "var(--text-muted)" } as CSSProperties}>
                  Khi bật bếp, nước nóng dần từ đáy nồi lên trên
                </p>
              </div>
            </div>
            {" "}
            <div id="studentMicroView" className="cl-three-box hidden" style={{ minHeight: "360px" } as CSSProperties}>
              <div id="studentThreeContainer" className="cl-three-canvas" style={{ minHeight: "360px" } as CSSProperties} />
              {" "}
              <div className="cl-three-hint">
                Góc nhìn các hạt 3D bên trong nồi
              </div>
            </div>
          </div>
        </section>
      </div>
      <div id="appToast" className="ds-toast" />
    </>
  );
}
