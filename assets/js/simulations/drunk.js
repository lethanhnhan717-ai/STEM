// --- 1. Lấy các phần tử DOM ---
const ui = {
    dimSelect: document.getElementById('dimSelect'),
    numDrunks: document.getElementById('numDrunks'),
    numSteps: document.getElementById('numSteps'),
    speed: document.getElementById('speed'),
    numDrunksVal: document.getElementById('numDrunksVal'),
    numStepsVal: document.getElementById('numStepsVal'),
    speedVal: document.getElementById('speedVal'),
    btnPlay: document.getElementById('btnPlay'),
    btnPause: document.getElementById('btnPause'),
    btnReset: document.getElementById('btnReset'),
    chart: document.getElementById('plotlyChart'),
    distChart: document.getElementById('plotlyDistanceChart'),
    contextTitle: document.getElementById('contextTitle'),
    contextDesc: document.getElementById('contextDesc'),
    progressText: document.getElementById('progressText'),
    progressTotal: document.getElementById('progressTotal')
};

// --- 2. Trạng thái toàn cục ---
let state = {
    dim: 2,
    drunks: 5,
    steps: 200,
    fps: 30,
    currentStep: 0,
    isPlaying: false,
    animationTimer: null,
    walksData: [], // Lưu trữ quỹ đạo
    maxLimit: 10,  // Giới hạn trục toạ độ (Vị trí)
    maxDist: 10    // Giới hạn trục khoảng cách (Độ xa)
};

// Bảng màu cho các quỹ đạo
const colorPalette = [
    '#ef4444', '#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', 
    '#ec4899', '#14b8a6', '#f43f5e', '#84cc16', '#0ea5e9',
    '#d946ef', '#f97316', '#06b6d4', '#eab308', '#6366f1'
];
function getColor(i) { return colorPalette[i % colorPalette.length]; }

// --- STREAMING_CHUNK: Hàm Cập nhật Bối cảnh (Context) ---
function updateContext() {
    state.dim = parseInt(ui.dimSelect.value);
    if (state.dim === 1) {
        ui.contextTitle.innerHTML = "🚶‍♂️ Con hẻm hẹp (1D)";
        ui.contextDesc.innerText = "Gã say chỉ tiến hoặc lùi. Biểu đồ Quỹ đạo (trái) vẽ sự thay đổi Vị trí theo Thời gian. Biểu đồ Khoảng cách (phải) đo độ xa tuyệt đối so với điểm gốc.";
    } else if (state.dim === 2) {
        ui.contextTitle.innerHTML = "🚶‍♂️ Quảng trường (2D)";
        ui.contextDesc.innerText = "Gã say đi ngẫu nhiên 4 hướng. Biểu đồ trái mô tả quỹ đạo loạng choạng nhìn từ trên cao. Biểu đồ phải đo khoảng cách đường chim bay.";
    } else if (state.dim === 3) {
        ui.contextTitle.innerHTML = "🚁 Drone hỏng cảm biến (3D)";
        ui.contextDesc.innerText = "Drone bay hỗn loạn theo 6 hướng trong không gian. Biểu đồ trái là không gian bay 3D thực tế, biểu đồ phải là khoảng cách drone lọt khỏi điểm xuất phát.";
    }
}

// --- STREAMING_CHUNK: Thuật toán Sinh dữ liệu Random Walk Rời rạc ---
function generateWalks() {
    state.drunks = parseInt(ui.numDrunks.value);
    state.steps = parseInt(ui.numSteps.value);
    ui.progressTotal.innerText = state.steps;

    state.walksData = [];
    state.maxLimit = 0;
    state.maxDist = 0;

    for (let i = 0; i < state.drunks; i++) {
        let walk = { t: [0], x: [0], y: [0], z: [0], dist: [0] };
        let cx = 0, cy = 0, cz = 0;

        for (let s = 1; s <= state.steps; s++) {
            if (state.dim === 1) {
                cx += (Math.random() < 0.5) ? 1 : -1;
                cy = 0; // Đưa về 0 vì biểu diễn đồ thị sẽ dùng trục thời gian riêng
            } 
            else if (state.dim === 2) {
                const r = Math.floor(Math.random() * 4);
                if (r === 0) cx += 1;
                else if (r === 1) cx -= 1;
                else if (r === 2) cy += 1;
                else cy -= 1;
            } 
            else if (state.dim === 3) {
                const r = Math.floor(Math.random() * 6);
                if (r === 0) cx += 1;
                else if (r === 1) cx -= 1;
                else if (r === 2) cy += 1;
                else if (r === 3) cy -= 1;
                else if (r === 4) cz += 1;
                else cz -= 1;
            }

            // Tính khoảng cách Euclidean
            let currentDist = Math.sqrt(cx*cx + cy*cy + cz*cz);

            walk.t.push(s);
            walk.x.push(cx);
            walk.y.push(cy);
            walk.z.push(cz);
            walk.dist.push(currentDist);

            // Cập nhật Min/Max cho khung đồ thị
            let currentMax = Math.max(Math.abs(cx), Math.abs(cy), Math.abs(cz));
            if (currentMax > state.maxLimit) state.maxLimit = currentMax;
            if (currentDist > state.maxDist) state.maxDist = currentDist;
        }
        state.walksData.push(walk);
    }

    state.maxLimit = Math.max(5, state.maxLimit + 2);
    state.maxDist = Math.max(5, Math.ceil(state.maxDist + 2));
}

