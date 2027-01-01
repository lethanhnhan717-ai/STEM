const LESSON_ID = 'cooking';

const quizQuestions = [
    {
        id: 1,
        topic: "Nhiệt độ & tốc độ hạt",
        question: "Khi bật bếp đun nóng nồi nước, chuyển động của các hạt nước bên trong thay đổi như thế nào?",
        options: [
            "Các hạt chuyển động hỗn loạn nhanh hơn và va chạm vào nhau mạnh hơn.",
            "Các hạt chỉ phình to kích thước, còn tốc độ di chuyển giữ nguyên như lúc nước nguội.",
            "Các hạt xếp thành từng hàng thẳng tắp và đi đều từ đáy lên mặt nước.",
            "Các hạt chuyển động chậm dần rồi đứng yên khi nước bắt đầu sôi."
        ],
        correct: 0,
        explanation: "Nước càng nóng nghĩa là các hạt phân tử đang chuyển động càng nhanh. Khi nhận thêm nhiệt từ bếp, chúng lao đi nhanh hơn và va đập liên tục vào các hạt xung quanh; bạn có thể kéo thanh Nhiệt độ lên cao ở góc nhìn vi mô để quan sát rõ sự thay đổi này."
    },
    {
        id: 2,
        topic: "Hướng lan truyền nhiệt",
        question: "Ngọn lửa đặt ở dưới đáy nồi. Ngay khi vừa bật bếp, nước trong nồi nóng lên theo trình tự nào?",
        options: [
            "Toàn bộ nước từ đáy tới mặt thoáng nóng lên và tăng tốc cùng một lúc.",
            "Lớp nước sát đáy nóng và chuyển động nhanh trước, rồi truyền dần lên trên nhờ va chạm và dòng nước ấm dâng lên.",
            "Lớp nước trên mặt thoáng nóng lên trước rồi mới lan ngược xuống đáy nồi.",
            "Chỉ những hạt ở chính giữa nồi nóng lên, còn vùng sát đáy và thành nồi hầu như không đổi."
        ],
        correct: 1,
        explanation: "Đáy nồi tiếp xúc trực tiếp với nguồn nhiệt nên lớp nước dưới cùng nóng lên trước. Các hạt nóng vừa va chạm truyền chuyển động cho lớp kế bên, vừa nhẹ đi và dâng lên trên tạo dòng đối lưu giúp cả nồi nóng đều."
    },
    {
        id: 3,
        topic: "Hạt nặng và hạt nhẹ",
        question: "Ở cùng một mức nhiệt độ, nếu đổi sang loại hạt có khối lượng nặng hơn thì chúng chuyển động khác hạt nhẹ ra sao?",
        options: [
            "Hạt nặng di chuyển chậm, đầm hơn và ít bị bật ngoặt gấp mỗi khi va chạm.",
            "Hạt nặng lao đi nhanh hơn hạt nhẹ vì có lực quán tính lớn hơn.",
            "Hạt nặng chìm hẳn xuống đáy nồi và nằm yên, không còn chuyển động nhiệt.",
            "Hai loại hạt nặng và nhẹ vẫn có cùng tốc độ và quỹ đạo y hệt nhau."
        ],
        correct: 0,
        explanation: "Ở cùng nhiệt độ, hạt càng nặng thì càng có sức ỳ lớn nên di chuyển chậm hơn và khó bị hất văng đột ngột khi chạm phải hạt khác. Hãy thử kéo thanh Khối lượng hạt lên cao để thấy chuyển động đầm lại rõ rệt."
    },
    {
        id: 4,
        topic: "Hình dạng vết đường đi",
        question: "Khi bật hiển thị vết đường đi của 10 hạt được đánh dấu màu, quỹ đạo của mỗi hạt có hình dạng gì?",
        options: [
            "Đường gấp khúc dích dắc ngẫu nhiên, đổi hướng liên tục sau mỗi lần chạm hạt khác.",
            "Những vòng tròn đồng tâm xoay đều đặn quanh trục giữa của nồi.",
            "Đường thẳng kéo dài từ vách nồi bên này sang vách nồi bên kia mà không bị lệch hướng.",
            "Đường xoắn ốc thu hẹp dần rồi dừng lại ở tâm bình."
        ],
        correct: 0,
        explanation: "Giữa hai lần va chạm hạt đi thẳng một đoạn ngắn, nhưng ngay khi đụng hạt bên cạnh nó lập tức bị bật sang hướng mới. Hàng trăm cú va chạm nối tiếp tạo nên vết gấp khúc ngẫu nhiên gọi là chuyển động Brown."
    },
    {
        id: 5,
        topic: "Mật độ hạt trong bình",
        question: "Khi giữ nguyên kích thước nồi nhưng thêm hơn 100 hạt phụ vào bên trong, hiện tượng nào dễ nhận thấy nhất?",
        options: [
            "Khoảng trống giữa các hạt hẹp lại nên chúng va chạm dày đặc hơn, đoạn đi thẳng giữa hai lần chạm ngắn hẳn đi.",
            "Các hạt dính kết lại thành một khối đặc ở giữa bình và ngừng va chạm.",
            "Mỗi hạt tự tăng tốc nhanh gấp nhiều lần dù nhiệt độ bếp không đổi.",
            "Các hạt tự tách thành hai lớp riêng biệt và tránh không chạm vào nhau."
        ],
        correct: 0,
        explanation: "Cùng một thể tích nồi nhưng có nhiều hạt hơn khiến không gian trở nên chật chội. Một hạt vừa nhích đi một đoạn ngắn đã đụng ngay hạt lân cận, làm số lần va chạm trong mỗi giây tăng lên rõ rệt."
    }
];

