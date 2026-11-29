// --- Biến toàn cục trạng thái ứng dụng ---
let stoveIsOn = false;
let inMicroView = false;
let currentMainTab = 'sim'; // 'sim' hoặc 'quiz'
let previousSimMode = 'macro'; // 'macro' hoặc 'micro'

// Các tham số mô phỏng vật lý
let params = {
    temperature: 0.1,
    particleSize: 0.5,
    particleMass: 0.2,
    extraCount: 0,
    showTrails: false
};

// --- Hệ thống lan tỏa nhiệt độ phân lớp (Thermodynamic Layer Diffusion & Convection) ---
const NUM_LAYERS = 10;
let layerTemps = new Float32Array(NUM_LAYERS).fill(0.1);
let bottomPlateTemp = 0.1; // Nhiệt độ mâm nhiệt đáy nồi
let bottomPlateMesh = null;
let heatGlowLight = null;
const clock = new THREE.Clock();

// Biến Three.js
let scene, camera, renderer, animationFrameId = null, controls = null;
let particles = [];
let potRadius = 15;
let potHeight = 25; // Chiều cao thành nồi 3D
let trackedLines = []; // Mảng lưu các đường đi của 10 hạt đầu

// Màu sắc cho 10 hạt đầu tiên
const trackedColors = [
    0xff4500, 0x00ffff, 0xff00ff, 0xffff00, 0x00ff00,
    0xff1493, 0x1e90ff, 0xffd700, 0xadff2f, 0xff69b4
];

// ==============================================================
// 1. DỮ LIỆU & LOGIC PHIẾU CÂU HỎI DỰ ĐOÁN (5 CÂU HỎI)
// ==============================================================
const quizQuestions = [
    {
        id: 1,
        topic: "Nhiệt độ & Vận tốc phân tử",
        question: "Khi bật bếp đun nóng nồi nước, năng lượng nhiệt được cung cấp cho hệ thống. Theo Thuyết động học phân tử, chuyển động của các phân tử nước sẽ thay đổi như thế nào?",
        options: [
            "Vận tốc chuyển động nhiệt hỗn loạn tăng lên, các cú va chạm giữa các phân tử diễn ra nhanh và dữ dội hơn.",
            "Các phân tử chỉ nở to ra về kích thước, tốc độ di chuyển vẫn giữ nguyên không đổi.",
            "Các phân tử bắt đầu chuyển động theo hàng lối thẳng tắp có trật tự từ đáy lên mặt nước.",
            "Các phân tử giảm dần tốc độ và đứng yên khi nhiệt độ đạt mức cao nhất."
        ],
        correct: 0,
        explanation: "Theo Thuyết động học phân tử, nhiệt độ là thước đo động năng chuyển động nhiệt trung bình của các phân tử (Ed = 3/2 * kB * T). Khi nhiệt độ tăng, các phân tử hấp thụ nhiệt năng chuyển hóa thành động năng, khiến chúng chuyển động hỗn loạn nhanh hơn và va đập dữ dội hơn."
    },
    {
        id: 2,
        topic: "Quá trình lan tỏa nhiệt (Dẫn nhiệt & Đối lưu)",
        question: "Nguồn lửa đặt ở đáy nồi. Khi vừa bật bếp lên, hiện tượng tăng nhiệt độ và tăng tốc của các phân tử trong lòng chất lỏng sẽ diễn ra theo quy luật nào?",
        options: [
            "Tất cả các phân tử từ đáy lên đến mặt thoáng lập tức tăng tốc đạt vận tốc tối đa cùng một lúc.",
            "Nhiệt truyền từ đáy lên: Các hạt ở sát đáy nồi nóng lên và tăng tốc trước, sau đó truyền động năng dần dần lên các tầng nước phía trên thông qua va chạm và đối lưu.",
            "Các hạt ở bề mặt trên cùng nóng lên trước rồi mới truyền nhiệt ngược xuống đáy nồi.",
            "Chỉ có 10 hạt màu được đánh dấu là tăng tốc, các hạt còn lại không bị ảnh hưởng bởi nhiệt độ."
        ],
        correct: 1,
        explanation: "Nhiệt lượng truyền từ mâm nhiệt đáy nồi vào chất lỏng trước tiên. Các phân tử ở đáy hấp thụ nhiệt nóng lên, chuyển động nhanh hơn, dãn nở (giảm khối lượng riêng) và nổi lên trên (đối lưu nhiệt), đồng thời va chạm truyền động năng cho các phân tử lân cận (dẫn nhiệt). Do đó nhiệt độ và vận tốc hạt lan tỏa dần từ đáy lên đỉnh nồi."
    },
    {
        id: 3,
        topic: "Khối lượng & Quán tính chuyển động nhiệt",
        question: "Ở cùng một nhiệt độ, nếu bạn tăng thanh trượt 'Khối lượng phân tử' lên mức cao hơn (hạt nặng hơn), quỹ đạo và vận tốc của hạt nặng sẽ có đặc điểm gì so với hạt nhẹ?",
        options: [
            "Hạt nặng có quán tính lớn hơn nên vận tốc trung bình nhỏ hơn (v ∝ 1/√m), chuyển động đầm hơn và ít bị đổi hướng đột ngột khi bị hạt khác va chạm.",
            "Hạt nặng hơn sẽ chuyển động nhanh gấp đôi các hạt nhẹ vì tích tụ nhiều khối lượng hơn.",
            "Hạt nặng lập tức rơi xuống đáy và nằm bất động hoàn toàn, không tham gia va chạm nhiệt.",
            "Khối lượng không có bất kỳ ảnh hưởng nào đến tốc độ hay quỹ đạo chuyển động nhiệt của hạt."
        ],
        correct: 0,
        explanation: "Theo định lý cân bằng đều động năng (1/2 * m * v² = 3/2 * kB * T), ở cùng nhiệt độ, hạt có khối lượng m càng lớn thì vận tốc trung bình càng nhỏ. Đồng thời theo định luật II Newton (a = F/m), hạt có quán tính lớn khó bị gia tốc và đổi hướng đột ngột khi va chạm với các hạt nhẹ."
    },
    {
        id: 4,
        topic: "Bản chất Chuyển động Brown (10 hạt theo dõi)",
        question: "Khi bấm 'Bật Đường Đi (10 hạt)' để hiển thị vết quỹ đạo chuyển động theo thời gian, hình dạng của đường đi sẽ có đặc điểm gì?",
        options: [
            "Là đường gấp khúc dích dắc ngẫu nhiên (Random Walk), liên tục đổi hướng sau mỗi cú va chạm đàn hồi.",
            "Là những vòng tròn đồng tâm quay đều đặn quanh trục giữa của nồi.",
            "Là những đường thẳng tắp nối từ thành nồi bên này sang thành nồi bên kia không đổi hướng.",
            "Là đường xoắn ốc đều đặn thu nhỏ dần về tâm bình."
        ],
        correct: 0,
        explanation: "Năm 1827, Robert Brown phát hiện ra chuyển động hỗn loạn không ngừng của các hạt trong chất lỏng. Quỹ đạo của chuyển động Brown là đường đi ngẫu nhiên (Random Walk) gồm vô số các đoạn bay tự do thẳng bị bẻ gãy phương hướng liên tục bởi các cú va chạm ngẫu nhiên với các phân tử xung quanh."
    },
    {
        id: 5,
        topic: "Mật độ hạt & Tần số va chạm",
        question: "Khi kéo thanh trượt 'Thêm hạt phụ' từ 0 lên 100+ hạt (tăng mật độ phân tử trong cùng một thể tích), hiện tượng gì sẽ xảy ra rõ rệt nhất?",
        options: [
            "Tần số va chạm giữa các hạt tăng vọt, quãng đường tự do trung bình giữa 2 lần va chạm liên tiếp ngắn lại.",
            "Các hạt sẽ tự động dính chặt vào nhau và ngưng hoàn toàn chuyển động.",
            "Vận tốc của từng hạt sẽ tự động tăng lên vô hạn dù không tăng thêm nhiệt độ.",
            "Nồi nước sẽ tự động giảm nhiệt độ về 0 độ tuyệt đối."
        ],
        correct: 0,
        explanation: "Khi tăng mật độ phân tử n = N/V, khoảng cách trung bình giữa các phân tử bị thu hẹp. Quãng đường tự do trung bình λ giảm xuống, làm cho thời gian giữa hai lần va chạm liên tiếp ngắn lại và tần số va chạm f = v/λ tăng lên đáng kể."
    }
];

