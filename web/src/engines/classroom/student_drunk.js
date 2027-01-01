import Plotly from 'plotly.js-dist-min';

// --- 1. Dữ Liệu 5 Câu Hỏi Dự Đoán Hiện Tượng Khoa Học ---
const quizQuestions = [
    {
        id: 1,
        topic: "Vị trí trung tâm đám đông",
        question: "Cho 50 người cùng xuất phát từ một điểm và bước 200 bước ngẫu nhiên với cơ hội rẽ mọi hướng ngang nhau. Khi đó, vị trí trung bình (tâm đám đông) nằm ở đâu?",
        options: [
            "Vẫn nằm quanh điểm xuất phát ban đầu vì các bước rẽ trái – phải, tiến – lùi của đám đông bù trừ lẫn nhau.",
            "Dịch chuyển hẳn về một góc xa cố định trên mặt sân.",
            "Cả 50 người cùng dừng lại tại một vị trí duy nhất cách vạch xuất phát đúng 200 bước.",
            "Từng người đều quay về đứng đúng ngay tại điểm xuất phát sau bước thứ 200."
        ],
        correct: 0,
        explanation: "Từng người riêng lẻ có thể dạt đi khá xa điểm đầu, nhưng có người lệch sang trái thì cũng có người lệch sang phải với tỉ lệ tương đương. Khi lấy vị trí trung bình của cả nhóm đông người, tâm chung luôn xoay quanh vạch xuất phát."
    },
    {
        id: 2,
        topic: "Khoảng cách khi tăng số bước",
        question: "Khi số bước đi ngẫu nhiên tăng gấp 4 lần (từ 100 bước lên 400 bước), khoảng cách trung bình tính từ điểm xuất phát tăng lên khoảng bao nhiêu lần?",
        options: [
            "Chỉ tăng khoảng 2 lần, vì nhiều bước đi ngược và rẽ ngang làm chậm tốc độ rời xa điểm đầu.",
            "Tăng đúng 4 lần giống như người đi bộ thẳng một mạch về một phía.",
            "Tăng vọt gấp 16 lần do càng đi xa càng sải bước rộng hơn.",
            "Giữ nguyên không đổi dù đi bao nhiêu bước đi nữa."
        ],
        correct: 0,
        explanation: "Khác với đi thẳng một chiều, người đi ngẫu nhiên liên tục có những bước quay lui xóa bớt quãng đường vừa tiến. Vì vậy muốn đi xa gấp đôi so với điểm xuất phát, trung bình phải tốn gấp bốn lần số bước."
    },
    {
        id: 3,
        topic: "Khả năng tình cờ quay lại điểm đầu",
        question: "Nếu cứ tiếp tục đi ngẫu nhiên rất lâu, khả năng tình cờ đi ngang lại vạch xuất phát ở trên đường thẳng hoặc mặt sân (1D, 2D) khác gì so với bay trong không trung (3D)?",
        options: [
            "Ở 1D và 2D sớm muộn cũng đi ngang lại điểm đầu, còn trong không gian 3D phần lớn sẽ bay lạc xa dần (chỉ khoảng 34% quay lại).",
            "Ở cả 1D, 2D lẫn 3D đều không bao giờ có cơ hội đi ngang lại vị trí ban đầu.",
            "Trong không gian 3D dễ quay lại điểm đầu nhất vì có thêm hướng lên và xuống để quay về.",
            "Càng nhiều chiều không gian thì phạm vi di chuyển càng hẹp nên bắt buộc quay về sau vài chục bước."
        ],
        correct: 0,
        explanation: "Trên lối đi hẹp 1D hay mặt sân 2D, số hướng rẽ còn ít nên đi đủ lâu chắc chắn sẽ có lúc tạt ngang lại chỗ cũ. Khi lên không gian 3D, có thêm chiều cao mở ra quá nhiều ngả rẽ mới khiến đa số quỹ đạo trôi xa dần mà không gặp lại điểm xuất phát."
    },
    {
        id: 4,
        topic: "Hình dạng đám đông",
        question: "Khi thả 50 người cùng đi ngẫu nhiên hết 200 bước trên mặt sân 2D, vị trí dừng chân của họ phân bố như thế nào?",
        options: [
            "Tập trung đông nhất ở vùng gần điểm xuất phát và thưa dần khi ra xa, giống giọt mực loang trên giấy.",
            "Xếp thành một vòng tròn rỗng ở rìa ngoài, còn vùng gần điểm xuất phát hoàn toàn trống.",
            "Dồn cả đám đông về cùng một hướng duy nhất như bị gió thổi.",
            "Rải đều tăm tắp khắp mặt sân với khoảng cách giữa mọi người bằng nhau."
        ],
        correct: 0,
        explanation: "Để dạt ra thật xa cần rất nhiều bước tình cờ cùng chung một hướng — điều hiếm khi xảy ra, trong khi các tổ hợp bước tiến lùi xen kẽ lại rất phổ biến. Nhờ đó đám đông tụ dày ở vùng gần tâm và loãng dần ra rìa ngoài, đúng như cách mùi hương hay giọt mực khuếch tán."
    },
    {
        id: 5,
        topic: "Hình dạng vết đường đi",
        question: "Quan sát vết di chuyển của một người đi ngẫu nhiên trên biểu đồ, đường đi đó có đặc điểm gì?",
        options: [
            "Là đường gấp khúc dích dắc, tự cắt qua lối cũ nhiều lần và không thể đoán trước hướng rẽ kế tiếp.",
            "Là đường cong trơn mượt giống quỹ đạo quả bóng được ném lên cao.",
            "Là đường thẳng kéo dài một mạch từ lúc xuất phát đến khi dừng.",
            "Luôn khép kín thành các hình vuông hoặc hình tròn lặp đi lặp lại đều đặn."
        ],
        correct: 0,
        explanation: "Mỗi bước chân mới được chọn độc lập, không phụ thuộc vào bước trước đó vừa rẽ hướng nào. Vì vậy vết đường đi liên tục gãy góc, quẩn quanh một vùng một lúc rồi bất ngờ chuyển sang vùng khác."
    }
];