let studentState = {
    id: null,
    name: '',
    answers: {},
    notes: {},
    submitted: false,
    score: null,
    quizUnlocked: false,
    quizAccepting: true,
    currentTab: 'quiz',
    simMode: 'sync'
};

let ws = null;
let freeStoveOn = false;
let freeViewMode = 'macro';

function shuffleStudentQuizOptions() {
    for (let attempt = 0; attempt < 24; attempt++) {
        const counts = [0, 0, 0, 0];
        quizQuestions.forEach((q) => {
            const indices = [0, 1, 2, 3];
            for (let i = indices.length - 1; i > 0; i--) {
                const j = Math.floor(Math.random() * (i + 1));
                const tmp = indices[i];
                indices[i] = indices[j];
                indices[j] = tmp;
            }
            q._displayOrder = indices;
            counts[indices.indexOf(q.correct)]++;
        });
        if (Math.max(...counts) <= 2) break;
    }
}

function checkSavedStudent() {
    const savedName = localStorage.getItem('stem_student_name');
    if (savedName) document.getElementById('studentNameInput').value = savedName;
}

function joinClassroom() {
    const input = document.getElementById('studentNameInput');
    const name = (input.value || '').trim();
    if (!name) {
        alert("Vui lòng nhập Họ và Tên của em!");
        input.focus();
        return;
    }

    studentState.name = name;
    localStorage.setItem('stem_student_name', name);
    document.getElementById('displayStudentName').innerText = name;
    document.getElementById('joinScreen').classList.add('hidden');

    initWebSocket();
}