let userAnswers = {};
let userNotes = {};
let quizSubmitted = false;

function renderQuizCards() {
    const container = document.getElementById('quiz-cards-container');
    if (!container) return;

    let html = '';
    quizQuestions.forEach((q, qIdx) => {
        const optLetters = ['A', 'B', 'C', 'D'];
        let optionsHtml = '';

        q.options.forEach((optText, optIdx) => {
            let isSelected = userAnswers[q.id] === optIdx;
            let extraClass = '';
            if (quizSubmitted) {
                if (optIdx === q.correct) extraClass = 'correct';
                else if (isSelected && optIdx !== q.correct) extraClass = 'incorrect';
            } else if (isSelected) {
                extraClass = 'selected';
            }

            optionsHtml += `
                <div class="quiz-option-item ${extraClass}" onclick="selectQuizOption(${q.id}, ${optIdx})">
                    <div class="opt-indicator">${optLetters[optIdx]}</div>
                    <div>${optText}</div>
                </div>
            `;
        });

        let explanationStyle = quizSubmitted ? 'display: block;' : 'display: none;';
        let savedNote = userNotes[q.id] || '';

        let statusBadgeHtml = '';
        if (quizSubmitted) {
            if (userAnswers[q.id] === q.correct) {
                statusBadgeHtml = `<span style="color: #4ade80; font-size: 0.8rem; font-weight: 600;">✔ Dự đoán đúng (+1)</span>`;
            } else if (userAnswers[q.id] !== undefined) {
                statusBadgeHtml = `<span style="color: #f87171; font-size: 0.8rem; font-weight: 600;">✘ Dự đoán chưa đúng</span>`;
            } else {
                statusBadgeHtml = `<span style="color: #94a3b8; font-size: 0.8rem; font-weight: 500;">⚪ Chưa trả lời</span>`;
            }
        }

        html += `
            <div class="quiz-card" id="quiz-card-${q.id}">
                <div class="quiz-card-top">
                    <span class="quiz-card-badge">Câu ${q.id} • ${q.topic}</span>
                    <span id="quiz-status-${q.id}">${statusBadgeHtml}</span>
                </div>
                <div class="quiz-question-text">${q.question}</div>
                <div class="quiz-options-group">
                    ${optionsHtml}
                </div>
                <div class="quiz-note-box">
                    <input type="text" class="quiz-note-input" 
                        placeholder="✏️ Viết ghi chú ngắn / giải thích lý do dự đoán của em (tùy chọn)..." 
                        value="${savedNote}" 
                        oninput="updateQuizNote(${q.id}, this.value)">
                </div>
                <div class="quiz-explanation-box" id="quiz-exp-${q.id}" style="${explanationStyle}">
                    <b>💡 Giải thích khoa học & Điều cần quan sát:</b><br>
                    ${q.explanation}
                </div>
            </div>
        `;
    });

    container.innerHTML = html;
    updateQuizProgress();
}

function selectQuizOption(qId, optIdx) {
    if (quizSubmitted) return; // Đã nộp bài thì không sửa
    userAnswers[qId] = optIdx;
    renderQuizCards();
}

function updateQuizNote(qId, note) {
    userNotes[qId] = note;
}

function updateQuizProgress() {
    let answeredCount = Object.keys(userAnswers).length;
    const progressTxt = document.getElementById('quiz-answered-count');
    const progressBar = document.getElementById('quiz-progress-bar');
    const badgeCounter = document.getElementById('quiz-badge-counter');

    if (progressTxt) progressTxt.innerText = answeredCount;
    if (progressBar) progressBar.style.width = (answeredCount / 5 * 100) + '%';
    if (badgeCounter) badgeCounter.innerText = `${answeredCount}/5`;
}

