// --- 1. Dữ Liệu 5 Câu Hỏi Dự Đoán Hiện Tượng Khoa Học ---
const quizQuestions = [
    {
        id: 1,
        topic: "Kỳ vọng vị trí trung bình",
        question: "Trong không gian 1D hoặc 2D, ở mỗi bước gã say có xác suất rẽ các hướng đối xứng bằng nhau (50-50 trong 1D, 25% trong 2D). Nếu cho 50 gã say cùng xuất phát tại nhà (0,0) và đi 200 bước, vị trí trung bình (trọng tâm đám đông) sẽ ở đâu?",
        options: [
            "A. Xấp xỉ tại điểm gốc (0, 0) vì các bước đi sang các hướng đối xứng triệt tiêu lẫn nhau khi lấy trung bình.",
            "B. Luôn dạt về góc trên bên phải (tọa độ cực đại dương).",
            "C. Tất cả đều kết thúc tại cùng một điểm duy nhất cách nhà đúng 200 bước.",
            "D. Tất cả tự động quay trở lại nhà và đứng yên tại đó."
        ],
        correct: 0,
        explanation: "Theo tính chất đối xứng của bước đi ngẫu nhiên không thiên vị, kỳ vọng toán học E[ΔX] = 0. Do đó vị trí trung bình của tập hợp hạt lớn sau N bước luôn hội tụ về điểm gốc ban đầu (0, 0)."
    },
    {
        id: 2,
        topic: "Quy luật khoảng cách theo số bước",
        question: "Khi một gã say bước được N = 100 bước rồi tiếp tục bước lên N = 400 bước (số bước tăng gấp 4 lần), khoảng cách trung bình của anh ta so với điểm xuất phát ban đầu sẽ tăng như thế nào?",
        options: [
            "A. Tăng gấp khoảng 2 lần (tỉ lệ thuận với căn bậc hai của số bước: d ∝ √N).",
            "B. Tăng gấp 4 lần theo tỉ lệ thuận tuyến tính với số bước (d ∝ N).",
            "C. Tăng gấp 16 lần theo hàm bậc hai (d ∝ N²).",
            "D. Khoảng cách không đổi vì anh ta đi ngẫu nhiên nên không rời xa gốc."
        ],
        correct: 0,
        explanation: "Đây là định luật căn bản của Einstein (1905) về chuyển động Brown: Khoảng cách căn quân phương tỉ lệ thuận với căn bậc hai của số bước d ∝ √N. Khi bước tăng 4 lần (100 -> 400), khoảng cách trung bình chỉ tăng √4 = 2 lần!"
    },
    {
        id: 3,
        topic: "Số chiều không gian & Khả năng về nhà",
        question: "George Pólya đã chứng minh định lý lừng danh: 'Gã say chắc chắn về nhà, nhưng cánh chim say có thể lạc mãi mãi'. Khi đổi từ không gian 1D, 2D sang 3D (Drone trong không gian), xác suất để hạt quay lại điểm xuất phát ít nhất 1 lần sẽ như thế nào?",
        options: [
            "A. Ở 1D và 2D xác suất quay lại điểm gốc là 100% (chắc chắn xảy ra); nhưng ở 3D xác suất chỉ khoảng 34% (có thể đi xa mãi không bao giờ trở lại).",
            "B. Ở cả 1D, 2D và 3D xác suất quay lại gốc đều bằng 0%.",
            "C. Ở 3D dễ quay lại gốc hơn 1D rất nhiều vì có tới 6 hướng tự do.",
            "D. Không gian càng nhiều chiều thì quỹ đạo càng thu hẹp và bắt buộc phải quay về gốc sau 50 bước."
        ],
        correct: 0,
        explanation: "Định lý George Pólya (1921): Bước đi ngẫu nhiên là hồi quy (recurrent) trong 1D và 2D (xác suất trở về P = 1). Nhưng trong 3D, bước đi trở thành nhất thời (transient) với xác suất trở về chỉ khoảng 34.05%!"
    },
    {
        id: 4,
        topic: "Phân bố của đám đông hạt & Khuếch tán",
        question: "Nếu tăng số gã say lên tối đa (50 gã say) và chạy hết 200 bước, khi nhìn toàn cảnh vị trí kết thúc của 50 gã say, mật độ phân bố không gian sẽ có hình thái nào?",
        options: [
            "A. Tập trung đông đúc nhất ở gần điểm gốc và thưa dần khi ra xa, tạo thành Phân bố Chuẩn (Gaussian / Phân bố hình chuông).",
            "B. Tất cả 50 gã say xếp thành một vòng tròn rỗng hoàn hảo ở rìa ngoài.",
            "C. Tất cả dồn hết về một hướng duy nhất như bị gió thổi mạnh.",
            "D. Phân bố đều chằn chặn như các ô bàn cờ với khoảng cách bằng nhau tuyệt đối."
        ],
        correct: 0,
        explanation: "Theo Định lý Giới hạn Trung tâm, tổng hợp các bước đi ngẫu nhiên tạo nên Phân bố Gauss. Mật độ hạt dày đặc nhất gần gốc và loang dần theo hàm e^(-r² / 2σ²). Đây là cơ chế của định luật khuếch tán chất!"
    },
    {
        id: 5,
        topic: "Bản chất hình học của quỹ đạo",
        question: "Quan sát từng đường nét di chuyển của gã say trên biểu đồ, hình dạng của đường đi có đặc điểm hình học gì?",
        options: [
            "A. Là đường gấp khúc dích dắc ngẫu nhiên (Random Walk) tự cắt chính mình nhiều lần, có tính tự tương đồng dạng Fractal và không thể đoán trước hướng bước tới.",
            "B. Là đường parabol trơn tru mềm mại giống đường bay của quả bóng khi ném lên cao.",
            "C. Là đường thẳng tắp không bao giờ đổi hướng.",
            "D. Luôn tạo thành các hình vuông hoặc tam giác đều khép kín lặp lại tuần hoàn."
        ],
        correct: 0,
        explanation: "Quỹ đạo bước đi ngẫu nhiên là đường liên tục nhưng không khả vi (không có tiếp tuyến ở bất kỳ đâu) và mang tính chất Fractal với số chiều Hausdorff D = 2."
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
        document.getElementById('studentConnBadge').className = "flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-[11px] font-semibold bg-emerald-950/60 text-emerald-400 border border-emerald-500/30";

        // Gửi thông tin tham gia lớp
        ws.send(JSON.stringify({
            type: "student_join",
            name: studentState.name
        }));
        showToast("👋 Đã kết nối với Thầy/Cô!");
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
        document.getElementById('studentConnBadge').className = "flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-[11px] font-semibold bg-rose-950/60 text-rose-400 border border-rose-500/30";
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
            showToast("🎉 Nộp bài thành công! Thầy/Cô đã nhận được câu trả lời.");
        } else {
            alert(msg.message || "Không thể nộp bài lúc này.");
        }
    } 
    else if (msg.type === "quiz_unlocked_change") {
        studentState.quizUnlocked = msg.quiz_unlocked;
        updateSubmissionStatusUI();
        renderQuizCards();
        if (msg.quiz_unlocked) {
            showToast("🔓 Thầy/Cô đã mở khóa đáp án & giải thích!");
        }
    } 
    else if (msg.type === "quiz_accepting_change") {
        studentState.quizAccepting = msg.quiz_accepting;
        if (!msg.quiz_accepting) {
            showToast("🛑 Thầy/Cô đã khóa cổng nhận bài.");
        } else {
            showToast("▶ Thầy/Cô đã mở lại cổng nhận bài.");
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
        updateSubmissionStatusUI();
        renderQuizCards();
        showToast("🔄 Thầy/Cô đã làm mới phiên học.");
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

        q.options.forEach((optText, optIdx) => {
            const isSelected = studentState.answers[q.id] === optIdx;
            let extraClass = '';

            // Nếu thầy/cô đã mở khóa đáp án
            if (studentState.quizUnlocked) {
                if (optIdx === q.correct) extraClass = 'correct';
                else if (isSelected && optIdx !== q.correct) extraClass = 'incorrect';
            } else if (isSelected) {
                extraClass = 'selected';
            }

            optionsHtml += `
                <div class="quiz-opt-btn ${extraClass}" onclick="selectQuizOption(${q.id}, ${optIdx})">
                    <div class="opt-circle">${optLetters[optIdx]}</div>
                    <div class="flex-grow">${optText}</div>
                </div>
            `;
        });

        let explanationStyle = studentState.quizUnlocked ? 'display: block;' : 'display: none;';
        let savedNote = studentState.notes[q.id] || '';

        let statusBadgeHtml = '';
        if (studentState.quizUnlocked) {
            if (studentState.answers[q.id] === q.correct) {
                statusBadgeHtml = `<span class="text-emerald-400 text-xs font-semibold">✔ Đúng (+1 điểm)</span>`;
            } else if (studentState.answers[q.id] !== undefined) {
                statusBadgeHtml = `<span class="text-rose-400 text-xs font-semibold">✘ Chưa chính xác</span>`;
            } else {
                statusBadgeHtml = `<span class="text-slate-500 text-xs font-medium">⚪ Chưa chọn</span>`;
            }
        }

        html += `
            <div class="glass-card p-4 md:p-5 flex flex-col gap-3.5" id="quiz-card-${q.id}">
                <div class="flex justify-between items-center">
                    <span class="bg-indigo-500/20 text-indigo-300 border border-indigo-400/30 px-2.5 py-0.5 rounded-full text-xs font-semibold">
                        Câu ${q.id} • ${q.topic}
                    </span>
                    <span>${statusBadgeHtml}</span>
                </div>
                <div class="text-white font-medium text-sm md:text-base leading-relaxed">
                    ${q.question}
                </div>
                <div class="flex flex-col gap-2">
                    ${optionsHtml}
                </div>
                <div>
                    <input type="text" class="w-full bg-slate-900/70 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white placeholder-slate-500 outline-none focus:border-indigo-500 transition-colors"
                        placeholder="✏️ Viết ghi chú ngắn / giải thích lý do dự đoán của em..."
                        value="${savedNote}"
                        oninput="updateQuizNote(${q.id}, this.value)"
                        ${studentState.submitted && !studentState.quizUnlocked ? 'disabled' : ''}>
                </div>
                <div class="p-3.5 rounded-xl bg-slate-900/90 border border-emerald-500/30 text-xs text-slate-300 leading-relaxed" style="${explanationStyle}">
                    <b class="text-emerald-400 flex items-center gap-1 mb-1">💡 Giải thích khoa học:</b>
                    <span>${q.explanation}</span>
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
        badge.innerText = "✅ Đã nộp bài";
        badge.className = "bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 px-2.5 py-1 rounded-xl text-[11px] font-semibold";
        notice.classList.remove('hidden');
        submitBtn.innerText = "✔ Em Đã Nộp Bài";
        submitBtn.className = "w-full sm:w-auto bg-slate-800 text-slate-400 font-bold py-3 px-8 rounded-xl text-xs md:text-sm cursor-not-allowed";
    } else {
        badge.innerText = "⚪ Chưa nộp bài";
        badge.className = "bg-slate-800 text-slate-400 border border-slate-700 px-2.5 py-1 rounded-xl text-[11px] font-semibold";
        notice.classList.add('hidden');
        submitBtn.innerText = "📤 Nộp Bài Cho Thầy / Cô";
        submitBtn.className = "w-full sm:w-auto bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-bold py-3 px-8 rounded-xl text-xs md:text-sm shadow-lg shadow-indigo-600/30 transition-all";
    }

    // Nếu Thầy/Cô đã mở khóa đáp án
    if (studentState.quizUnlocked) {
        resultBanner.classList.remove('hidden');
        notice.classList.add('hidden');
        const score = studentState.score !== null ? studentState.score : 0;
        document.getElementById('quizScoreTitle').innerText = `Điểm số của em: ${score} / 5 câu chính xác!`;

        if (score === 5) {
            document.getElementById('quizScoreEmoji').innerText = "🌟";
            document.getElementById('quizScoreDesc').innerText = "Xuất sắc! Em đã dự đoán chính xác tất cả các quy luật vật lý và toán học của bước đi ngẫu nhiên!";
        } else if (score >= 3) {
            document.getElementById('quizScoreEmoji').innerText = "🎉";
            document.getElementById('quizScoreDesc').innerText = "Rất tốt! Hãy xem lại các ô giải thích chi tiết phía dưới để hiểu sâu hơn về hiện tượng nhé.";
        } else {
            document.getElementById('quizScoreEmoji').innerText = "💡";
            document.getElementById('quizScoreDesc').innerText = "Đừng lo lắng! Bước đi ngẫu nhiên có nhiều hiện tượng nghịch lý bất ngờ. Hãy xem giải thích khoa học dưới đây nhé.";
        }
    } else {
        resultBanner.classList.add('hidden');
    }
}

// --- 5. Điều Hướng Tab Giao Diện ---
function switchStudentTab(tab) {
    studentState.currentTab = tab;
    document.getElementById('sectionQuiz').style.display = tab === 'quiz' ? 'flex' : 'none';
    document.getElementById('sectionSim').style.display = tab === 'sim' ? 'flex' : 'none';

    document.getElementById('navBtnQuiz').className = `tab-btn flex-1 py-2.5 rounded-xl font-semibold text-xs md:text-sm flex items-center justify-center gap-2 ${tab === 'quiz' ? 'active' : ''}`;
    document.getElementById('navBtnSim').className = `tab-btn flex-1 py-2.5 rounded-xl font-semibold text-xs md:text-sm flex items-center justify-center gap-2 ${tab === 'sim' ? 'active' : ''}`;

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
        syncBtn.className = "px-3 py-1.5 rounded-lg text-xs font-semibold bg-indigo-600 text-white transition-all flex items-center gap-1";
        freeBtn.className = "px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-400 hover:text-white transition-all flex items-center gap-1";
        syncCard.classList.remove('hidden');
        freeCard.classList.add('hidden');
        pauseFreeSim();
    } else {
        freeBtn.className = "px-3 py-1.5 rounded-lg text-xs font-semibold bg-purple-600 text-white transition-all flex items-center gap-1";
        syncBtn.className = "px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-400 hover:text-white transition-all flex items-center gap-1";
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

    const bg = 'rgba(0,0,0,0)';
    let trajLayout = {
        paper_bgcolor: bg, plot_bgcolor: bg,
        font: { color: '#e2e8f0', family: 'Inter', size: 10 },
        margin: { l: 30, r: 15, t: 30, b: 30 },
        showlegend: false, hovermode: false
    };

    const maxLimit = sim.maxLimit || 10;
    if (dim === 1) {
        trajLayout.title = 'Quỹ đạo 1D (Vị trí theo thời gian)';
        trajLayout.xaxis = { range: [0, sim.steps], gridcolor: '#1e293b' };
        trajLayout.yaxis = { range: [-maxLimit, maxLimit], gridcolor: '#1e293b' };
    } else if (dim === 2) {
        trajLayout.title = 'Quỹ đạo 2D (Quảng trường)';
        trajLayout.xaxis = { range: [-maxLimit, maxLimit], gridcolor: '#1e293b' };
        trajLayout.yaxis = { range: [-maxLimit, maxLimit], gridcolor: '#1e293b', scaleanchor: 'x' };
    } else {
        trajLayout.title = 'Không gian 3D';
        trajLayout.margin = { l: 0, r: 0, t: 30, b: 0 };
        trajLayout.scene = {
            xaxis: { range: [-maxLimit, maxLimit], backgroundcolor: '#0f172a' },
            yaxis: { range: [-maxLimit, maxLimit], backgroundcolor: '#0f172a' },
            zaxis: { range: [-maxLimit, maxLimit], backgroundcolor: '#0f172a' }
        };
    }

    const distLayout = {
        paper_bgcolor: bg, plot_bgcolor: bg,
        font: { color: '#e2e8f0', family: 'Inter', size: 10 },
        margin: { l: 30, r: 15, t: 30, b: 30 },
        title: 'Khoảng cách so với Gốc',
        xaxis: { title: 'Số bước', range: [0, sim.steps], gridcolor: '#1e293b' },
        yaxis: { title: 'Độ xa (d)', range: [0, sim.maxDist || 10], gridcolor: '#1e293b' },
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

function showToast(msg) {
    const toast = document.getElementById('appToast');
    if (!toast) return;
    toast.innerHTML = msg;
    toast.style.opacity = '1';
    toast.style.transform = 'translate(-50%, 0)';
    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transform = 'translate(-50%, 20px)';
    }, 2600);
}

// Khởi động khi tải xong trang
window.addEventListener('load', () => {
    checkSavedStudent();
    renderQuizCards();
});