// --- 2. Trạng Thái Học Sinh ---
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
    simMode: 'sync' // 'sync' (theo dõi GV) hoặc 'free' (tự thử nghiệm)
};

let ws = null;
let freeSim = {
    dim: 2, drunks: 5, steps: 150, currentStep: 0,
    isPlaying: false, timer: null, walksData: [], maxLimit: 10, maxDist: 10
};

const colorPalette = ['#ef4444', '#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899', '#14b8a6', '#f43f5e'];
function getColor(i) { return colorPalette[i % colorPalette.length]; }

// --- 3. Đăng Nhập & Kết Nối WebSocket ---
function checkSavedStudent() {
    const savedName = localStorage.getItem('stem_student_name');
    if (savedName) {
        document.getElementById('studentNameInput').value = savedName;
    }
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
            name: studentState.name
        }));
        showToast("Đã kết nối lớp học.");
    };

    ws.onmessage = (event) => {
        try {
            const data = JSON.parse(event.data);
            handleServerMessage(data);
        } catch (e) {
            console.error("Lỗi parse WS:", e);
        }
    };

    ws.onclose = () => {
        document.getElementById('studentConnText').innerText = "Mất kết nối";
        document.getElementById('studentConnBadge').className = "ds-badge ds-badge-danger";
        setTimeout(initWebSocket, 2500);
    };
}

