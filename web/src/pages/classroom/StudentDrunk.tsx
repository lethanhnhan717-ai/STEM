import type { CSSProperties } from 'react';
import { useLegacyPage } from '../../lib/useLegacyPage';
import '../../styles/pages/studentdrunk.css';

const legacy = window as unknown as Record<string, any>;

const engines = [
  () => import('../../engines/theme.js'),
  () => import('../../engines/classroom/student_drunk.js')
];

export default function StudentDrunk() {
  useLegacyPage({"title": "Học Sinh — Bài Bước Đi Ngẫu Nhiên", "accent": "drunk", "className": ""}, engines);

  return (
    <>
      {/* MÀN HÌNH NHẬP TÊN HỌC SINH */}
      <div id="joinScreen" className="cl-join-overlay">
        <div className="cl-join-card">
          <div>
            <h2>
              Bài thực hành: Bước đi ngẫu nhiên
            </h2>
            {" "}
            <p>
              Nhập tên của em (hoặc tên nhóm) để tham gia dự đoán và theo dõi thí nghiệm.
            </p>
          </div>
          {" "}
          <div>
            <label htmlFor="studentNameInput" style={{ display: "block", fontSize: "12.5px", fontWeight: "600", marginBottom: "6px" } as CSSProperties}>
              Họ và tên / Tên nhóm
            </label>
            {" "}
            <input type="text" id="studentNameInput" placeholder="Ví dụ: Nguyễn Văn An, Nhóm 2..." />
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
            Bước đi ngẫu nhiên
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
                Xem đồng bộ từ giáo viên hoặc tự chạy thử trên máy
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
            <span id="syncStepBadge" className="ds-badge ds-badge-neutral">
              Bước: 0
            </span>
          </div>
          {" "}
          <div id="freeControlsCard" className="ds-card cl-chart-card hidden">
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: "10px" } as CSSProperties}>
              <div className="cl-ctrl-field">
                <label htmlFor="freeDimSelect">
                  Không gian
                </label>
                {" "}
                <select id="freeDimSelect" onChange={() => { legacy.resetFreeSim(); }} defaultValue="2">
                  <option value="1">
                    1 chiều — Con hẻm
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
                  <label htmlFor="freeDrunks">
                    Số người đi
                  </label>
                  {" "}
                  <span id="freeDrunksVal" className="cl-ctrl-num">
                    5
                  </span>
                </div>
                {" "}
                <input type="range" id="freeDrunks" min="1" max="25" defaultValue="5" onInput={(event: any) => { document.getElementById('freeDrunksVal')!.innerText=event.currentTarget.value; }} />
              </div>
              {" "}
              <div className="cl-ctrl-field">
                <div className="cl-ctrl-row">
                  <label htmlFor="freeSteps">
                    Số bước
                  </label>
                  {" "}
                  <span id="freeStepsVal" className="cl-ctrl-num">
                    150
                  </span>
                </div>
                {" "}
                <input type="range" id="freeSteps" min="10" max="300" defaultValue="150" onInput={(event: any) => { document.getElementById('freeStepsVal')!.innerText=event.currentTarget.value; }} />
              </div>
            </div>
            {" "}
            <div className="cl-btn-group">
              <button id="btnFreePlay" type="button" onClick={() => { legacy.playFreeSim(); }} className="ds-btn ds-btn-primary">
                Chạy
              </button>
              {" "}
              <button type="button" onClick={() => { legacy.pauseFreeSim(); }} className="ds-btn">
                Tạm dừng
              </button>
              {" "}
              <button type="button" onClick={() => { legacy.resetFreeSim(); }} className="ds-btn">
                Tạo lượt mới
              </button>
            </div>
          </div>
          {" "}
          <div className="ds-card cl-chart-card">
            <div id="chartStudentTraj" style={{ width: "100%", height: "280px" } as CSSProperties} />
            {" "}
            <div id="chartStudentDist" style={{ width: "100%", height: "240px" } as CSSProperties} />
          </div>
        </section>
      </div>
      <div id="appToast" className="ds-toast" />
    </>
  );
}
