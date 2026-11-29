const LESSON_ID = 'cooking';

const quizQuestions = [
    {
        id: 1,
        topic: "Nhiệt độ & Vận tốc phân tử",
        question: "Khi bật bếp đun nóng nồi nước, năng lượng nhiệt được cung cấp cho hệ thống. Theo Thuyết động học phân tử, chuyển động của các phân tử nước sẽ thay đổi như thế nào?",
        options: [
            "A. Vận tốc chuyển động nhiệt hỗn loạn tăng lên, các cú va chạm giữa các phân tử diễn ra nhanh và dữ dội hơn.",
            "B. Các phân tử chỉ nở to ra về kích thước, tốc độ di chuyển vẫn giữ nguyên không đổi.",
            "C. Các phân tử bắt đầu chuyển động theo hàng lối thẳng tắp có trật tự từ đáy lên mặt nước.",
            "D. Các phân tử giảm dần tốc độ và đứng yên khi nhiệt độ đạt mức cao nhất."
        ],
        correct: 0,
        explanation: "Theo Thuyết động học phân tử, nhiệt độ là thước đo động năng chuyển động nhiệt trung bình của các phân tử (Ed = 3/2 * kB * T). Khi nhiệt độ tăng, các phân tử hấp thụ nhiệt năng chuyển hóa thành động năng, khiến chúng chuyển động hỗn loạn nhanh hơn và va đập dữ dội hơn."
    },
    {
        id: 2,
        topic: "Quá trình lan tỏa nhiệt (Dẫn nhiệt & Đối lưu)",
        question: "Nguồn lửa đặt ở đáy nồi. Khi vừa bật bếp lên, hiện tượng tăng nhiệt độ và tăng tốc của các phân tử trong lòng chất lỏng sẽ diễn ra theo quy luật nào?",
        options: [
            "A. Tất cả các phân tử từ đáy lên đến mặt thoáng lập tức tăng tốc đạt vận tốc tối đa cùng một lúc.",
            "B. Nhiệt truyền từ đáy lên: Các hạt ở sát đáy nồi nóng lên và tăng tốc trước, sau đó truyền động năng dần dần lên các tầng nước phía trên thông qua va chạm và đối lưu.",
            "C. Các hạt ở bề mặt trên cùng nóng lên trước rồi mới truyền nhiệt ngược xuống đáy nồi.",
            "D. Chỉ có 10 hạt màu được đánh dấu là tăng tốc, các hạt còn lại không bị ảnh hưởng bởi nhiệt độ."
        ],
        correct: 1, // Đáp án B
        explanation: "Nhiệt lượng truyền từ mâm nhiệt đáy nồi vào chất lỏng trước tiên. Các phân tử ở đáy hấp thụ nhiệt nóng lên, chuyển động nhanh hơn, dãn nở (giảm khối lượng riêng) và nổi lên trên (đối lưu nhiệt), đồng thời va chạm truyền động năng cho các phân tử lân cận (dẫn nhiệt). Do đó nhiệt độ và vận tốc hạt lan tỏa dần từ đáy lên đỉnh nồi."
    },
    {
        id: 3,
        topic: "Khối lượng & Quán tính chuyển động nhiệt",
        question: "Ở cùng một nhiệt độ, nếu bạn tăng thanh trượt 'Khối lượng phân tử' lên mức cao hơn (hạt nặng hơn), quỹ đạo và vận tốc của hạt nặng sẽ có đặc điểm gì so với hạt nhẹ?",
        options: [
            "A. Hạt nặng có quán tính lớn hơn nên vận tốc trung bình nhỏ hơn (v ∝ 1/√m), chuyển động đầm hơn và ít bị đổi hướng đột ngột khi bị hạt khác va chạm.",
            "B. Hạt nặng hơn sẽ chuyển động nhanh gấp đôi các hạt nhẹ vì tích tụ nhiều khối lượng hơn.",
            "C. Hạt nặng lập tức rơi xuống đáy và nằm bất động hoàn toàn, không tham gia va chạm nhiệt.",
            "D. Khối lượng không có bất kỳ ảnh hưởng nào đến tốc độ hay quỹ đạo chuyển động nhiệt của hạt."
        ],
        correct: 0,
        explanation: "Theo định lý cân bằng đều động năng (1/2 * m * v² = 3/2 * kB * T), ở cùng nhiệt độ, hạt có khối lượng m càng lớn thì vận tốc trung bình càng nhỏ. Đồng thời theo định luật II Newton (a = F/m), hạt có quán tính lớn khó bị gia tốc và đổi hướng đột ngột khi va chạm với các hạt nhẹ."
    },
    {
        id: 4,
        topic: "Bản chất Chuyển động Brown (10 hạt theo dõi)",
        question: "Khi bấm 'Bật Đường Đi (10 hạt)' để hiển thị vết quỹ đạo chuyển động theo thời gian, hình dạng của đường đi sẽ có đặc điểm gì?",
        options: [
            "A. Là đường gấp khúc dích dắc ngẫu nhiên (Random Walk), liên tục đổi hướng sau mỗi cú va chạm đàn hồi.",
            "B. Là những vòng tròn đồng tâm quay đều đặn quanh trục giữa của nồi.",
            "C. Là những đường thẳng tắp nối từ thành nồi bên này sang thành nồi bên kia không đổi hướng.",
            "D. Là đường xoắn ốc đều đặn thu nhỏ dần về tâm bình."
        ],
        correct: 0,
        explanation: "Năm 1827, Robert Brown phát hiện ra chuyển động hỗn loạn không ngừng của các hạt trong chất lỏng. Quỹ đạo của chuyển động Brown là đường đi ngẫu nhiên (Random Walk) gồm vô số các đoạn bay tự do thẳng bị bẻ gãy phương hướng liên tục bởi các cú va chạm ngẫu nhiên với các phân tử xung quanh."
    },
    {
        id: 5,
        topic: "Mật độ hạt & Tần số va chạm",
        question: "Khi kéo thanh trượt 'Thêm hạt phụ' từ 0 lên 100+ hạt (tăng mật độ phân tử trong cùng một thể tích), hiện tượng gì sẽ xảy ra rõ rệt nhất?",
        options: [
            "A. Tần số va chạm giữa các hạt tăng vọt, quãng đường tự do trung bình giữa 2 lần va chạm liên tiếp ngắn lại.",
            "B. Các hạt sẽ tự động dính chặt vào nhau và ngưng hoàn toàn chuyển động.",
            "C. Vận tốc của từng hạt sẽ tự động tăng lên vô hạn dù không tăng thêm nhiệt độ.",
            "D. Nồi nước sẽ tự động giảm nhiệt độ về 0 độ tuyệt đối."
        ],
        correct: 0,
        explanation: "Khi tăng mật độ phân tử n = N/V, khoảng cách trung bình giữa các phân tử bị thu hẹp. Quãng đường tự do trung bình λ giảm xuống, làm cho thời gian giữa hai lần va chạm liên tiếp ngắn lại và tần số va chạm f = v/λ tăng lên đáng kể."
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
        document.getElementById('studentConnBadge').className = "flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-[11px] font-semibold bg-emerald-950/60 text-emerald-400 border border-emerald-500/30";

        ws.send(JSON.stringify({
            type: "student_join",
            lesson: LESSON_ID,
            name: studentState.name
        }));
        showToast("👋 Đã kết nối với Thầy/Cô (Bài Cooking)!");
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
                    showToast("🎉 Nộp bài thành công! Thầy/Cô đã nhận được câu trả lời.");
                } else {
                    alert(data.message || "Không thể nộp bài lúc này.");
                }
            } else if (data.type === "quiz_unlocked_change") {
                studentState.quizUnlocked = data.quiz_unlocked;
                updateSubmissionStatusUI();
                renderQuizCards();
                if (data.quiz_unlocked) showToast("🔓 Thầy/Cô đã mở khóa đáp án & giải thích!");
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
                updateSubmissionStatusUI();
                renderQuizCards();
                showToast("🔄 Thầy/Cô đã làm mới phiên học Cooking.");
            }
        } catch (e) {
            console.error("Lỗi WS:", e);
        }
    };

    ws.onclose = () => {
        document.getElementById('studentConnText').innerText = "Mất kết nối";
        document.getElementById('studentConnBadge').className = "flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-[11px] font-semibold bg-rose-950/60 text-rose-400 border border-rose-500/30";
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

        q.options.forEach((optText, optIdx) => {
            const isSelected = studentState.answers[q.id] === optIdx;
            let extraClass = '';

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
                    <span class="bg-orange-500/20 text-orange-300 border border-orange-400/30 px-2.5 py-0.5 rounded-full text-xs font-semibold">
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
                    <input type="text" class="w-full bg-slate-900/70 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white placeholder-slate-500 outline-none focus:border-orange-500 transition-colors"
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
        submitBtn.className = "w-full sm:w-auto bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-500 hover:to-amber-500 text-white font-bold py-3 px-8 rounded-xl text-xs md:text-sm shadow-lg shadow-orange-600/30 transition-all";
    }

    if (studentState.quizUnlocked) {
        resultBanner.classList.remove('hidden');
        notice.classList.add('hidden');
        const score = studentState.score !== null ? studentState.score : 0;
        document.getElementById('quizScoreTitle').innerText = `Điểm số của em: ${score} / 5 câu chính xác!`;
        if (score === 5) {
            document.getElementById('quizScoreEmoji').innerText = "🌟";
            document.getElementById('quizScoreDesc').innerText = "Xuất sắc! Em đã dự đoán chính xác tất cả quy luật nhiệt học và chuyển động phân tử!";
        } else if (score >= 3) {
            document.getElementById('quizScoreEmoji').innerText = "🎉";
            document.getElementById('quizScoreDesc').innerText = "Rất tốt! Hãy xem lại các ô giải thích chi tiết để nắm vững cơ chế lan tỏa nhiệt.";
        } else {
            document.getElementById('quizScoreEmoji').innerText = "💡";
            document.getElementById('quizScoreDesc').innerText = "Hãy xem kỹ lời giải thích khoa học ở câu sai để đối chứng với mô phỏng nhé!";
        }
    } else {
        resultBanner.classList.add('hidden');
    }
}

function switchStudentTab(tab) {
    studentState.currentTab = tab;
    document.getElementById('sectionQuiz').style.display = tab === 'quiz' ? 'flex' : 'none';
    document.getElementById('sectionSim').style.display = tab === 'sim' ? 'flex' : 'none';

    document.getElementById('navBtnQuiz').className = `tab-btn flex-1 py-2.5 rounded-xl font-semibold text-xs md:text-sm flex items-center justify-center gap-2 ${tab === 'quiz' ? 'active' : ''}`;
    document.getElementById('navBtnSim').className = `tab-btn flex-1 py-2.5 rounded-xl font-semibold text-xs md:text-sm flex items-center justify-center gap-2 ${tab === 'sim' ? 'active' : ''}`;
}

function setSimMode(mode) {
    studentState.simMode = mode;
    const syncBtn = document.getElementById('modeSyncBtn');
    const freeBtn = document.getElementById('modeFreeBtn');
    const syncCard = document.getElementById('syncStatusCard');
    const freeCard = document.getElementById('freeControlsCard');

    if (mode === 'sync') {
        syncBtn.className = "px-3 py-1.5 rounded-lg text-xs font-semibold bg-orange-600 text-white transition-all flex items-center gap-1";
        freeBtn.className = "px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-400 hover:text-white transition-all flex items-center gap-1";
        syncCard.classList.remove('hidden');
        freeCard.classList.add('hidden');
    } else {
        freeBtn.className = "px-3 py-1.5 rounded-lg text-xs font-semibold bg-orange-600 text-white transition-all flex items-center gap-1";
        syncBtn.className = "px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-400 hover:text-white transition-all flex items-center gap-1";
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
        btn.innerText = "Tắt Bếp Lửa";
        btn.className = "bg-rose-600 hover:bg-rose-500 text-white font-bold py-2 px-4 rounded-xl text-xs transition-colors";
        fire.classList.add('active');
        status.innerText = "🔥 Bếp đang bật • Nước nóng dần từ đáy";
        showToast("🔥 Em đã bật bếp lửa!");
    } else {
        btn.innerText = "🔥 Bật Bếp Lửa";
        btn.className = "bg-orange-600 hover:bg-orange-500 text-white font-bold py-2 px-4 rounded-xl text-xs transition-colors";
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
        showToast("🔬 Đã chuyển sang góc nhìn phân tử 3D!");
    } else {
        macroView.classList.remove('hidden');
        microView.classList.add('hidden');
        showToast("🍲 Đã chuyển sang góc nhìn nồi nước vĩ mô.");
    }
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

window.addEventListener('load', () => {
    checkSavedStudent();
    renderQuizCards();
});