function submitQuiz() {
    let answeredCount = Object.keys(userAnswers).length;
    if (answeredCount === 0) {
        showSimToast('⚠️ Em chưa chọn câu trả lời nào! Hãy chọn ít nhất 1 câu dự đoán trước khi nộp.');
        return;
    }

    quizSubmitted = true;

    // Tính điểm
    let correctCount = 0;
    quizQuestions.forEach(q => {
        if (userAnswers[q.id] === q.correct) correctCount++;
    });

    renderQuizCards();

    // Hiển thị banner kết quả
    const scoreBanner = document.getElementById('quiz-score-banner');
    const scoreTitle = document.getElementById('quiz-score-title');
    const scoreDesc = document.getElementById('quiz-score-desc');
    const scoreIcon = document.getElementById('quiz-score-icon');

    if (scoreBanner) {
        scoreBanner.style.display = 'flex';
        if (correctCount >= 4) {
            scoreIcon.innerText = '🌟';
            scoreTitle.innerText = `Xuất sắc! Em đã dự đoán đúng ${correctCount}/5 câu!`;
            scoreDesc.innerText = 'Dự đoán của em rất chính xác theo Thuyết động học phân tử. Hãy bấm "Bắt Đầu Mô Phỏng" để quan sát sự chuyển động thực tế!';
        } else if (correctCount >= 2) {
            scoreIcon.innerText = '👍';
            scoreTitle.innerText = `Tốt lắm! Em đã dự đoán đúng ${correctCount}/5 câu.`;
            scoreDesc.innerText = 'Hãy đọc kỹ phần giải thích khoa học màu xanh ở các câu hỏi, sau đó vào mô phỏng 3D để kiểm chứng lại nhé!';
        } else {
            scoreIcon.innerText = '💡';
            scoreTitle.innerText = `Đã ghi nhận dự đoán (${correctCount}/5 câu đúng).`;
            scoreDesc.innerText = 'Đừng lo lắng! Mô phỏng 3D sẽ giúp em nhìn thấy trực quan chuyển động và lan tỏa nhiệt để hiểu bài học sâu sắc hơn.';
        }

        const quizView = document.getElementById('quiz-view');
        if (quizView) {
            quizView.scrollTo({ top: 0, behavior: 'smooth' });
        }
    }

    const submitBtn = document.getElementById('btn-submit-quiz');
    if (submitBtn) {
        submitBtn.innerHTML = '✅ Đã Nộp Dự Đoán (Bấm để cập nhật)';
    }
}

function resetQuiz() {
    userAnswers = {};
    userNotes = {};
    quizSubmitted = false;

    const scoreBanner = document.getElementById('quiz-score-banner');
    if (scoreBanner) {
        scoreBanner.style.display = 'none';
    }

    const submitBtn = document.getElementById('btn-submit-quiz');
    if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.innerHTML = '✅ Nộp Dự Đoán & Nhận Nhận Xét';
    }

    renderQuizCards();
    updateQuizProgress();

    const quizView = document.getElementById('quiz-view');
    if (quizView) {
        quizView.scrollTo({ top: 0, behavior: 'smooth' });
    }

    showSimToast('🔄 Đã làm lại bài dự đoán! Mời em chọn lại các phương án.');
}

function startSimFromQuiz() {
    switchMainTab('sim');
    // Mở thẳng màn hình micro 3D để quan sát
    if (!inMicroView) {
        enterMicroView();
    }
}

// ==============================================================
// 2. CHUYỂN ĐỔI TAB CHÍNH (MÔ PHỎNG / BÀI DỰ ĐOÁN)
// ==============================================================
function switchMainTab(tab) {
    if (tab === currentMainTab) return;
    currentMainTab = tab;

    const btnSim = document.getElementById('tab-nav-sim');
    const btnQuiz = document.getElementById('tab-nav-quiz');
    const quizView = document.getElementById('quiz-view');
    const macroView = document.getElementById('macro-view');
    const microView = document.getElementById('micro-view');
    const controlsPanel = document.getElementById('controls-panel');
    const backBtn = document.getElementById('back-btn');
    const statusText = document.getElementById('status-text');

    if (tab === 'quiz') {
        if (btnSim) btnSim.classList.remove('active');
        if (btnQuiz) btnQuiz.classList.add('active');

        previousSimMode = inMicroView ? 'micro' : 'macro';

        if (macroView) macroView.style.display = 'none';
        if (microView) microView.style.display = 'none';
        if (controlsPanel) controlsPanel.style.display = 'none';
        if (backBtn) backBtn.style.display = 'none';

        if (quizView) quizView.style.display = 'block';
        if (statusText) statusText.innerText = 'Trạng thái: Phiếu dự đoán hiện tượng (5 câu hỏi trước khi quan sát mô phỏng)';
    } else {
        if (btnQuiz) btnQuiz.classList.remove('active');
        if (btnSim) btnSim.classList.add('active');

        if (quizView) quizView.style.display = 'none';

        if (previousSimMode === 'micro') {
            inMicroView = true;
            setTopHeaderCollapsed(true);
            if (microView) microView.style.display = 'block';
            if (controlsPanel) {
                controlsPanel.style.display = 'block';
                setControlsPanelCollapsed(false);
            }
            if (backBtn) backBtn.style.display = 'block';
            if (statusText) statusText.innerText = 'Trạng thái: Mô phỏng Vi mô 3D (Bình chứa & Va chạm)';
            if (!animationFrameId && renderer) {
                animate();
            }
        } else {
            inMicroView = false;
            if (macroView) {
                macroView.style.display = 'flex';
                macroView.style.opacity = '1';
            }
            if (statusText) statusText.innerText = 'Trạng thái: Đang ở chế độ vĩ mô (Nồi nước)';
        }
    }
}

// ==============================================================
// 3. MÔ PHỎNG LAN TỎA NHIỆT ĐỘ TỪ ĐÁY (THERMAL DIFFUSION)
// ==============================================================
function getFluidTempAtY(y) {
    let halfH = potHeight / 2;
    let normalized = Math.max(0, Math.min(0.999, (y + halfH) / potHeight));
    let u = normalized * NUM_LAYERS;
    let k = Math.floor(u);
    let frac = u - k;
    let nextK = Math.min(NUM_LAYERS - 1, k + 1);
    return layerTemps[k] * (1 - frac) + layerTemps[nextK] * frac;
}

