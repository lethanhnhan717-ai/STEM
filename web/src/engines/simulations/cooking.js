import { THREE } from '../../lib/three.js';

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
let manualTempSetpoint = 0.1; // Giá trị nhiệt độ do học sinh chủ động kéo thanh trượt (tách khỏi nhiệt tự trôi khi bật bếp)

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

let userAnswers = {};
let userNotes = {};
let quizSubmitted = false;
let lastCookingQuizKeySig = '';

function cookingRandomInt(maxExclusive) {
    if (typeof window !== 'undefined' && window.crypto && window.crypto.getRandomValues) {
        const buf = new Uint32Array(1);
        window.crypto.getRandomValues(buf);
        return buf[0] % maxExclusive;
    }
    return Math.floor(Math.random() * maxExclusive);
}

function shuffleCookingArray(arr) {
    for (let i = arr.length - 1; i > 0; i--) {
        const j = cookingRandomInt(i + 1);
        const tmp = arr[i];
        arr[i] = arr[j];
        arr[j] = tmp;
    }
    return arr;
}

function shuffleQuizQuestions() {
    quizQuestions.forEach((q) => {
        if (!q._baseOptions) {
            q._baseOptions = q.options.slice();
            q._baseCorrect = q.correct;
        }
    });

    // Phân bố ngẫu nhiên phủ đủ 4 chữ cái A, B, C, D và lưu _optionOrder để xuất Schema 1.5
    let targetSlots = [0, 1, 2, 3, cookingRandomInt(4)];
    for (let attempt = 0; attempt < 12; attempt++) {
        targetSlots = shuffleCookingArray([0, 1, 2, 3, cookingRandomInt(4)]);
        const sig = targetSlots.join(',');
        if (sig !== lastCookingQuizKeySig) {
            lastCookingQuizKeySig = sig;
            break;
        }
    }

    quizQuestions.forEach((q, qIdx) => {
        const targetCorrectIdx = targetSlots[qIdx];
        const distractorOrigIndices = [0, 1, 2, 3].filter((idx) => idx !== q._baseCorrect);
        shuffleCookingArray(distractorOrigIndices);

        const optionOrder = new Array(4);
        let dPos = 0;
        for (let slot = 0; slot < 4; slot++) {
            if (slot === targetCorrectIdx) {
                optionOrder[slot] = q._baseCorrect;
            } else {
                optionOrder[slot] = distractorOrigIndices[dPos++];
            }
        }

        q._optionOrder = optionOrder;
        q.options = optionOrder.map((origIdx) => q._baseOptions[origIdx]);
        q.correct = targetCorrectIdx;
    });
}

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
                <div class="ds-quiz-opt ${extraClass}" onclick="selectQuizOption(${q.id}, ${optIdx})">
                    <div class="ds-opt-letter">${optLetters[optIdx]}</div>
                    <div>${optText}</div>
                </div>
            `;
        });

        let explanationStyle = quizSubmitted ? 'display: block;' : 'display: none;';
        let savedNote = userNotes[q.id] || '';

        let statusBadgeHtml = '';
        if (quizSubmitted) {
            if (userAnswers[q.id] === q.correct) {
                statusBadgeHtml = `<span class="ds-badge ds-badge-success">Đúng</span>`;
            } else if (userAnswers[q.id] !== undefined) {
                statusBadgeHtml = `<span class="ds-badge ds-badge-danger">Chưa đúng</span>`;
            } else {
                statusBadgeHtml = `<span class="ds-badge ds-badge-neutral">Chưa chọn</span>`;
            }
        }

        html += `
            <div class="ds-quiz-card" id="quiz-card-${q.id}">
                <div class="ds-quiz-meta">
                    <span class="ds-quiz-topic">Câu ${q.id} • ${q.topic}</span>
                    <span id="quiz-status-${q.id}">${statusBadgeHtml}</span>
                </div>
                <p class="ds-quiz-q">${q.question}</p>
                <div class="ds-quiz-options">
                    ${optionsHtml}
                </div>
                <div>
                    <input type="text" class="ds-quiz-note"
                        placeholder="Ghi chú nhanh lý do em chọn phương án này (không bắt buộc)..."
                        value="${savedNote}"
                        oninput="updateQuizNote(${q.id}, this.value)">
                </div>
                <div class="ds-quiz-explain" id="quiz-exp-${q.id}" style="${explanationStyle}">
                    <b>Giải thích:</b> ${q.explanation}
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

    const q = quizQuestions.find((item) => item.id === qId);
    if (q && window.StemLogger) {
        const origIdx = Array.isArray(q._optionOrder) ? q._optionOrder[optIdx] : optIdx;
        window.StemLogger.recordQuizSelect({
            qId: qId,
            displayedIdx: optIdx,
            originalIdx: origIdx,
            isCorrect: optIdx === q.correct,
            displayedOptionsOrder: q._optionOrder
        });
    }
}