function initWebSocket() {
    const proto = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const host = window.location.host || '127.0.0.1:8000';
    const wsUrl = `${proto}//${host}/ws`;

    ws = new WebSocket(wsUrl);

    ws.onopen = () => {
        document.getElementById('studentConnText').innerText = "Đã kết nối";
        document.getElementById('studentConnBadge').className = "ds-badge ds-badge-success";

        ws.send(JSON.stringify({
            type: "student_join",
            lesson: LESSON_ID,
            name: studentState.name
        }));
        showToast("Đã kết nối lớp học.");
    };

    ws.onmessage = (event) => {
        try {
            const data = jsonParse(event.data);
            if (data.type === "joined_ack") {
                studentState.id = data.student_id;
                studentState.quizUnlocked = data.quiz_unlocked;
                studentState.quizAccepting = data.quiz_accepting;
                renderQuizCards();
            } else if (data.type === "submit_ack") {
                if (data.success) {
                    studentState.submitted = true;
                    studentState.score = data.score;
                    studentState.quizUnlocked = data.quiz_unlocked;
                    updateSubmissionStatusUI();
                    renderQuizCards();
                    showToast("Đã nộp bài thành công. Thầy/Cô đã nhận được câu trả lời.");
                } else {
                    alert(data.message || "Không thể nộp bài lúc này.");
                }
            } else if (data.type === "quiz_unlocked_change") {
                studentState.quizUnlocked = data.quiz_unlocked;
                updateSubmissionStatusUI();
                renderQuizCards();
                if (data.quiz_unlocked) showToast("Thầy/Cô đã mở đáp án và lời giải thích.");
            } else if (data.type === "quiz_accepting_change") {
                studentState.quizAccepting = data.quiz_accepting;
            } else if (data.type === "sim_broadcast") {
                if (studentState.simMode === 'sync') {
                    applySyncSim(data.sim_state);
                }
            } else if (data.type === "session_reset") {
                studentState.submitted = false;
                studentState.answers = {};
                studentState.notes = {};
                studentState.score = null;
                studentState.quizUnlocked = false;
                shuffleStudentQuizOptions();
                updateSubmissionStatusUI();
                renderQuizCards();
                showToast("Thầy/Cô đã làm mới phiên học.");
            }
        } catch (e) {
            console.error("Lỗi WS:", e);
        }
    };

    ws.onclose = () => {
        document.getElementById('studentConnText').innerText = "Mất kết nối";
        document.getElementById('studentConnBadge').className = "ds-badge ds-badge-danger";
        setTimeout(initWebSocket, 2500);
    };
}

function jsonParse(str) { try { return JSON.parse(str); } catch(e) { return {}; } }

function renderQuizCards() {
    const container = document.getElementById('quizCardsContainer');
    if (!container) return;

    let html = '';
    quizQuestions.forEach((q) => {
        const optLetters = ['A', 'B', 'C', 'D'];
        let optionsHtml = '';

        const order = q._displayOrder || [0, 1, 2, 3];
        order.forEach((origIdx, dispIdx) => {
            const optText = q.options[origIdx];
            const isSelected = studentState.answers[q.id] === origIdx;
            let extraClass = '';

            if (studentState.quizUnlocked) {
                if (origIdx === q.correct) extraClass = 'correct';
                else if (isSelected && origIdx !== q.correct) extraClass = 'incorrect';
            } else if (isSelected) {
                extraClass = 'selected';
            }

            const cleanOpt = optText.replace(/^[A-D]\.\s*/, '');
            optionsHtml += `
                <div class="ds-quiz-opt ${extraClass}" onclick="selectQuizOption(${q.id}, ${origIdx})">
                    <div class="ds-opt-letter">${optLetters[dispIdx]}</div>
                    <div>${cleanOpt}</div>
                </div>
            `;
        });

        let explanationStyle = studentState.quizUnlocked ? 'display: block;' : 'display: none;';
        let savedNote = studentState.notes[q.id] || '';

        let statusBadgeHtml = '';
        if (studentState.quizUnlocked) {
            if (studentState.answers[q.id] === q.correct) {
                statusBadgeHtml = `<span class="ds-badge ds-badge-success">Đúng</span>`;
            } else if (studentState.answers[q.id] !== undefined) {
                statusBadgeHtml = `<span class="ds-badge ds-badge-danger">Chưa đúng</span>`;
            } else {
                statusBadgeHtml = `<span class="ds-badge ds-badge-neutral">Chưa chọn</span>`;
            }
        }

        html += `
            <div class="ds-quiz-card" id="quiz-card-${q.id}">
                <div class="ds-quiz-meta">
                    <span class="ds-quiz-topic">Câu ${q.id} • ${q.topic}</span>
                    <span>${statusBadgeHtml}</span>
                </div>
                <p class="ds-quiz-q">${q.question}</p>
                <div class="ds-quiz-options">
                    ${optionsHtml}
                </div>
                <div>
                    <input type="text" class="ds-quiz-note"
                        placeholder="Ghi chú nhanh lý do em chọn phương án này (không bắt buộc)..."
                        value="${savedNote}"
                        oninput="updateQuizNote(${q.id}, this.value)"
                        ${studentState.submitted && !studentState.quizUnlocked ? 'disabled' : ''}>
                </div>
                <div class="ds-quiz-explain" style="${explanationStyle}">
                    <b>Giải thích:</b> ${q.explanation}
                </div>
            </div>
        `;
    });

    container.innerHTML = html;
    updateAnsweredCount();
}