function updateThermalDiffusion(dt) {
    // 1. Mâm nhiệt đáy nồi nhận nhiệt từ ngọn lửa bếp (5.0 khi bật, 0.1 khi tắt)
    let targetPlateTemp = stoveIsOn ? 5.0 : 0.1;
    let heatRate = stoveIsOn ? 0.9 : 0.45;
    bottomPlateTemp += (targetPlateTemp - bottomPlateTemp) * (1 - Math.exp(-heatRate * dt));

    // 2. Lớp nước sát đáy (Layer 0) tiếp xúc trực tiếp mâm nhiệt
    layerTemps[0] += (bottomPlateTemp - layerTemps[0]) * 1.8 * dt;

    // 3. Quá trình truyền nhiệt (Dẫn nhiệt & Đối lưu nhiệt dâng lên)
    let newTemps = new Float32Array(layerTemps);
    for (let k = 0; k < NUM_LAYERS - 1; k++) {
        let diff = layerTemps[k] - layerTemps[k + 1];
        let conduction = diff * 0.5 * dt; // Dẫn nhiệt cơ bản giữa các phân tử
        let convection = Math.max(0, diff) * 1.1 * dt; // Đối lưu nhiệt chất lỏng nóng nổi lên
        let flux = conduction + convection;
        newTemps[k] -= flux;
        newTemps[k + 1] += flux;
    }

    // 4. Lớp mặt thoáng trên cùng (Layer 9) tản nhiệt nhẹ ra không khí
    newTemps[NUM_LAYERS - 1] += (0.1 - newTemps[NUM_LAYERS - 1]) * 0.25 * dt;

    // Tản nhiệt tự nhiên cho các lớp
    for (let k = 0; k < NUM_LAYERS; k++) {
        newTemps[k] += (0.1 - newTemps[k]) * 0.03 * dt;
        layerTemps[k] = Math.max(0.1, Math.min(5.0, newTemps[k]));
    }

    // 5. Nhiệt độ trung bình toàn bộ nồi
    let sum = 0;
    for (let k = 0; k < NUM_LAYERS; k++) sum += layerTemps[k];
    params.temperature = sum / NUM_LAYERS;

    // Cập nhật UI tham số
    let tempVal = document.getElementById('val-temp');
    if (tempVal) tempVal.innerText = params.temperature.toFixed(1);
    let tempSlider = document.getElementById('param-temp');
    if (tempSlider) {
        tempSlider.value = params.temperature.toFixed(1);
        tempSlider.title = params.temperature.toFixed(1);
    }
    let bottomTempVal = document.getElementById('val-temp-bottom');
    if (bottomTempVal) bottomTempVal.innerText = layerTemps[0].toFixed(1);
    let topTempVal = document.getElementById('val-temp-top');
    if (topTempVal) topTempVal.innerText = layerTemps[NUM_LAYERS - 1].toFixed(1);

    let fill = document.getElementById('thermal-bar-fill');
    if (fill) {
        let pct = Math.min(100, Math.max(2, (params.temperature / 5.0) * 100));
        fill.style.width = pct + '%';
    }

    // 6. Hiệu ứng thị giác mâm nhiệt đáy nồi 3D
    if (bottomPlateMesh && bottomPlateMesh.material) {
        let heatRatio = Math.max(0, (bottomPlateTemp - 0.1) / 4.9);
        bottomPlateMesh.material.emissive.setRGB(heatRatio * 0.95, heatRatio * 0.35, heatRatio * 0.05);
        bottomPlateMesh.material.emissiveIntensity = heatRatio * 1.8;
        if (bottomPlateMesh.ring) {
            bottomPlateMesh.ring.material.opacity = heatRatio * 0.85;
        }
    }
    if (heatGlowLight) {
        let heatRatio = Math.max(0, (bottomPlateTemp - 0.1) / 4.9);
        heatGlowLight.intensity = heatRatio * 3.0;
    }
}

// Chỉnh nhiệt độ thủ công bằng thanh trượt
window.setGlobalTemperatureManual = function(val) {
    params.temperature = val;
    bottomPlateTemp = val;
    for (let k = 0; k < NUM_LAYERS; k++) {
        layerTemps[k] = val;
    }
    particles.forEach(p => p.temp = val);
    let tempVal = document.getElementById('val-temp');
    if (tempVal) tempVal.innerText = val.toFixed(1);
    let bottomTempVal = document.getElementById('val-temp-bottom');
    if (bottomTempVal) bottomTempVal.innerText = val.toFixed(1);
    let topTempVal = document.getElementById('val-temp-top');
    if (topTempVal) topTempVal.innerText = val.toFixed(1);
};

function syncStoveUI() {
    const fire = document.getElementById('macro-fire');
    const macroBtn = document.getElementById('toggle-stove-btn');
    const microBtn = document.getElementById('stove-micro-btn');

    if (stoveIsOn) {
        if (fire) fire.classList.add('active');
        if (macroBtn) { macroBtn.innerText = 'Tắt bếp lửa'; macroBtn.style.background = '#ef4444'; }
        if (microBtn) { microBtn.innerText = 'Tắt Bếp Lửa'; microBtn.style.background = '#ef4444'; }
    } else {
        if (fire) fire.classList.remove('active');
        if (macroBtn) { macroBtn.innerText = 'Bật bếp lửa'; macroBtn.style.background = '#0ea5e9'; }
        if (microBtn) { microBtn.innerText = 'Bật Bếp Lửa'; microBtn.style.background = '#0ea5e9'; }
    }
}

// --- Điều khiển Bếp ---
function toggleStove(event) {
    if (event) event.stopPropagation();
    stoveIsOn = !stoveIsOn;
    syncStoveUI();
}

function toggleStoveMicro() {
    stoveIsOn = !stoveIsOn;
    syncStoveUI();
}

// ==============================================================
// CƠ CHẾ TỰ ĐỘNG TRƯỢT BẢNG THAM SỐ 3D KHI CHUỘT RA XA / LẠI GẦN
// ==============================================================
let isMouseOverPanelOrNear = false;
let isDraggingSlider = false;
let isPanelPinned = false;
let panelAutoHideTimer = null;
let panelIntroTimer = null;
let toastTimer = null;

function showSimToast(msg) {
    let toast = document.getElementById('sim-toast');
    if (!toast) {
        toast = document.createElement('div');
        toast.id = 'sim-toast';
        toast.className = 'app-toast';
        document.body.appendChild(toast);
    }
    toast.innerHTML = msg;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
        toast.classList.remove('show');
    }, 2800);
}

function setControlsPanelCollapsed(collapsed) {
    const panel = document.getElementById('controls-panel');
    if (!panel) return;
    if (isPanelPinned && collapsed) return; // Nếu đã ghim thì không tự thu gọn

    if (collapsed) {
        panel.classList.add('collapsed');
        const arrow = document.getElementById('peek-tab-arrow');
        if (arrow) arrow.innerText = '◀';
    } else {
        panel.classList.remove('collapsed');
        const arrow = document.getElementById('peek-tab-arrow');
        if (arrow) arrow.innerText = '▶';
    }
}

function toggleControlsPanel() {
    const panel = document.getElementById('controls-panel');
    if (!panel) return;
    const isCollapsed = panel.classList.contains('collapsed');
    setControlsPanelCollapsed(!isCollapsed);
}

function collapseControlsPanelManually() {
    setControlsPanelCollapsed(true);
}