function updateQuizNote(qId, note) {
    userNotes[qId] = note;
    if (window.StemLogger) {
        window.StemLogger.recordQuizNote(qId, note);
    }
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
        showSimToast('Hãy chọn ít nhất 1 câu trả lời dự đoán trước khi nộp.');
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
            scoreIcon.innerText = `Kết quả: ${correctCount}/5`;
            scoreTitle.innerText = `Rất tốt! Em dự đoán đúng ${correctCount}/5 câu.`;
            scoreDesc.innerText = 'Hãy mở mô phỏng 3D và bật bếp để trực tiếp quan sát các hạt chuyển động đúng như dự đoán.';
        } else if (correctCount >= 2) {
            scoreIcon.innerText = `Kết quả: ${correctCount}/5`;
            scoreTitle.innerText = `Em dự đoán đúng ${correctCount}/5 câu.`;
            scoreDesc.innerText = 'Xem nhanh phần giải thích bên dưới mỗi câu rồi mở mô phỏng 3D để kiểm chứng.';
        } else {
            scoreIcon.innerText = `Kết quả: ${correctCount}/5`;
            scoreTitle.innerText = `Đã ghi nhận dự đoán (${correctCount}/5 câu đúng).`;
            scoreDesc.innerText = 'Hãy mở mô phỏng 3D để quan sát trực tiếp quá trình truyền nhiệt từ đáy nồi lên trên.';
        }

        const quizView = document.getElementById('quiz-view');
        if (quizView) {
            quizView.scrollTo({ top: 0, behavior: 'smooth' });
        }
    }

    const submitBtn = document.getElementById('btn-submit-quiz');
    if (submitBtn) {
        submitBtn.innerText = 'Đã nộp dự đoán';
    }

    if (window.StemLogger) {
        window.StemLogger.recordQuizSubmit({
            score: correctCount,
            totalQuestions: quizQuestions.length
        });
    }
}

function resetQuiz() {
    userAnswers = {};
    userNotes = {};
    quizSubmitted = false;
    shuffleQuizQuestions();

    if (window.StemLogger) {
        window.StemLogger.recordQuizReset(quizQuestions);
    }

    const scoreBanner = document.getElementById('quiz-score-banner');
    if (scoreBanner) {
        scoreBanner.style.display = 'none';
    }

    const submitBtn = document.getElementById('btn-submit-quiz');
    if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.innerText = 'Nộp dự đoán';
    }

    renderQuizCards();
    updateQuizProgress();

    const quizView = document.getElementById('quiz-view');
    if (quizView) {
        quizView.scrollTo({ top: 0, behavior: 'smooth' });
    }

    showSimToast('Đã làm mới phiếu dự đoán.');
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
    const prevTab = currentMainTab;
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

    if (window.StemLogger) {
        window.StemLogger.logEvent('view_switch', 'main_tab', prevTab, tab);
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
    if (tempSlider && !isDraggingSlider) {
        tempSlider.value = params.temperature.toFixed(1);
        tempSlider.title = params.temperature.toFixed(1);
        if (typeof syncStemRangeInput === 'function') syncStemRangeInput(tempSlider);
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
    manualTempSetpoint = val;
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
        if (macroBtn) {
            macroBtn.innerText = 'Tắt bếp đun';
            macroBtn.classList.remove('ds-btn-primary');
            macroBtn.classList.add('ds-btn-danger');
        }
        if (microBtn) {
            microBtn.innerText = 'Tắt bếp đun';
            microBtn.classList.remove('ds-btn-primary');
            microBtn.classList.add('ds-btn-danger');
        }
    } else {
        if (fire) fire.classList.remove('active');
        if (macroBtn) {
            macroBtn.innerText = 'Bật bếp đun';
            macroBtn.classList.remove('ds-btn-danger');
            macroBtn.classList.add('ds-btn-primary');
        }
        if (microBtn) {
            microBtn.innerText = 'Bật bếp đun';
            microBtn.classList.remove('ds-btn-danger');
            microBtn.classList.add('ds-btn-primary');
        }
    }
}