function selectQuizOption(qId, optIdx) {
    if (studentState.submitted && !studentState.quizUnlocked) {
        showToast("Em đã nộp bài rồi. Bấm 'Sửa lại' ở trên nếu cần thay đổi!");
        return;
    }
    if (studentState.quizUnlocked) return;
    studentState.answers[qId] = optIdx;
    renderQuizCards();
}

function updateQuizNote(qId, note) { studentState.notes[qId] = note; }

function updateAnsweredCount() {
    const count = Object.keys(studentState.answers).length;
    document.getElementById('quizAnsweredCounter').innerText = `${count}/5`;
    document.getElementById('answeredRatioText').innerText = `${count} / 5`;
}

function submitQuiz() {
    if (!studentState.quizAccepting) {
        alert("Thầy/Cô hiện đang khóa cổng nhận bài!");
        return;
    }

    const count = Object.keys(studentState.answers).length;
    if (count < 5) {
        if (!confirm(`Em mới trả lời ${count}/5 câu hỏi. Em có chắc chắn muốn nộp bài ngay bây giờ không?`)) {
            return;
        }
    }

    if (!ws || ws.readyState !== WebSocket.OPEN) {
        alert("Mất kết nối với máy chủ Thầy/Cô. Đang thử kết nối lại...");
        return;
    }

    ws.send(JSON.stringify({
        type: "submit_quiz",
        lesson: LESSON_ID,
        student_id: studentState.id,
        answers: studentState.answers,
        notes: studentState.notes
    }));
}

function allowReEdit() {
    if (studentState.quizUnlocked) {
        alert("Thầy/Cô đã mở khóa đáp án, không thể sửa bài làm nữa!");
        return;
    }
    studentState.submitted = false;
    updateSubmissionStatusUI();
    renderQuizCards();
    showToast("Em có thể chỉnh sửa lại câu trả lời và bấm Nộp lại.");
}

function updateSubmissionStatusUI() {
    const badge = document.getElementById('badgeSubmitStatus');
    const notice = document.getElementById('submittedNoticeBanner');
    const resultBanner = document.getElementById('quizResultBanner');
    const submitBtn = document.getElementById('btnSubmitQuiz');

    if (studentState.submitted) {
        badge.innerText = "Đã nộp";
        badge.className = "ds-badge ds-badge-success";
        notice.classList.remove('hidden');
        submitBtn.innerText = "Đã gửi bài";
        submitBtn.className = "ds-btn";
    } else {
        badge.innerText = "Chưa nộp";
        badge.className = "ds-badge ds-badge-neutral";
        notice.classList.add('hidden');
        submitBtn.innerText = "Gửi bài cho giáo viên";
        submitBtn.className = "ds-btn ds-btn-primary";
    }

    if (studentState.quizUnlocked) {
        resultBanner.classList.remove('hidden');
        notice.classList.add('hidden');
        const score = studentState.score !== null ? studentState.score : 0;
        document.getElementById('quizScoreEmoji').innerText = `Điểm: ${score}/5`;
        document.getElementById('quizScoreTitle').innerText = `Em trả lời đúng ${score} / 5 câu dự đoán`;
        document.getElementById('quizScoreDesc').innerText = "Xem phần giải thích bên dưới mỗi câu hỏi và đối chiếu với mô phỏng của giáo viên.";
    } else {
        resultBanner.classList.add('hidden');
    }
}

function switchStudentTab(tab) {
    studentState.currentTab = tab;
    document.getElementById('sectionQuiz').style.display = tab === 'quiz' ? 'flex' : 'none';
    document.getElementById('sectionSim').style.display = tab === 'sim' ? 'flex' : 'none';

    document.getElementById('navBtnQuiz').className = `ds-tab ${tab === 'quiz' ? 'active' : ''}`;
    document.getElementById('navBtnSim').className = `ds-tab ${tab === 'sim' ? 'active' : ''}`;
}