function togglePinControlsPanel() {
    isPanelPinned = !isPanelPinned;
    const btn = document.getElementById('btn-pin-panel');
    const panel = document.getElementById('controls-panel');
    const hint = document.getElementById('panel-hint-bar');

    if (isPanelPinned) {
        if (btn) btn.classList.add('active');
        if (panel) panel.classList.add('pinned');
        setControlsPanelCollapsed(false);
        if (hint) hint.innerHTML = '<span class="hint-dot" style="background:#38bdf8;box-shadow:0 0 6px #38bdf8;"></span> 📌 Đã ghim bảng cố định (không tự ẩn)';
        showSimToast('📌 Đã ghim bảng tham số cố định.');
    } else {
        if (btn) btn.classList.remove('active');
        if (panel) panel.classList.remove('pinned');
        if (hint) hint.innerHTML = '<span class="hint-dot"></span> Bảng tự trượt ẩn khi chuột ra xa';
        showSimToast('🔄 Đã bật chế độ tự động trượt ẩn khi chuột ra xa.');
    }
}

function setupControlsPanelAutoSlide() {
    const panel = document.getElementById('controls-panel');
    if (!panel) return;

    window.addEventListener('mousemove', (e) => {
        if (!inMicroView) return;
        if (isPanelPinned || isDraggingSlider) return;

        const mouseX = e.clientX;
        const mouseY = e.clientY;
        const winW = window.innerWidth;
        const rect = panel.getBoundingClientRect();
        const isCollapsed = panel.classList.contains('collapsed');

        if (isCollapsed) {
            // Khi bảng đang thu gọn sang phải:
            // Chuột lại gần vùng bên phải (cách mép phải <= 180px): Trượt ra
            if (winW - mouseX <= 180) {
                isMouseOverPanelOrNear = true;
                clearTimeout(panelAutoHideTimer);
                setControlsPanelCollapsed(false);
            }
        } else {
            // Khi bảng đang mở:
            // Nếu chuột nằm trong bảng: Giữ nguyên
            const isInside = (mouseX >= rect.left - 10 && mouseX <= winW && mouseY >= rect.top - 10 && mouseY <= rect.bottom + 10);
            if (isInside) {
                isMouseOverPanelOrNear = true;
                clearTimeout(panelAutoHideTimer);
                panelAutoHideTimer = null;
                return;
            }

            // Tính khoảng cách từ chuột tới bảng
            const dx = Math.max(rect.left - mouseX, 0);
            const dy = Math.max(rect.top - mouseY, 0, mouseY - rect.bottom);
            const dist = Math.sqrt(dx * dx + dy * dy);

            // Khi chuột đi ra xa bảng (> 90px): Tự động trượt sang phải khuất đi
            if (dist > 90) {
                isMouseOverPanelOrNear = false;
                if (!panelAutoHideTimer) {
                    panelAutoHideTimer = setTimeout(() => {
                        if (inMicroView && !isPanelPinned && !isDraggingSlider && !isMouseOverPanelOrNear) {
                            setControlsPanelCollapsed(true);
                        }
                        panelAutoHideTimer = null;
                    }, 400); // Khoảng hoãn 400ms mượt mà
                }
            } else {
                // Chuột vẫn ở gần bảng
                isMouseOverPanelOrNear = true;
                if (panelAutoHideTimer) {
                    clearTimeout(panelAutoHideTimer);
                    panelAutoHideTimer = null;
                }
            }
        }
    });

    // Khi rê chuột vào bảng
    panel.addEventListener('mouseenter', () => {
        if (!inMicroView) return;
        isMouseOverPanelOrNear = true;
        clearTimeout(panelAutoHideTimer);
        panelAutoHideTimer = null;
        setControlsPanelCollapsed(false);
    });

    // Khi chuột rời khỏi bảng
    panel.addEventListener('mouseleave', (e) => {
        if (!inMicroView || isPanelPinned || isDraggingSlider) return;
        const distToRight = window.innerWidth - e.clientX;
        if (distToRight > 160) {
            isMouseOverPanelOrNear = false;
            clearTimeout(panelAutoHideTimer);
            panelAutoHideTimer = setTimeout(() => {
                if (inMicroView && !isPanelPinned && !isDraggingSlider && !isMouseOverPanelOrNear) {
                    setControlsPanelCollapsed(true);
                }
                panelAutoHideTimer = null;
            }, 400);
        }
    });

    // Chuột rời khỏi cửa sổ duyệt web
    document.addEventListener('mouseleave', () => {
        if (!inMicroView || isPanelPinned || isDraggingSlider) return;
        isMouseOverPanelOrNear = false;
        clearTimeout(panelAutoHideTimer);
        panelAutoHideTimer = setTimeout(() => {
            if (inMicroView && !isPanelPinned && !isDraggingSlider) {
                setControlsPanelCollapsed(true);
            }
        }, 500);
    });

    // Giữ bảng mở khi người dùng đang kéo thanh trượt (slider)
    const sliders = panel.querySelectorAll('input[type="range"]');
    sliders.forEach(s => {
        s.addEventListener('pointerdown', () => { isDraggingSlider = true; });
        s.addEventListener('mousedown', () => { isDraggingSlider = true; });
        s.addEventListener('touchstart', () => { isDraggingSlider = true; }, { passive: true });
    });
    window.addEventListener('pointerup', () => { isDraggingSlider = false; });
    window.addEventListener('mouseup', () => { isDraggingSlider = false; });
    window.addEventListener('touchend', () => { isDraggingSlider = false; });
}

// --- Chuyển đổi qua lại giữa Macro và Micro ---
function enterMicroView() {
    inMicroView = true;
    previousSimMode = 'micro';
    setTopHeaderCollapsed(true);

    if (!stoveIsOn) {
        bottomPlateTemp = 0.1;
        layerTemps.fill(0.1);
        params.temperature = 0.1;
    }
    syncStoveUI();

    document.getElementById('macro-view').style.opacity = '0';
    setTimeout(() => {
        document.getElementById('macro-view').style.display = 'none';
        document.getElementById('micro-view').style.display = 'block';

        const panel = document.getElementById('controls-panel');
        if (panel) {
            panel.style.display = 'block';
            // Hiển thị mở ra ban đầu
            setControlsPanelCollapsed(false);

            // Thông báo hướng dẫn tự trượt
            showSimToast('💡 Bảng tham số sẽ tự trượt ẩn sang phải khi bạn rê chuột ra xa');

            // Sau 2.5s, nếu chuột không ở gần bảng thì tự động trượt sang phải
            clearTimeout(panelIntroTimer);
            panelIntroTimer = setTimeout(() => {
                if (inMicroView && !isPanelPinned && !isDraggingSlider && !isMouseOverPanelOrNear) {
                    setControlsPanelCollapsed(true);
                }
            }, 2500);
        }

        document.getElementById('back-btn').style.display = 'block';
        document.getElementById('status-text').innerText = 'Trạng thái: Mô phỏng Vi mô 3D (Bình chứa & Va chạm)';

        initThreeJS();
    }, 300);
}