// --- STREAMING_CHUNK: Cấu hình Layout Đồ thị Plotly ---
function getPlotLayout() {
    const bg = 'rgba(0,0,0,0)';
    const gridCol = '#334155';
    const zeroCol = '#94a3b8';

    let layout = {
        paper_bgcolor: bg, plot_bgcolor: bg,
        font: { color: '#e2e8f0', family: 'Inter' },
        margin: { l: 40, r: 20, t: 40, b: 40 },
        showlegend: false,
        hovermode: false,
        transition: { duration: 0 }
    };

    if (state.dim === 1) {
        layout.title = 'Vị trí theo thời gian (1D)';
        layout.xaxis = { title: 'Thời gian (Số bước)', range: [0, state.steps], gridcolor: gridCol, zerolinecolor: zeroCol };
        layout.yaxis = { title: 'Vị trí X', range: [-state.maxLimit, state.maxLimit], gridcolor: gridCol, zerolinecolor: '#ef4444', zerolinewidth: 2 };
    } 
    else if (state.dim === 2) {
        layout.title = 'Quỹ đạo (2D)';
        layout.xaxis = { title: 'Trục X', range: [-state.maxLimit, state.maxLimit], gridcolor: gridCol, zerolinecolor: zeroCol };
        layout.yaxis = { title: 'Trục Y', range: [-state.maxLimit, state.maxLimit], gridcolor: gridCol, zerolinecolor: zeroCol, scaleanchor: 'x' };
    } 
    else if (state.dim === 3) {
        layout.title = 'Quỹ đạo (3D)';
        layout.margin = { l: 0, r: 0, t: 30, b: 0 };
        layout.scene = {
            xaxis: { title: 'X', range: [-state.maxLimit, state.maxLimit], gridcolor: gridCol, zerolinecolor: zeroCol, backgroundcolor: '#1e293b', showbackground: true },
            yaxis: { title: 'Y', range: [-state.maxLimit, state.maxLimit], gridcolor: gridCol, zerolinecolor: zeroCol, backgroundcolor: '#1e293b', showbackground: true },
            zaxis: { title: 'Z', range: [-state.maxLimit, state.maxLimit], gridcolor: gridCol, zerolinecolor: zeroCol, backgroundcolor: '#1e293b', showbackground: true },
            camera: { eye: {x: 1.5, y: 1.5, z: 1.2} }
        };
    }
    return layout;
}

function getDistancePlotLayout() {
    const bg = 'rgba(0,0,0,0)';
    const gridCol = '#334155';
    return {
        paper_bgcolor: bg, plot_bgcolor: bg,
        font: { color: '#e2e8f0', family: 'Inter' },
        margin: { l: 40, r: 20, t: 40, b: 40 },
        showlegend: false,
        hovermode: false,
        title: 'Khoảng cách so với Gốc',
        xaxis: { title: 'Thời gian (Bước)', range: [0, state.steps], gridcolor: gridCol },
        yaxis: { title: 'Khoảng cách (d)', range: [0, state.maxDist], gridcolor: gridCol, zerolinecolor: '#94a3b8' },
        transition: { duration: 0 }
    };
}