// --- Điều khiển Bếp ---
function toggleStove(event) {
    if (event) event.stopPropagation();
    const prev = stoveIsOn;
    stoveIsOn = !stoveIsOn;
    syncStoveUI();
    if (window.StemLogger) {
        window.StemLogger.logEvent(
            stoveIsOn ? 'sim_run' : 'sim_pause',
            'stove_burner',
            prev,
            stoveIsOn,
            { view: inMicroView ? 'micro_3d' : 'macro_pot' }
        );
    }
}

function toggleStoveMicro() {
    const prev = stoveIsOn;
    stoveIsOn = !stoveIsOn;
    syncStoveUI();
    if (window.StemLogger) {
        window.StemLogger.logEvent(
            stoveIsOn ? 'sim_run' : 'sim_pause',
            'stove_burner',
            prev,
            stoveIsOn,
            { view: 'micro_3d' }
        );
    }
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
        if (hint) hint.textContent = 'Đã ghim bảng cố định (không tự ẩn)';
        showSimToast('Đã ghim bảng điều khiển cố định.');
    } else {
        if (btn) btn.classList.remove('active');
        if (panel) panel.classList.remove('pinned');
        if (hint) hint.textContent = 'Bảng tự thu gọn khi đưa chuột ra xa';
        showSimToast('Đã bật tự động thu gọn bảng điều khiển.');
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
    if (inMicroView) return;
    inMicroView = true;
    previousSimMode = 'micro';
    setTopHeaderCollapsed(true);

    if (window.StemLogger) {
        window.StemLogger.logEvent('view_switch', 'representation_level', 'macro', 'micro');
    }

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
    if (!inMicroView) return;
    inMicroView = false;
    previousSimMode = 'macro';

    if (window.StemLogger) {
        window.StemLogger.logEvent('view_switch', 'representation_level', 'micro', 'macro');
    }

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
    const prev = params.showTrails;
    params.showTrails = !params.showTrails;
    trackedLines.forEach(l => {
        if (l.mesh) l.mesh.visible = params.showTrails;
    });
    const trailBtn = document.getElementById('toggle-trail-btn');
    if (trailBtn) {
        trailBtn.classList.toggle('active', params.showTrails);
        trailBtn.innerText = params.showTrails ? 'Ẩn vết đường đi (10 hạt)' : 'Hiện vết đường đi (10 hạt)';
    }
    if (window.StemLogger) {
        window.StemLogger.logEvent('layer_toggle', 'particle_trails_10', prev, params.showTrails);
    }
}