function returnToMacroView() {
    inMicroView = false;
    previousSimMode = 'macro';

    if (animationFrameId) {
        cancelAnimationFrame(animationFrameId);
        animationFrameId = null;
    }

    clearTimeout(panelAutoHideTimer);
    clearTimeout(panelIntroTimer);

    const panel = document.getElementById('controls-panel');
    if (panel) {
        panel.style.display = 'none';
        setControlsPanelCollapsed(false);
    }

    document.getElementById('micro-view').style.display = 'none';
    document.getElementById('back-btn').style.display = 'none';

    const macroView = document.getElementById('macro-view');
    macroView.style.display = 'flex';
    setTimeout(() => { macroView.style.opacity = '1'; }, 50);

    document.getElementById('status-text').innerText = 'Trạng thái: Đang ở chế độ vĩ mô (Nồi nước)';

    const container = document.getElementById('canvas-container');
    container.innerHTML = '';
    scene = null;
    camera = null;
    renderer = null;
    if (controls) {
        controls.dispose();
        controls = null;
    }
    particles = [];
    trackedLines = [];
}

// ==============================================================
// 4. KHỞI TẠO KHÔNG GIAN 3D THREE.JS
// ==============================================================
function initThreeJS() {
    const container = document.getElementById('canvas-container');
    container.innerHTML = '';

    scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x0b0f19, 0.015);

    camera = new THREE.PerspectiveCamera(60, container.clientWidth / container.clientHeight, 0.1, 1000);
    camera.position.set(0, 5, 45);

    renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    container.appendChild(renderer.domElement);

    controls = new THREE.OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;

    // Ánh sáng môi trường
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.65);
    scene.add(ambientLight);

    const pointLight = new THREE.PointLight(0xffffff, 1.2);
    pointLight.position.set(20, 30, 20);
    scene.add(pointLight);

    // Tạo khung thành nồi & mâm nhiệt đáy nồi
    createPotBoundary();

    // Khởi tạo các hạt phân tử
    initParticles();

    // Lắng nghe resize màn hình
    window.addEventListener('resize', onWindowResize);

    // Bắt đầu vòng lặp
    clock.start();
    animate();
}

// Tạo khung thành nồi 3D hình trụ & mâm nhiệt đáy nồi
function createPotBoundary() {
    const potGroup = new THREE.Group();

    // Khung hình trụ giới hạn
    const cylGeo = new THREE.CylinderGeometry(potRadius, potRadius, potHeight, 32);
    const wireMat = new THREE.MeshBasicMaterial({
        color: 0x38bdf8,
        wireframe: true,
        transparent: true,
        opacity: 0.22
    });
    const potMesh = new THREE.Mesh(cylGeo, wireMat);
    potGroup.add(potMesh);

    // Mâm nhiệt đáy nồi (Burner Plate ở đáy y = -potHeight / 2)
    const plateGeo = new THREE.CylinderGeometry(potRadius * 0.98, potRadius * 0.98, 0.8, 32);
    const plateMat = new THREE.MeshStandardMaterial({
        color: 0x1e293b,
        roughness: 0.4,
        metalness: 0.7,
        emissive: 0x000000,
        emissiveIntensity: 0.0
    });
    bottomPlateMesh = new THREE.Mesh(plateGeo, plateMat);
    bottomPlateMesh.position.y = -potHeight / 2 - 0.4;
    potGroup.add(bottomPlateMesh);

    // Vành nhiệt phát sáng đáy
    const ringGeo = new THREE.RingGeometry(potRadius * 0.25, potRadius * 0.88, 32);
    ringGeo.rotateX(-Math.PI / 2);
    const ringMat = new THREE.MeshBasicMaterial({
        color: 0xf97316,
        transparent: true,
        opacity: 0.0,
        side: THREE.DoubleSide
    });
    const ringMesh = new THREE.Mesh(ringGeo, ringMat);
    ringMesh.position.y = -potHeight / 2 + 0.02;
    bottomPlateMesh.ring = ringMesh;
    potGroup.add(ringMesh);

    // Nguồn sáng nhiệt từ đáy
    heatGlowLight = new THREE.PointLight(0xff4500, 0, 40);
    heatGlowLight.position.set(0, -potHeight / 2 + 1.0, 0);
    potGroup.add(heatGlowLight);

    scene.add(potGroup);
}

function toggleTrails() {
    params.showTrails = !params.showTrails;
    trackedLines.forEach(l => {
        if (l.mesh) l.mesh.visible = params.showTrails;
    });
}

// Khởi tạo hạt vật lý
function initParticles() {
    particles = [];
    trackedLines = [];

    const totalParticles = 10 + params.extraCount;

    for (let i = 0; i < totalParticles; i++) {
        let isTracked = i < 10;
        let radius = isTracked ? 0.9 : (0.5 * params.particleSize);
        let mass = isTracked ? 1.0 : params.particleMass;
        let color = isTracked ? trackedColors[i] : 0x38bdf8;

        const geo = new THREE.SphereGeometry(radius, 16, 16);
        const mat = new THREE.MeshStandardMaterial({
            color: color,
            roughness: 0.3,
            metalness: 0.2,
            emissive: isTracked ? color : 0x000000,
            emissiveIntensity: isTracked ? 0.25 : 0.0
        });
        const mesh = new THREE.Mesh(geo, mat);

        let r = Math.random() * (potRadius - 4);
        let theta_pos = Math.random() * Math.PI * 2;
        let pos = new THREE.Vector3(
            r * Math.cos(theta_pos),
            (Math.random() - 0.5) * (potHeight - 4),
            r * Math.sin(theta_pos)
        );
        mesh.position.copy(pos);
        scene.add(mesh);

        let initialTemp = getFluidTempAtY(pos.y);
        let speed = Math.sqrt(initialTemp) * (Math.random() * 0.8 + 0.4);
        let theta = Math.random() * Math.PI * 2;
        let phi = Math.acos((Math.random() * 2) - 1);
        let vel = new THREE.Vector3(
            speed * Math.sin(phi) * Math.cos(theta),
            speed * Math.sin(phi) * Math.sin(theta),
            speed * Math.cos(phi)
        );

        particles.push({
            mesh: mesh,
            pos: pos,
            vel: vel,
            radius: radius,
            mass: mass,
            temp: initialTemp, // Mỗi hạt mang nhiệt độ cục bộ
            isTracked: isTracked,
            history: []
        });

        if (isTracked) {
            const lineGeo = new THREE.BufferGeometry();
            const lineMat = new THREE.LineBasicMaterial({ color: color, linewidth: 2, transparent: true, opacity: 0.7 });
            const lineMesh = new THREE.Line(lineGeo, lineMat);
            lineMesh.visible = params.showTrails;
            scene.add(lineMesh);
            trackedLines.push({ mesh: lineMesh, points: [] });
        }
    }
}