function handleServerMessage(msg) {
    if (msg.type === "joined_ack") {
        studentState.id = msg.student_id;
        studentState.quizUnlocked = msg.quiz_unlocked;
        studentState.quizAccepting = msg.quiz_accepting;
        if (msg.latest_sim && studentState.simMode === 'sync') {
            renderBroadcastedSim(msg.latest_sim);
        }
        renderQuizCards();
    } 
    else if (msg.type === "submit_ack") {
        if (msg.success) {
            studentState.submitted = true;
            studentState.score = msg.score;
            studentState.quizUnlocked = msg.quiz_unlocked;
            updateSubmissionStatusUI();
            renderQuizCards();
            showToast("Đã nộp bài thành công. Thầy/Cô đã nhận được câu trả lời.");
        } else {
            alert(msg.message || "Không thể nộp bài lúc này.");
        }
    } 
    else if (msg.type === "quiz_unlocked_change") {
        studentState.quizUnlocked = msg.quiz_unlocked;
        updateSubmissionStatusUI();
        renderQuizCards();
        if (msg.quiz_unlocked) {
            showToast("Thầy/Cô đã mở đáp án và lời giải thích.");
        }
    } 
    else if (msg.type === "quiz_accepting_change") {
        studentState.quizAccepting = msg.quiz_accepting;
        if (!msg.quiz_accepting) {
            showToast("Thầy/Cô đã khóa cổng nhận bài.");
        } else {
            showToast("Thầy/Cô đã mở lại cổng nhận bài.");
        }
    } 
    else if (msg.type === "sim_broadcast") {
        // Nhận luồng mô phỏng phát sóng trực tiếp từ Giáo viên
        if (studentState.simMode === 'sync') {
            renderBroadcastedSim(msg.sim_state);
        }
    } 
    else if (msg.type === "session_reset") {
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
}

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

// --- 4. Render Phiếu Dự Đoán Trắc Nghiệm ---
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

            // Nếu thầy/cô đã mở khóa đáp án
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
    // Nếu đã nộp bài hoặc thầy cô đã mở khóa đáp án thì không cho chọn lại
    if (studentState.submitted && !studentState.quizUnlocked) {
        showToast("Em đã nộp bài rồi. Bấm 'Sửa lại' ở trên nếu cần thay đổi!");
        return;
    }
    if (studentState.quizUnlocked) return;

    studentState.answers[qId] = optIdx;
    renderQuizCards();
}

function updateQuizNote(qId, note) {
    studentState.notes[qId] = note;
}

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
        document.getElementById('quizScoreDesc').innerText = "Xem phần giải thích bên dưới mỗi câu hỏi để đối chiếu với biểu đồ mô phỏng.";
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

    if (tab === 'sim') {
        setTimeout(() => {
            Plotly.Plots.resize('chartStudentTraj');
            Plotly.Plots.resize('chartStudentDist');
        }, 50);
    }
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
        pauseFreeSim();
    } else {
        freeBtn.className = "ds-tab active";
        syncBtn.className = "ds-tab";
        syncCard.classList.add('hidden');
        freeCard.classList.remove('hidden');
        resetFreeSim();
    }
}