function setSimMode(mode) {
    studentState.simMode = mode;
    const syncBtn = document.getElementById('modeSyncBtn');
    const freeBtn = document.getElementById('modeFreeBtn');
    const syncCard = document.getElementById('syncStatusCard');
    const freeCard = document.getElementById('freeControlsCard');

    if (mode === 'sync') {
        syncBtn.className = "ds-tab active";
        freeBtn.className = "ds-tab";
        syncCard.classList.remove('hidden');
        freeCard.classList.add('hidden');
    } else {
        freeBtn.className = "ds-tab active";
        syncBtn.className = "ds-tab";
        syncCard.classList.add('hidden');
        freeCard.classList.remove('hidden');
    }
}

// --- Áp dụng mô phỏng phát sóng từ Thầy/Cô ---
function applySyncSim(sim) {
    if (!sim) return;
    document.getElementById('liveSyncBadge').classList.remove('hidden');
    document.getElementById('syncStatusText').innerText = sim.stoveIsOn ? "Thầy/Cô đang BẬT BẾP đun nước" : "Thầy/Cô đã TẮT BẾP";
    document.getElementById('syncModeBadge').innerText = sim.simMode === 'micro' ? "Chế độ: 3D Vi mô" : "Chế độ: Vĩ mô";

    const fire = document.getElementById('studentFire');
    const status = document.getElementById('studentStoveStatus');
    if (sim.stoveIsOn) {
        fire.classList.add('active');
        status.innerText = `🔥 Bếp đang bật • Nhiệt độ: ${sim.temperature ? sim.temperature.toFixed(1) : '3.5'}`;
    } else {
        fire.classList.remove('active');
        status.innerText = "Bếp đang tắt • Nhiệt độ phòng";
    }

    const macroView = document.getElementById('studentMacroView');
    const microView = document.getElementById('studentMicroView');
    if (sim.simMode === 'micro') {
        macroView.classList.add('hidden');
        microView.classList.remove('hidden');
    } else {
        macroView.classList.remove('hidden');
        microView.classList.add('hidden');
    }
}

function toggleFreeStove() {
    freeStoveOn = !freeStoveOn;
    const btn = document.getElementById('freeToggleStoveBtn');
    const fire = document.getElementById('studentFire');
    const status = document.getElementById('studentStoveStatus');
    if (freeStoveOn) {
        btn.innerText = "Tắt bếp đun";
        btn.className = "ds-btn ds-btn-danger";
        fire.classList.add('active');
        status.innerText = "Bếp đang bật • Nước nóng dần từ đáy";
        showToast("Đã bật bếp đun nước.");
    } else {
        btn.innerText = "Bật bếp đun";
        btn.className = "ds-btn ds-btn-primary";
        fire.classList.remove('active');
        status.innerText = "Bếp đang tắt • Nhiệt độ phòng";
        showToast("Đã tắt bếp.");
    }
}

function toggleFreeViewMode() {
    freeViewMode = (freeViewMode === 'macro') ? 'micro' : 'macro';
    const macroView = document.getElementById('studentMacroView');
    const microView = document.getElementById('studentMicroView');
    if (freeViewMode === 'micro') {
        macroView.classList.add('hidden');
        microView.classList.remove('hidden');
        showToast("Đã chuyển sang góc nhìn các hạt 3D.");
    } else {
        macroView.classList.remove('hidden');
        microView.classList.add('hidden');
        showToast("Đã chuyển sang góc nhìn nồi nước.");
    }
}

let toastTimer = null;
function showToast(msg) {
    const toast = document.getElementById('appToast');
    if (!toast) return;
    toast.innerHTML = msg;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
        toast.classList.remove('show');
    }, 2600);
}

window.addEventListener('load', () => {
    checkSavedStudent();
    shuffleStudentQuizOptions();
    renderQuizCards();
});


Object.assign(window, {
  shuffleStudentQuizOptions,
  checkSavedStudent,
  joinClassroom,
  initWebSocket,
  jsonParse,
  renderQuizCards,
  selectQuizOption,
  updateQuizNote,
  updateAnsweredCount,
  submitQuiz,
  allowReEdit,
  updateSubmissionStatusUI,
  switchStudentTab,
  setSimMode,
  applySyncSim,
  toggleFreeStove,
  toggleFreeViewMode,
  showToast
});

export {};