function updateParticlesConfig() {
    particles.forEach(p => {
        if (!p.isTracked) {
            p.radius = 0.5 * params.particleSize;
            p.mass = params.particleMass;
            p.mesh.scale.set(params.particleSize, params.particleSize, params.particleSize);
        }
    });
}

function adjustExtraParticles() {
    let targetTotal = 10 + params.extraCount;

    while (particles.length > targetTotal && particles.length > 10) {
        let p = particles.pop();
        scene.remove(p.mesh);
        if (p.mesh.geometry) p.mesh.geometry.dispose();
        if (p.mesh.material) p.mesh.material.dispose();
    }

    while (particles.length < targetTotal) {
        let radius = 0.5 * params.particleSize;
        let mass = params.particleMass;
        let color = 0x38bdf8;

        const geo = new THREE.SphereGeometry(radius, 16, 16);
        const mat = new THREE.MeshStandardMaterial({
            color: color,
            roughness: 0.3,
            metalness: 0.2,
            transparent: true,
            opacity: 0.0
        });
        const mesh = new THREE.Mesh(geo, mat);

        let r = Math.random() * (potRadius - 4);
        let theta_pos = Math.random() * Math.PI * 2;
        let pos = new THREE.Vector3(
            r * Math.cos(theta_pos),
            (Math.random() - 0.5) * (potHeight - 4),
            r * Math.sin(theta_pos)
        );
        mesh.position.copy(pos);
        scene.add(mesh);

        let initialTemp = getFluidTempAtY(pos.y);
        let speed = Math.sqrt(initialTemp) * (Math.random() * 0.8 + 0.4);
        let theta = Math.random() * Math.PI * 2;
        let phi = Math.acos((Math.random() * 2) - 1);
        let vel = new THREE.Vector3(
            speed * Math.sin(phi) * Math.cos(theta),
            speed * Math.sin(phi) * Math.sin(theta),
            speed * Math.cos(phi)
        );

        particles.push({
            mesh: mesh,
            pos: pos,
            vel: vel,
            radius: radius,
            mass: mass,
            temp: initialTemp,
            isTracked: false,
            history: []
        });
    }

    updateParticlesConfig();
}

function randn_bm() {
    let u = 0, v = 0;
    while (u === 0) u = Math.random();
    while (v === 0) v = Math.random();
    return Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2.0 * Math.PI * v);
}

// ==============================================================
// 5. VÒNG LẶP VẬT LÝ, VA CHẠM ĐÀN HỒI & LAN TOẢ NHIỆT
// ==============================================================
function animate() {
    if (!inMicroView) return;

    animationFrameId = requestAnimationFrame(animate);

    let dt = clock.getDelta();
    if (dt > 0.05) dt = 0.05; // Giới hạn delta time để tránh bước nhảy lớn

    // Cập nhật mô hình lan tỏa nhiệt từ đáy
    updateThermalDiffusion(dt);

    let gamma = 0.05;
    let dtStep = 1.0;

    for (let i = 0; i < particles.length; i++) {
        let p = particles[i];

        if (p.mesh.material.transparent && p.mesh.material.opacity < 1.0) {
            p.mesh.material.opacity += 0.05;
            if (p.mesh.material.opacity >= 1.0) {
                p.mesh.material.opacity = 1.0;
                p.mesh.material.transparent = false;
            }
        }

        // Hạt trao đổi nhiệt với lớp chất lỏng tại vị trí của nó
        let fluidT = getFluidTempAtY(p.pos.y);
        p.temp += (fluidT - p.temp) * 0.15;

        // Nếu hạt chạm đáy nồi (nơi tiếp xúc trực tiếp mâm nhiệt đỏ)
        let halfH = potHeight / 2 - p.radius;
        if (p.pos.y <= -halfH + 1.8) {
            p.temp += (bottomPlateTemp - p.temp) * 0.35;
        }
        p.temp = Math.max(0.1, Math.min(5.0, p.temp));

        // --- Phương trình Langevin với Nhiệt Độ Cục Bộ của chính hạt ---
        let localT = p.temp;
        let sigma = Math.sqrt((2 * gamma * localT) / p.mass) * 0.4;

        let noiseForce = new THREE.Vector3(
            randn_bm() * sigma,
            randn_bm() * sigma,
            randn_bm() * sigma
        );

        let dragForce = p.vel.clone().multiplyScalar(-gamma / p.mass * dtStep);

        // Lực nổi nhiệt (Buoyancy/Đối lưu): hạt nóng nhẹ hơn nên nổi nhẹ lên trên
        let buoyancyForce = new THREE.Vector3(0, (localT - 0.1) * 0.015, 0);

        p.vel.add(dragForce).add(noiseForce).add(buoyancyForce);
        p.pos.add(p.vel.clone().multiplyScalar(dtStep));

        // Cập nhật màu sắc mesh của hạt theo nhiệt độ cục bộ
        if (!p.isTracked) {
            let tRatio = Math.max(0, Math.min(1.0, (p.temp - 0.1) / 4.9));
            // Lạnh: xanh cyan (#38bdf8), Nóng: cam đỏ rực (#ef4444)
            let r = 0.22 + tRatio * 0.78;
            let g = 0.74 - tRatio * 0.45;
            let b = 0.97 - tRatio * 0.85;
            p.mesh.material.color.setRGB(r, g, b);
        } else {
            let tRatio = Math.max(0, Math.min(1.0, (p.temp - 0.1) / 4.9));
            p.mesh.material.emissiveIntensity = 0.2 + tRatio * 0.8;
        }

        // 1. Va chạm đàn hồi với thành bình hình trụ
        if (p.pos.y > halfH) { p.pos.y = halfH; p.vel.y *= -1; }
        if (p.pos.y < -halfH) { p.pos.y = -halfH; p.vel.y *= -1; }

        let maxR = potRadius - p.radius;
        let currentR = Math.sqrt(p.pos.x * p.pos.x + p.pos.z * p.pos.z);

        if (currentR > maxR) {
            let nx = p.pos.x / currentR;
            let nz = p.pos.z / currentR;
            p.pos.x = nx * maxR;
            p.pos.z = nz * maxR;

            let dot = p.vel.x * nx + p.vel.z * nz;
            if (dot > 0) {
                p.vel.x -= 2 * dot * nx;
                p.vel.z -= 2 * dot * nz;
            }
        }

        // 2. Va chạm đàn hồi & Trao đổi nhiệt năng giữa các hạt
        for (let j = i + 1; j < particles.length; j++) {
            let p2 = particles[j];
            let distVec = new THREE.Vector3().subVectors(p2.pos, p.pos);
            let distance = distVec.length();
            let minDist = p.radius + p2.radius;

            if (distance < minDist) {
                let overlap = 0.5 * (minDist - distance);
                let normal = distVec.clone().normalize();
                p.pos.addScaledVector(normal, -overlap);
                p2.pos.addScaledVector(normal, overlap);

                let kx = p.vel.x - p2.vel.x;
                let ky = p.vel.y - p2.vel.y;
                let kz = p.vel.z - p2.vel.z;
                let pn = kx * normal.x + ky * normal.y + kz * normal.z;

                if (pn > 0) {
                    let m1 = p.mass;
                    let m2 = p2.mass;
                    let factor = (2 * pn) / (m1 + m2);

                    p.vel.addScaledVector(normal, -factor * m2);
                    p2.vel.addScaledVector(normal, factor * m1);

                    // Trao đổi nhiệt năng dẫn nhiệt khi va chạm
                    let dTemp = (p2.temp - p.temp) * 0.25;
                    p.temp += dTemp;
                    p2.temp -= dTemp;
                }
            }
        }

        p.mesh.position.copy(p.pos);

        // Cập nhật vết đường đi
        if (p.isTracked && params.showTrails) {
            let trail = trackedLines[i];
            trail.points.push(p.pos.clone());
            if (trail.points.length > 60) trail.points.shift();

            const ptsGeo = new THREE.BufferGeometry().setFromPoints(trail.points);
            trail.mesh.geometry.dispose();
            trail.mesh.geometry = ptsGeo;
        }
    }

    if (controls) controls.update();

    renderer.render(scene, camera);
}