// --- 6. Vẽ Mô Phỏng Đồng Bộ Từ Thầy/Cô (Sync) ---
function renderBroadcastedSim(sim) {
    if (!sim || !sim.walksData) return;

    document.getElementById('liveSyncBadge').classList.remove('hidden');
    document.getElementById('syncStatusText').innerText = sim.isPlaying ? "Thầy/Cô đang chạy mô phỏng..." : "Thầy/Cô đang tạm dừng";
    document.getElementById('syncStepBadge').innerText = `Bước: ${sim.currentStep} / ${sim.steps}`;

    const dim = sim.dim || 2;
    const currentStep = sim.currentStep || 0;
    const drunks = sim.drunks || sim.walksData.length;

    let trajTraces = [];
    let distTraces = [];
    let headX = [], headY = [], headZ = [], headTexts = [], headColors = [];
    let distHeadX = [], distHeadY = [], distHeadColors = [];
    const icon = dim === 3 ? '🚁' : '🚶‍♂️';

    if (dim !== 1) {
        trajTraces.push({
            x: [0], y: [0], z: dim === 3 ? [0] : undefined,
            mode: 'text', type: dim === 3 ? 'scatter3d' : 'scatter',
            text: ['🏠'], textfont: { size: 18 }
        });
    }

    for (let i = 0; i < drunks; i++) {
        const w = sim.walksData[i];
        if (!w) continue;
        const c = getColor(i);
        let tx, ty, tz;

        if (dim === 1) {
            tx = w.t.slice(0, currentStep + 1);
            ty = w.x.slice(0, currentStep + 1);
        } else {
            tx = w.x.slice(0, currentStep + 1);
            ty = w.y.slice(0, currentStep + 1);
            tz = dim === 3 ? w.z.slice(0, currentStep + 1) : undefined;
        }

        trajTraces.push({
            x: tx, y: ty, z: tz,
            mode: 'lines', type: dim === 3 ? 'scatter3d' : 'scatter',
            line: { width: 2, color: c }, opacity: 0.55
        });

        headX.push(tx[tx.length - 1]);
        headY.push(ty[ty.length - 1]);
        if (dim === 3) headZ.push(tz[tz.length - 1]);
        headTexts.push(icon);
        headColors.push(c);

        const dt = w.t.slice(0, currentStep + 1);
        const dd = w.dist.slice(0, currentStep + 1);

        distTraces.push({
            x: dt, y: dd, mode: 'lines', type: 'scatter',
            line: { width: 2, color: c }, opacity: 0.6
        });

        distHeadX.push(dt[dt.length - 1]);
        distHeadY.push(dd[dd.length - 1]);
        distHeadColors.push(c);
    }

    trajTraces.push({
        x: headX, y: headY, z: dim === 3 ? headZ : undefined,
        mode: 'markers+text', type: dim === 3 ? 'scatter3d' : 'scatter',
        text: headTexts, textfont: { size: 18 }, textposition: 'top center',
        marker: { size: 5, color: headColors }
    });

    distTraces.push({
        x: distHeadX, y: distHeadY, mode: 'markers', type: 'scatter',
        marker: { size: 6, color: distHeadColors }
    });

    const pal = typeof getStemPlotColors === 'function'
        ? getStemPlotColors()
        : { text: '#14171f', grid: '#e3e7ef', sceneBg: '#f3f5f8' };
    const bg = 'rgba(0,0,0,0)';
    let trajLayout = {
        paper_bgcolor: bg, plot_bgcolor: bg,
        font: { color: pal.text, family: 'Inter', size: 10.5 },
        margin: { l: 34, r: 15, t: 32, b: 32 },
        showlegend: false, hovermode: false
    };

    const maxLimit = sim.maxLimit || 10;
    if (dim === 1) {
        trajLayout.title = 'Vị trí theo số bước (1D)';
        trajLayout.xaxis = { range: [0, sim.steps], gridcolor: pal.grid };
        trajLayout.yaxis = { range: [-maxLimit, maxLimit], gridcolor: pal.grid };
    } else if (dim === 2) {
        trajLayout.title = 'Đường đi trên mặt phẳng (2D)';
        trajLayout.xaxis = { range: [-maxLimit, maxLimit], gridcolor: pal.grid };
        trajLayout.yaxis = { range: [-maxLimit, maxLimit], gridcolor: pal.grid, scaleanchor: 'x' };
    } else {
        trajLayout.title = 'Không gian 3D';
        trajLayout.margin = { l: 0, r: 0, t: 30, b: 0 };
        trajLayout.scene = {
            xaxis: { range: [-maxLimit, maxLimit], gridcolor: pal.grid, backgroundcolor: pal.sceneBg },
            yaxis: { range: [-maxLimit, maxLimit], gridcolor: pal.grid, backgroundcolor: pal.sceneBg },
            zaxis: { range: [-maxLimit, maxLimit], gridcolor: pal.grid, backgroundcolor: pal.sceneBg }
        };
    }

    const distLayout = {
        paper_bgcolor: bg, plot_bgcolor: bg,
        font: { color: pal.text, family: 'Inter', size: 10.5 },
        margin: { l: 34, r: 15, t: 32, b: 32 },
        title: 'Khoảng cách tới điểm xuất phát',
        xaxis: { title: 'Số bước', range: [0, sim.steps], gridcolor: pal.grid },
        yaxis: { title: 'Khoảng cách', range: [0, sim.maxDist || 10], gridcolor: pal.grid },
        showlegend: false
    };

    Plotly.react('chartStudentTraj', trajTraces, trajLayout, { responsive: true, displayModeBar: false });
    Plotly.react('chartStudentDist', distTraces, distLayout, { responsive: true, displayModeBar: false });
}