// --- STREAMING_CHUNK: Logic Render Frame Animation ---
function renderStep() {
    try {
        let trajTraces = [];
        let distTraces = [];
        let headX = [], headY = [], headZ = [], headTexts = [], headColors = [];
        let distHeadX = [], distHeadY = [], distHeadColors = [];

        // Cài đặt Icon
        const icon = state.dim === 3 ? '🚁' : '🚶‍♂️';

        // 1. Trace tâm (Ngôi nhà) cho đồ thị quỹ đạo
        if(state.dim !== 1) {
            trajTraces.push({
                x: [0], y: [0], z: state.dim === 3 ? [0] : undefined,
                mode: 'text',
                type: state.dim === 3 ? 'scatter3d' : 'scatter',
                text: ['🏠'],
                textfont: { size: 22 }
            });
        }

        // 2. Data Prep & Line Traces
        for (let i = 0; i < state.drunks; i++) {
            let w = state.walksData[i];
            let c = getColor(i);

            // --- Vẽ Đồ thị Quỹ đạo ---
            let tx, ty, tz;
            if (state.dim === 1) {
                tx = w.t.slice(0, state.currentStep + 1); // Trục X là Thời gian
                ty = w.x.slice(0, state.currentStep + 1); // Trục Y là Vị trí
            } else {
                tx = w.x.slice(0, state.currentStep + 1);
                ty = w.y.slice(0, state.currentStep + 1);
                tz = state.dim === 3 ? w.z.slice(0, state.currentStep + 1) : undefined;
            }

            trajTraces.push({
                x: tx, y: ty, z: tz,
                mode: 'lines',
                type: state.dim === 3 ? 'scatter3d' : 'scatter',
                line: { width: 2, color: c },
                opacity: 0.5
            });

            headX.push(tx[tx.length - 1]);
            headY.push(ty[ty.length - 1]);
            if (state.dim === 3) headZ.push(tz[tz.length - 1]);
            headTexts.push(icon);
            headColors.push(c);

            // --- Vẽ Đồ thị Khoảng cách ---
            let dt = w.t.slice(0, state.currentStep + 1);
            let dd = w.dist.slice(0, state.currentStep + 1);

            distTraces.push({
                x: dt, y: dd,
                mode: 'lines', type: 'scatter',
                line: { width: 2, color: c },
                opacity: 0.6
            });

            distHeadX.push(dt[dt.length - 1]);
            distHeadY.push(dd[dd.length - 1]);
            distHeadColors.push(c);
        }

        // 3. Traces cho Icon ở Đầu (Heads)
        trajTraces.push({
            x: headX, y: headY, z: state.dim === 3 ? headZ : undefined,
            mode: 'markers+text', // Markers để hiện đốm màu nhận diện, Text để hiện Emoji
            type: state.dim === 3 ? 'scatter3d' : 'scatter',
            text: headTexts,
            textfont: { size: 24 },
            textposition: 'top center',
            marker: { size: 6, color: headColors, line: {color: 'white', width: 1} }
        });

        distTraces.push({
            x: distHeadX, y: distHeadY,
            mode: 'markers', type: 'scatter',
            marker: { size: 8, color: distHeadColors, line: {color: 'white', width: 1} }
        });

        // Cập nhật DOM
        ui.progressText.innerText = state.currentStep;

        // Plotly React (Cập nhật 2 biểu đồ song song)
        Plotly.react(ui.chart, trajTraces, getPlotLayout(), {responsive: true, displayModeBar: false});
        Plotly.react(ui.distChart, distTraces, getDistancePlotLayout(), {responsive: true, displayModeBar: false});
    } catch (err) {
        console.error("Lỗi Render Đồ thị:", err);
        pauseAnimation();
    }
}

// --- STREAMING_CHUNK: Quản lý vòng lặp Animation ---
function stepAnimation() {
    if (!state.isPlaying) return;

    if (state.currentStep >= state.steps) {
        pauseAnimation();
        return;
    }

    state.currentStep++;
    renderStep();
}

function playAnimation() {
    if (state.currentStep >= state.steps) {
        state.currentStep = 0;
    }
    state.isPlaying = true;
    ui.btnPlay.classList.add('opacity-50', 'cursor-not-allowed');
    ui.btnPause.classList.remove('opacity-50', 'cursor-not-allowed');

    if(state.animationTimer) clearInterval(state.animationTimer);

    const intervalMs = 1000 / state.fps;
    state.animationTimer = setInterval(stepAnimation, intervalMs);
}