function onWindowResize() {
    if (!inMicroView || !camera || !renderer) return;
    const container = document.getElementById('canvas-container');
    camera.aspect = container.clientWidth / container.clientHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(container.clientWidth, container.clientHeight);
}

// ==============================================================
// CƠ CHẾ TỰ ĐỘNG TRƯỢT CỬA SỔ TIÊU ĐỀ & TAB TRÊN CÙNG
// ==============================================================
let topHeaderHideTimer = null;
let isMouseNearTopHeader = false;

function setTopHeaderCollapsed(collapsed) {
    const topHeader = document.getElementById('top-header-window');
    if (!topHeader) return;
    if (collapsed) {
        topHeader.classList.add('collapsed');
    } else {
        topHeader.classList.remove('collapsed');
    }
}

function setupTopHeaderAutoSlide() {
    const topHeader = document.getElementById('top-header-window');
    if (!topHeader) return;

    // Tự động trượt lên ẩn đi sau 2 giây đầu nếu chuột không ở gần cửa sổ trên cùng
    setTimeout(() => {
        if (!isMouseNearTopHeader) {
            setTopHeaderCollapsed(true);
        }
    }, 2000);

    window.addEventListener('mousemove', (e) => {
        // Khi đang ở bên trong nồi nước (chế độ mô phỏng 3D), không tự động trượt cửa sổ trên xuống để tránh che nút "Quay lại Nồi nước"
        if (inMicroView && currentMainTab === 'sim') {
            if (!topHeader.classList.contains('collapsed')) {
                setTopHeaderCollapsed(true);
            }
            return;
        }

        const mouseX = e.clientX;
        const mouseY = e.clientY;
        const isCollapsed = topHeader.classList.contains('collapsed');

        if (isCollapsed) {
            // Khi cửa sổ đang ẩn phía trên: Chuột lại gần mép trên (<= 85px) thì trượt xuống
            if (mouseY <= 85) {
                isMouseNearTopHeader = true;
                clearTimeout(topHeaderHideTimer);
                topHeaderHideTimer = null;
                setTopHeaderCollapsed(false);
            }
        } else {
            // Khi cửa sổ đang hiện: Kiểm tra xem chuột có ở trong hoặc gần cửa sổ không
            const rect = topHeader.getBoundingClientRect();
            const nearWindow = (
                mouseX >= rect.left - 65 &&
                mouseX <= rect.right + 65 &&
                mouseY <= rect.bottom + 65
            );

            if (nearWindow) {
                isMouseNearTopHeader = true;
                if (topHeaderHideTimer) {
                    clearTimeout(topHeaderHideTimer);
                    topHeaderHideTimer = null;
                }
            } else {
                isMouseNearTopHeader = false;
                if (!topHeaderHideTimer) {
                    topHeaderHideTimer = setTimeout(() => {
                        if (!isMouseNearTopHeader) {
                            setTopHeaderCollapsed(true);
                        }
                        topHeaderHideTimer = null;
                    }, 320);
                }
            }
        }
    });

    topHeader.addEventListener('mouseenter', () => {
        if (inMicroView && currentMainTab === 'sim') return;
        isMouseNearTopHeader = true;
        if (topHeaderHideTimer) {
            clearTimeout(topHeaderHideTimer);
            topHeaderHideTimer = null;
        }
        setTopHeaderCollapsed(false);
    });

    document.addEventListener('mouseleave', () => {
        isMouseNearTopHeader = false;
        clearTimeout(topHeaderHideTimer);
        topHeaderHideTimer = setTimeout(() => {
            if (!isMouseNearTopHeader) {
                setTopHeaderCollapsed(true);
            }
            topHeaderHideTimer = null;
        }, 350);
    });
}

// Khởi tạo phiếu câu hỏi và cơ chế tự trượt bảng khi trang tải xong
window.addEventListener('DOMContentLoaded', () => {
    renderQuizCards();
    setupControlsPanelAutoSlide();
    setupTopHeaderAutoSlide();
});