// --- 7. Chế Độ Học Sinh Tự Thử Nghiệm Mô Phỏng (Free Exploration) ---
function generateFreeWalks() {
    freeSim.dim = parseInt(document.getElementById('freeDimSelect').value);
    freeSim.drunks = parseInt(document.getElementById('freeDrunks').value);
    freeSim.steps = parseInt(document.getElementById('freeSteps').value);

    freeSim.walksData = [];
    freeSim.maxLimit = 0;
    freeSim.maxDist = 0;

    for (let i = 0; i < freeSim.drunks; i++) {
        let walk = { t: [0], x: [0], y: [0], z: [0], dist: [0] };
        let cx = 0, cy = 0, cz = 0;

        for (let s = 1; s <= freeSim.steps; s++) {
            if (freeSim.dim === 1) {
                cx += (Math.random() < 0.5) ? 1 : -1;
            } else if (freeSim.dim === 2) {
                const r = Math.floor(Math.random() * 4);
                if (r === 0) cx += 1;
                else if (r === 1) cx -= 1;
                else if (r === 2) cy += 1;
                else cy -= 1;
            } else if (freeSim.dim === 3) {
                const r = Math.floor(Math.random() * 6);
                if (r === 0) cx += 1;
                else if (r === 1) cx -= 1;
                else if (r === 2) cy += 1;
                else if (r === 3) cy -= 1;
                else if (r === 4) cz += 1;
                else cz -= 1;
            }

            const dist = Math.sqrt(cx*cx + cy*cy + cz*cz);
            walk.t.push(s);
            walk.x.push(cx);
            walk.y.push(cy);
            walk.z.push(cz);
            walk.dist.push(dist);

            const m = Math.max(Math.abs(cx), Math.abs(cy), Math.abs(cz));
            if (m > freeSim.maxLimit) freeSim.maxLimit = m;
            if (dist > freeSim.maxDist) freeSim.maxDist = dist;
        }
        freeSim.walksData.push(walk);
    }

    freeSim.maxLimit = Math.max(5, freeSim.maxLimit + 2);
    freeSim.maxDist = Math.max(5, Math.ceil(freeSim.maxDist + 2));
}

function renderFreeStep() {
    renderBroadcastedSim({
        dim: freeSim.dim,
        drunks: freeSim.drunks,
        steps: freeSim.steps,
        currentStep: freeSim.currentStep,
        walksData: freeSim.walksData,
        maxLimit: freeSim.maxLimit,
        maxDist: freeSim.maxDist,
        isPlaying: freeSim.isPlaying
    });
}

function playFreeSim() {
    if (freeSim.currentStep >= freeSim.steps) freeSim.currentStep = 0;
    freeSim.isPlaying = true;
    if (freeSim.timer) clearInterval(freeSim.timer);
    freeSim.timer = setInterval(() => {
        if (freeSim.currentStep >= freeSim.steps) {
            pauseFreeSim();
            return;
        }
        freeSim.currentStep++;
        renderFreeStep();
    }, 35);
}

function pauseFreeSim() {
    freeSim.isPlaying = false;
    if (freeSim.timer) clearInterval(freeSim.timer);
}

function resetFreeSim() {
    pauseFreeSim();
    generateFreeWalks();
    freeSim.currentStep = 0;
    renderFreeStep();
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
    window.addEventListener('stem-theme-change', () => {
        if (studentState.simMode === 'free' && freeSim.walksData.length > 0) {
            renderFreeStep();
        }
    });
});


Object.assign(window, {
  getColor,
  checkSavedStudent,
  joinClassroom,
  initWebSocket,
  handleServerMessage,
  shuffleStudentQuizOptions,
  renderQuizCards,
  selectQuizOption,
  updateQuizNote,
  updateAnsweredCount,
  submitQuiz,
  allowReEdit,
  updateSubmissionStatusUI,
  switchStudentTab,
  setSimMode,
  renderBroadcastedSim,
  generateFreeWalks,
  renderFreeStep,
  playFreeSim,
  pauseFreeSim,
  resetFreeSim,
  showToast
});