function pauseAnimation() {
    state.isPlaying = false;
    ui.btnPlay.classList.remove('opacity-50', 'cursor-not-allowed');
    ui.btnPause.classList.add('opacity-50', 'cursor-not-allowed');
    if(state.animationTimer) clearInterval(state.animationTimer);
}

function resetSimulation() {
    pauseAnimation();
    updateContext();
    generateWalks();
    state.currentStep = 0;
    renderStep();
}

// --- STREAMING_CHUNK: Lắng nghe Sự kiện UI ---
ui.numDrunks.addEventListener('input', (e) => ui.numDrunksVal.innerText = e.target.value);
ui.numSteps.addEventListener('input', (e) => {
    ui.numStepsVal.innerText = e.target.value;
    ui.progressTotal.innerText = e.target.value;
});
ui.speed.addEventListener('input', (e) => {
    ui.speedVal.innerText = e.target.value;
    state.fps = parseInt(e.target.value);
    if (state.isPlaying) {
        playAnimation(); 
    }
});

ui.btnPlay.addEventListener('click', () => { if(!state.isPlaying) playAnimation(); });
ui.btnPause.addEventListener('click', pauseAnimation);
ui.btnReset.addEventListener('click', resetSimulation);
ui.dimSelect.addEventListener('change', resetSimulation);