function resetCookingParams() {
    stoveIsOn = false;
    manualTempSetpoint = 0.1;
    params.temperature = 0.1;
    params.particleSize = 0.5;
    params.particleMass = 0.2;
    params.extraCount = 0;
    params.showTrails = false;
    bottomPlateTemp = 0.1;
    layerTemps.fill(0.1);
    syncStoveUI();

    const sTemp = document.getElementById('param-temp');
    const sSize = document.getElementById('param-size');
    const sMass = document.getElementById('param-mass');
    const sExtra = document.getElementById('param-extra');
    if (sTemp) sTemp.value = '0.1';
    if (sSize) sSize.value = '0.5';
    if (sMass) sMass.value = '0.2';
    if (sExtra) sExtra.value = '0';
    if (typeof syncAllStemRanges === 'function') syncAllStemRanges();

    const vTemp = document.getElementById('val-temp');
    const vSize = document.getElementById('val-size');
    const vMass = document.getElementById('val-mass');
    const vExtra = document.getElementById('val-extra');
    const vTop = document.getElementById('val-temp-top');
    const vBot = document.getElementById('val-temp-bottom');
    if (vTemp) vTemp.innerText = '0.1';
    if (vSize) vSize.innerText = '0.5';
    if (vMass) vMass.innerText = '0.2';
    if (vExtra) vExtra.innerText = '0';
    if (vTop) vTop.innerText = '0.1';
    if (vBot) vBot.innerText = '0.1';

    const trailBtn = document.getElementById('toggle-trail-btn');
    if (trailBtn) {
        trailBtn.classList.remove('active');
        trailBtn.innerText = 'Hiện vết đường đi (10 hạt)';
    }

    if (scene) {
        adjustExtraParticles();
        particles.forEach((p) => { p.temp = 0.1; });
        trackedLines.forEach((l) => {
            l.points = [];
            if (l.mesh) l.mesh.visible = false;
        });
    }

    if (window.StemLogger) {
        window.StemLogger.logEvent('sim_reset', 'cooking_chamber', 'modified', 'default');
    }
    showSimToast('Đã đặt lại thông số buồng hạt về mặc định.');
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
    if (window.StemLogger) window.StemLogger.tickFrame(dt);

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

function setTopHeaderCollapsed() {
    // Thanh tiêu đề trên cùng được cố định gọn nên không cần ẩn tự động
}

function setupTopHeaderAutoSlide() {
    // Giữ thanh tiêu đề cố định để luôn chuyển được tab & chế độ Sáng/Tối
}

// Khởi tạo phiếu câu hỏi, nhật ký nghiên cứu và cơ chế tự trượt bảng khi trang tải xong
window.addEventListener('DOMContentLoaded', () => {
    shuffleQuizQuestions();
    renderQuizCards();
    setupControlsPanelAutoSlide();
    setupTopHeaderAutoSlide();

    if (window.StemLogger) {
        window.StemLogger.init({
            simId: 'cooking',
            independentVars: ['manual_temp', 'particle_size', 'particle_mass', 'extra_count'],
            quizTotal: quizQuestions.length,
            isSimActive: () => currentMainTab === 'sim' && (inMicroView || stoveIsOn),
            getParams: () => ({
                stove_on: Boolean(stoveIsOn),
                manual_temp: Number(manualTempSetpoint.toFixed(2)),
                particle_size: Number(params.particleSize.toFixed(2)),
                particle_mass: Number(params.particleMass.toFixed(2)),
                extra_count: Number(params.extraCount),
                show_trails: Boolean(params.showTrails)
            }),
            getKpi: () => ({
                view_mode: currentMainTab === 'quiz' ? 'quiz' : (inMicroView ? 'micro_3d' : 'macro_pot'),
                mean_temp: Number(params.temperature.toFixed(2)),
                bottom_temp: Number(layerTemps[0].toFixed(2)),
                top_temp: Number(layerTemps[NUM_LAYERS - 1].toFixed(2)),
                total_particles: 10 + Number(params.extraCount)
            })
        });

        window.StemLogger.syncQuizStructure(quizQuestions);

        // Gắn bộ lọc chống nhiễu cho 4 thanh trượt (chỉ ghi log trên change / debounce phím 400ms)
        window.StemLogger.bindRangeSlider('param-temp', {
            target: 'temperature',
            parse: (v) => Number(parseFloat(v).toFixed(1))
        });
        window.StemLogger.bindRangeSlider('param-size', {
            target: 'particle_size',
            parse: (v) => Number(parseFloat(v).toFixed(1))
        });
        window.StemLogger.bindRangeSlider('param-mass', {
            target: 'particle_mass',
            parse: (v) => Number(parseFloat(v).toFixed(1))
        });
        window.StemLogger.bindRangeSlider('param-extra', {
            target: 'extra_count',
            parse: (v) => parseInt(v, 10)
        });
    }
});


Object.assign(window, {
  cookingRandomInt,
  shuffleCookingArray,
  shuffleQuizQuestions,
  renderQuizCards,
  selectQuizOption,
  updateQuizNote,
  updateQuizProgress,
  submitQuiz,
  resetQuiz,
  startSimFromQuiz,
  switchMainTab,
  getFluidTempAtY,
  updateThermalDiffusion,
  syncStoveUI,
  toggleStove,
  toggleStoveMicro,
  showSimToast,
  setControlsPanelCollapsed,
  toggleControlsPanel,
  collapseControlsPanelManually,
  togglePinControlsPanel,
  setupControlsPanelAutoSlide,
  enterMicroView,
  returnToMacroView,
  initThreeJS,
  createPotBoundary,
  toggleTrails,
  resetCookingParams,
  initParticles,
  updateParticlesConfig,
  adjustExtraParticles,
  randn_bm,
  animate,
  onWindowResize,
  setTopHeaderCollapsed,
  setupTopHeaderAutoSlide
});
// Inline slider handlers in the page write to this object.
window.params = params;