// ==============================================================
// PHẦN CÂU HỎI DỰ ĐOÁN HIỆN TƯỢNG (RANDOM WALK - 5 CÂU HỎI)
// ==============================================================
const quizQuestions = [
    {
        id: 1,
        topic: "Kỳ vọng vị trí trung bình",
        question: "Trong không gian 1D (hẻm hẹp) hoặc 2D (quảng trường), ở mỗi bước gã say có xác suất rẽ sang các hướng là hoàn toàn bằng nhau (50% tiến/lùi trong 1D; 25% mỗi hướng trong 2D). Nếu cho một số lượng lớn (ví dụ 50 gã say) cùng xuất phát tại gốc tọa độ (nhà) và cùng đi 200 bước, vị trí trung bình (tọa độ trọng tâm) của cả nhóm gã say lúc này dự kiến sẽ ở đâu?",
        options: [
            "Xấp xỉ tại điểm gốc (0, 0) vì các bước đi sang các hướng đối xứng triệt tiêu lẫn nhau khi lấy trung bình.",
            "Luôn dạt về góc trên bên phải (tọa độ cực đại dương).",
            "Tất cả các gã say đều kết thúc tại cùng một điểm duy nhất cách nhà đúng 200 bước.",
            "Tất cả các gã say đều tự động quay trở lại nhà và đứng yên tại đó."
        ],
        correct: 0,
        explanation: "Theo tính chất đối xứng của bước đi ngẫu nhiên không thiên vị (Unbiased Random Walk), kỳ vọng toán học của độ dời ở mỗi bước bằng 0 (E[ΔX] = 0). Do đó, vị trí trung bình (ensemble average) của một tập hợp lớn các hạt hoặc gã say sau N bước luôn xấp xỉ hội tụ về điểm xuất phát ban đầu (0, 0)."
    },
    {
        id: 2,
        topic: "Quy luật khoảng cách theo số bước",
        question: "Quan sát biểu đồ 'Khoảng cách so với Gốc' (biểu đồ bên phải). Khi một gã say bước được N = 100 bước rồi tiếp tục bước lên N = 400 bước (số bước tăng gấp 4 lần), khoảng cách trung bình của anh ta so với điểm xuất phát ban đầu sẽ tăng như thế nào?",
        options: [
            "Tăng gấp khoảng 2 lần (tỉ lệ thuận với căn bậc hai của số bước: d ∝ √N).",
            "Tăng gấp 4 lần theo tỉ lệ thuận tuyến tính với số bước (d ∝ N).",
            "Tăng gấp 16 lần theo hàm bậc hai (d ∝ N²).",
            "Khoảng cách không đổi vì anh ta đi ngẫu nhiên nên không bao giờ rời xa gốc."
        ],
        correct: 0,
        explanation: "Đây là định luật căn bản nổi tiếng nhất của Bước đi ngẫu nhiên và Chuyển động Brown (Albert Einstein chứng minh năm 1905): Khoảng cách căn quân phương (Root Mean Square Distance) tỉ lệ thuận với căn bậc hai của số bước (d_rms = √(⟨R²⟩) ∝ √N). Khi số bước tăng 4 lần (100 -> 400), khoảng cách trung bình chỉ tăng √4 = 2 lần!"
    },
    {
        id: 3,
        topic: "Số chiều không gian & Khả năng về nhà",
        question: "Nhà toán học George Pólya đã chứng minh một định lý lừng danh: 'Gã say chắc chắn sẽ tìm được đường về nhà, nhưng cánh chim say có thể lạc mãi mãi'. Khi bạn đổi từ không gian 1D, 2D sang 3D (Drone trong không gian), xác suất để hạt quay trở lại điểm xuất phát ban đầu ít nhất 1 lần sẽ như thế nào nếu số bước đi đủ lớn?",
        options: [
            "Ở 1D và 2D xác suất quay lại điểm gốc là 100% (chắc chắn xảy ra); nhưng ở 3D xác suất quay lại điểm gốc chỉ khoảng 34% (có thể đi xa mãi không bao giờ trở lại).",
            "Ở cả 1D, 2D và 3D xác suất quay lại điểm gốc đều bằng 0% vì hạt luôn bay thẳng ra vô cực.",
            "Ở không gian 3D thì dễ quay lại điểm gốc hơn rất nhiều so với 1D vì có tới 6 hướng đi tự do.",
            "Không gian càng nhiều chiều thì quỹ đạo càng thu hẹp và bắt buộc phải quay về gốc sau 50 bước."
        ],
        correct: 0,
        explanation: "Định lý George Pólya (1921): Bước đi ngẫu nhiên trên lưới nguyên là 'hồi quy' (recurrent) trong không gian 1D và 2D (xác suất trở về gốc P = 1). Nhưng trong không gian 3 chiều (3D), bước đi trở thành 'nhất thời' (transient) với xác suất trở về gốc chỉ khoảng 34.05%, nghĩa là có tới gần 66% khả năng gã say (hay drone) sẽ đi xa mãi mà không một lần quay lại gốc!"
    },
    {
        id: 4,
        topic: "Phân bố của đám đông hạt & Khuếch tán",
        question: "Nếu bạn tăng thanh trượt 'Số gã say' lên tối đa (50 gã say) và chạy mô phỏng hết 200 bước, khi nhìn toàn cảnh vị trí kết thúc của 50 gã say trên biểu đồ Quỹ đạo, mật độ phân bố không gian của họ sẽ có hình thái nào?",
        options: [
            "Tập trung đông đúc nhất ở khu vực gần điểm gốc và thưa dần khi ra xa, tạo thành Phân bố Chuẩn (Gaussian / Phân bố hình chuông).",
            "Tất cả 50 gã say xếp thành một vòng tròn rỗng hoàn hảo ở rìa ngoài, ở giữa không có ai.",
            "Tất cả 50 gã say đều dồn hết về một hướng duy nhất như bị gió thổi.",
            "Phân bố đều chằn chặn như các ô bàn cờ với khoảng cách giữa mọi người bằng nhau tuyệt đối."
        ],
        correct: 0,
        explanation: "Theo Định lý Giới hạn Trung tâm (Central Limit Theorem), tổng hợp của vô số bước đi ngẫu nhiên độc lập sẽ tạo nên Phân bố Gauss (Phân bố chuẩn hình chuông). Mật độ hạt dày đặc nhất ở gần điểm xuất phát ban đầu và thưa dần ra ngoài theo hàm e^(-r² / 2σ²). Đây chính là nguồn gốc toán học của định luật khuếch tán chất và truyền nhiệt trong tự nhiên!"
    },
    {
        id: 5,
        topic: "Bản chất hình học của quỹ đạo",
        question: "Quan sát từng đường nét quỹ đạo của gã say trên biểu đồ, hình dạng của đường đi có đặc điểm hình học gì?",
        options: [
            "Là đường gấp khúc dích dắc ngẫu nhiên (Random Walk) tự cắt qua chính mình nhiều lần, có tính tự tương đồng dạng Fractal và không thể đoán trước hướng bước tiếp theo.",
            "Là đường parabol trơn tru mềm mại giống đường bay của quả bóng khi ném lên cao.",
            "Là đường thẳng tắp không bao giờ đổi hướng từ lúc bắt đầu đến khi kết thúc.",
            "Luôn tạo thành các hình vuông hoặc tam giác đều khép kín lặp đi lặp lại tuần hoàn."
        ],
        correct: 0,
        explanation: "Quỹ đạo của bước đi ngẫu nhiên là đường liên tục nhưng không khả vi (không có tiếp tuyến mượt ở bất kỳ đâu) và mang tính chất Fractal với số chiều Hausdorff D = 2. Sau mỗi bước, hướng đi hoàn toàn độc lập với các bước trong quá khứ (tính chất Markov vô ký ức)."
    }
];

let currentMainTab = 'sim';
let userAnswers = {};
let userNotes = {};
let quizSubmitted = false;
let toastTimer = null;

function showToast(msg) {
    let toast = document.getElementById('appToast');
    if (!toast) {
        toast = document.createElement('div');
        toast.id = 'appToast';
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

function switchMainTab(tab) {
    if (tab === currentMainTab) return;
    currentMainTab = tab;

    const btnSim = document.getElementById('tabNavSim');
    const btnQuiz = document.getElementById('tabNavQuiz');
    const simView = document.getElementById('simView');
    const quizView = document.getElementById('quizView');

    if (tab === 'quiz') {
        pauseAnimation();
        if (btnSim) btnSim.classList.remove('active');
        if (btnQuiz) btnQuiz.classList.add('active');
        if (simView) simView.style.display = 'none';
        if (quizView) quizView.style.display = 'flex';
    } else {
        if (btnQuiz) btnQuiz.classList.remove('active');
        if (btnSim) btnSim.classList.add('active');
        if (quizView) quizView.style.display = 'none';
        if (simView) simView.style.display = 'flex';
        // Resize Plotly charts
        setTimeout(() => {
            Plotly.Plots.resize(ui.chart);
            Plotly.Plots.resize(ui.distChart);
        }, 50);
    }
}

function renderQuizCards() {
    const container = document.getElementById('quizCardsContainer');
    if (!container) return;

    let html = '';
    quizQuestions.forEach((q) => {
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
                    <div class="flex-grow">${optText}</div>
                </div>
            `;
        });

        let explanationStyle = quizSubmitted ? 'display: block;' : 'display: none;';
        let savedNote = userNotes[q.id] || '';

        let statusBadgeHtml = '';
        if (quizSubmitted) {
            if (userAnswers[q.id] === q.correct) {
                statusBadgeHtml = `<span class="text-emerald-400 text-xs font-semibold">✔ Dự đoán đúng (+1)</span>`;
            } else if (userAnswers[q.id] !== undefined) {
                statusBadgeHtml = `<span class="text-rose-400 text-xs font-semibold">✘ Dự đoán chưa đúng</span>`;
            } else {
                statusBadgeHtml = `<span class="text-slate-400 text-xs font-medium">⚪ Chưa trả lời</span>`;
            }
        }

        html += `
            <div class="quiz-card flex flex-col gap-3.5" id="quiz-card-${q.id}">
                <div class="flex justify-between items-center">
                    <span class="bg-indigo-500/20 text-indigo-300 border border-indigo-400/30 px-3 py-1 rounded-full text-xs font-semibold">
                        Câu ${q.id} • ${q.topic}
                    </span>
                    <span id="quiz-status-${q.id}">${statusBadgeHtml}</span>
                </div>
                <div class="text-white font-medium text-base md:text-lg leading-relaxed">
                    ${q.question}
                </div>
                <div class="flex flex-col gap-2.5">
                    ${optionsHtml}
                </div>
                <div>
                    <input type="text" class="w-full bg-slate-900/60 border border-slate-700/80 rounded-lg px-3.5 py-2 text-xs md:text-sm text-white placeholder-slate-500 outline-none focus:border-indigo-500 transition-colors"
                        placeholder="✏️ Viết ghi chú ngắn / giải thích lý do dự đoán của em (tùy chọn)..."
                        value="${savedNote}"
                        oninput="updateQuizNote(${q.id}, this.value)">
                </div>
                <div class="quiz-explanation-box" id="quiz-exp-${q.id}" style="${explanationStyle}">
                    <b class="text-emerald-400">💡 Giải thích khoa học & Điều cần quan sát trong mô phỏng:</b><br>
                    <span class="mt-1 block text-slate-300">${q.explanation}</span>
                </div>
            </div>
        `;
    });

    container.innerHTML = html;
    updateQuizProgress();
}

function selectQuizOption(qId, optIdx) {
    if (quizSubmitted) return;
    userAnswers[qId] = optIdx;
    renderQuizCards();
}

function updateQuizNote(qId, note) {
    userNotes[qId] = note;
}

function updateQuizProgress() {
    let answeredCount = Object.keys(userAnswers).length;
    const progressTxt = document.getElementById('quizAnsweredCount');
    const progressBar = document.getElementById('quizProgressBar');
    const badgeCounter = document.getElementById('quizBadgeCounter');

    if (progressTxt) progressTxt.innerText = answeredCount;
    if (progressBar) progressBar.style.width = (answeredCount / 5 * 100) + '%';
    if (badgeCounter) badgeCounter.innerText = `${answeredCount}/5`;
}

function submitQuiz() {
    let answeredCount = Object.keys(userAnswers).length;
    if (answeredCount === 0) {
        showToast('⚠️ Em chưa chọn câu trả lời nào! Hãy chọn ít nhất 1 câu dự đoán trước khi nộp.');
        return;
    }

    quizSubmitted = true;

    let correctCount = 0;
    quizQuestions.forEach(q => {
        if (userAnswers[q.id] === q.correct) correctCount++;
    });

    renderQuizCards();

    const scoreBanner = document.getElementById('quizScoreBanner');
    const scoreTitle = document.getElementById('quizScoreTitle');
    const scoreDesc = document.getElementById('quizScoreDesc');
    const scoreIcon = document.getElementById('quizScoreIcon');

    if (scoreBanner) {
        scoreBanner.classList.remove('hidden');
        if (correctCount >= 4) {
            scoreIcon.innerText = '🌟';
            scoreTitle.innerText = `Xuất sắc! Em đã dự đoán đúng ${correctCount}/5 câu!`;
            scoreDesc.innerText = 'Dự đoán của em rất chính xác theo lý thuyết xác suất & quá trình ngẫu nhiên. Hãy bấm "Bắt Đầu Mô Phỏng" để quan sát trực tiếp các quy luật này!';
        } else if (correctCount >= 2) {
            scoreIcon.innerText = '👍';
            scoreTitle.innerText = `Tốt lắm! Em đã dự đoán đúng ${correctCount}/5 câu.`;
            scoreDesc.innerText = 'Hãy đọc kỹ phần giải thích khoa học màu xanh ở các câu hỏi, sau đó vào chạy mô phỏng để kiểm chứng lại nhé!';
        } else {
            scoreIcon.innerText = '💡';
            scoreTitle.innerText = `Đã ghi nhận dự đoán (${correctCount}/5 câu đúng).`;
            scoreDesc.innerText = 'Đừng lo lắng! Mô phỏng 2 biểu đồ (Quỹ đạo & Khoảng cách) sẽ giúp em nhìn thấy trực quan chuyển động ngẫu nhiên để hiểu bài học sâu sắc hơn.';
        }

        scoreBanner.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }

    const submitBtn = document.getElementById('btnSubmitQuiz');
    if (submitBtn) {
        submitBtn.innerHTML = '✅ Đã Nộp Dự Đoán (Bấm để cập nhật)';
    }
}

function resetQuiz() {
    userAnswers = {};
    userNotes = {};
    quizSubmitted = false;

    const scoreBanner = document.getElementById('quizScoreBanner');
    if (scoreBanner) {
        scoreBanner.classList.add('hidden');
    }

    const submitBtn = document.getElementById('btnSubmitQuiz');
    if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.innerHTML = '✅ Nộp Dự Đoán & Nhận Nhận Xét';
    }

    renderQuizCards();
    updateQuizProgress();

    const quizView = document.getElementById('quizView');
    if (quizView) {
        quizView.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    showToast('🔄 Đã làm lại bài dự đoán! Mời em chọn lại các phương án.');
}

function startSimFromQuiz() {
    switchMainTab('sim');
    // Chạy mô phỏng ngay để học sinh kiểm chứng
    resetSimulation();
    playAnimation();
    showToast('🚀 Đang chạy mô phỏng để kiểm chứng dự đoán của em!');
}

// Khởi tạo lần đầu
window.onload = () => {
    renderQuizCards();
    resetSimulation();

    window.addEventListener('resize', () => {
        Plotly.Plots.resize(ui.chart);
        Plotly.Plots.resize(ui.distChart);
    });
};
