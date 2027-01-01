import Plotly from 'plotly.js-dist-min';

// ==============================================================
// CHẾ ĐỘ 1: MÔ PHỎNG CƠ BẢN 1D / 2D / 3D TỰ DO (GIỮ NGUYÊN 100%)
// ==============================================================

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

// Trạng thái chuyển đổi chế độ con trong #simView ('basic' | 'urban')
let currentSubMode = 'basic';

// Bảng màu cho các quỹ đạo
const colorPalette = [
    '#ef4444', '#3b82f6', '#10b981', '#f59e0b', '#8b5cf6',
    '#ec4899', '#14b8a6', '#f43f5e', '#84cc16', '#0ea5e9',
    '#d946ef', '#f97316', '#06b6d4', '#eab308', '#6366f1'
];
function getColor(i) { return colorPalette[i % colorPalette.length]; }

// --- Hàm Cập nhật Bối cảnh (Context) ---
function updateContext() {
    state.dim = parseInt(ui.dimSelect.value);
    if (state.dim === 1) {
        ui.contextTitle.innerText = "Con hẻm thẳng (1 chiều)";
        ui.contextDesc.innerText = "Người đi chỉ tiến hoặc lùi trên một đường thẳng. Biểu đồ trái thể hiện vị trí theo từng bước; biểu đồ phải đo khoảng cách tới điểm xuất phát.";
    } else if (state.dim === 2) {
        ui.contextTitle.innerText = "Quảng trường phẳng (2 chiều)";
        ui.contextDesc.innerText = "Người đi rẽ ngẫu nhiên theo 4 hướng trên mặt phẳng. Biểu đồ trái là vết đường đi nhìn từ trên cao; biểu đồ phải là khoảng cách tới điểm xuất phát.";
    } else if (state.dim === 3) {
        ui.contextTitle.innerText = "Không trung (3 chiều)";
        ui.contextDesc.innerText = "Vật thể bay ngẫu nhiên theo 6 hướng trong không gian 3 chiều. Biểu đồ trái là đường bay 3D; biểu đồ phải là khoảng cách tới vị trí ban đầu.";
    }
}

// --- Thuật toán Sinh dữ liệu Random Walk Rời rạc ---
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
                cy = 0;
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

            let currentDist = Math.sqrt(cx * cx + cy * cy + cz * cz);

            walk.t.push(s);
            walk.x.push(cx);
            walk.y.push(cy);
            walk.z.push(cz);
            walk.dist.push(currentDist);

            let currentMax = Math.max(Math.abs(cx), Math.abs(cy), Math.abs(cz));
            if (currentMax > state.maxLimit) state.maxLimit = currentMax;
            if (currentDist > state.maxDist) state.maxDist = currentDist;
        }
        state.walksData.push(walk);
    }

    state.maxLimit = Math.max(5, state.maxLimit + 2);
    state.maxDist = Math.max(5, Math.ceil(state.maxDist + 2));
}

// --- Cấu hình Layout Đồ thị Plotly ---
function getPlotLayout() {
    const pal = typeof getStemPlotColors === 'function'
        ? getStemPlotColors()
        : { text: '#14171f', grid: '#e3e7ef', zero: '#9aa3b5', sceneBg: '#f3f5f8' };
    const bg = 'rgba(0,0,0,0)';
    const gridCol = pal.grid;
    const zeroCol = pal.zero;

    let layout = {
        paper_bgcolor: bg, plot_bgcolor: bg,
        font: { color: pal.text, family: 'Inter' },
        margin: { l: 44, r: 20, t: 40, b: 42 },
        showlegend: false,
        hovermode: false,
        transition: { duration: 0 }
    };

    if (state.dim === 1) {
        layout.title = 'Vị trí theo số bước (1D)';
        layout.xaxis = { title: 'Số bước', range: [0, state.steps], gridcolor: gridCol, zerolinecolor: zeroCol };
        layout.yaxis = { title: 'Vị trí', range: [-state.maxLimit, state.maxLimit], gridcolor: gridCol, zerolinecolor: '#dc2626', zerolinewidth: 1.5 };
    }
    else if (state.dim === 2) {
        layout.title = 'Đường đi trên mặt phẳng (2D)';
        layout.xaxis = { title: 'Đông – Tây (X)', range: [-state.maxLimit, state.maxLimit], gridcolor: gridCol, zerolinecolor: zeroCol };
        layout.yaxis = { title: 'Nam – Bắc (Y)', range: [-state.maxLimit, state.maxLimit], gridcolor: gridCol, zerolinecolor: zeroCol, scaleanchor: 'x' };
    }
    else if (state.dim === 3) {
        layout.title = 'Đường đi trong không gian (3D)';
        layout.margin = { l: 0, r: 0, t: 32, b: 0 };
        layout.scene = {
            xaxis: { title: 'X', range: [-state.maxLimit, state.maxLimit], gridcolor: gridCol, zerolinecolor: zeroCol, backgroundcolor: pal.sceneBg, showbackground: true },
            yaxis: { title: 'Y', range: [-state.maxLimit, state.maxLimit], gridcolor: gridCol, zerolinecolor: zeroCol, backgroundcolor: pal.sceneBg, showbackground: true },
            zaxis: { title: 'Z', range: [-state.maxLimit, state.maxLimit], gridcolor: gridCol, zerolinecolor: zeroCol, backgroundcolor: pal.sceneBg, showbackground: true },
            camera: { eye: { x: 1.5, y: 1.5, z: 1.2 } }
        };
    }
    return layout;
}

function getDistancePlotLayout() {
    const pal = typeof getStemPlotColors === 'function'
        ? getStemPlotColors()
        : { text: '#14171f', grid: '#e3e7ef', zero: '#9aa3b5' };
    const bg = 'rgba(0,0,0,0)';
    return {
        paper_bgcolor: bg, plot_bgcolor: bg,
        font: { color: pal.text, family: 'Inter' },
        margin: { l: 44, r: 20, t: 40, b: 42 },
        showlegend: false,
        hovermode: false,
        title: 'Khoảng cách tới điểm xuất phát',
        xaxis: { title: 'Số bước', range: [0, state.steps], gridcolor: pal.grid },
        yaxis: { title: 'Khoảng cách', range: [0, state.maxDist], gridcolor: pal.grid, zerolinecolor: pal.zero },
        transition: { duration: 0 }
    };
}

// --- Logic Render Frame Animation (Chế độ 1) ---
function renderStep() {
    try {
        let trajTraces = [];
        let distTraces = [];
        let headX = [], headY = [], headZ = [], headTexts = [], headColors = [];
        let distHeadX = [], distHeadY = [], distHeadColors = [];

        const icon = state.dim === 3 ? '🚁' : '🚶‍♂️';

        if (state.dim !== 1) {
            trajTraces.push({
                x: [0], y: [0], z: state.dim === 3 ? [0] : undefined,
                mode: 'text',
                type: state.dim === 3 ? 'scatter3d' : 'scatter',
                text: ['🏠'],
                textfont: { size: 22 }
            });
        }

        for (let i = 0; i < state.drunks; i++) {
            let w = state.walksData[i];
            let c = getColor(i);

            let tx, ty, tz;
            if (state.dim === 1) {
                tx = w.t.slice(0, state.currentStep + 1);
                ty = w.x.slice(0, state.currentStep + 1);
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

        trajTraces.push({
            x: headX, y: headY, z: state.dim === 3 ? headZ : undefined,
            mode: 'markers+text',
            type: state.dim === 3 ? 'scatter3d' : 'scatter',
            text: headTexts,
            textfont: { size: 24 },
            textposition: 'top center',
            marker: { size: 6, color: headColors, line: { color: 'white', width: 1 } }
        });

        distTraces.push({
            x: distHeadX, y: distHeadY,
            mode: 'markers', type: 'scatter',
            marker: { size: 8, color: distHeadColors, line: { color: 'white', width: 1 } }
        });

        ui.progressText.innerText = state.currentStep;

        Plotly.react(ui.chart, trajTraces, getPlotLayout(), { responsive: true, displayModeBar: false });
        Plotly.react(ui.distChart, distTraces, getDistancePlotLayout(), { responsive: true, displayModeBar: false });
    } catch (err) {
        console.error("Lỗi Render Đồ thị:", err);
        pauseAnimation();
    }
}

// --- Quản lý vòng lặp Animation (Chế độ 1) ---
function stepAnimation() {
    if (!state.isPlaying) return;

    if (state.currentStep >= state.steps) {
        pauseAnimation();
        return;
    }

    state.currentStep++;
    if (window.StemLogger) window.StemLogger.tickFrame(1 / Math.max(1, state.fps));
    renderStep();
}

function playAnimation() {
    if (state.currentStep >= state.steps) {
        state.currentStep = 0;
    }
    state.isPlaying = true;
    ui.btnPlay.classList.add('opacity-50', 'cursor-not-allowed');
    ui.btnPause.classList.remove('opacity-50', 'cursor-not-allowed');

    if (state.animationTimer) clearInterval(state.animationTimer);

    const intervalMs = 1000 / state.fps;
    state.animationTimer = setInterval(stepAnimation, intervalMs);
}

function pauseAnimation() {
    state.isPlaying = false;
    ui.btnPlay.classList.remove('opacity-50', 'cursor-not-allowed');
    ui.btnPause.classList.add('opacity-50', 'cursor-not-allowed');
    if (state.animationTimer) clearInterval(state.animationTimer);
}

function resetSimulation() {
    pauseAnimation();
    updateContext();
    generateWalks();
    state.currentStep = 0;
    renderStep();
    if (typeof quizSubmitted !== 'undefined' && !quizSubmitted && Object.keys(userAnswers).length === 0) {
        shuffleQuizQuestions();
        renderQuizCards();
        if (window.StemLogger) window.StemLogger.syncQuizStructure(quizQuestions);
    }
}

// --- Lắng nghe Sự kiện UI (Chế độ 1) ---
ui.numDrunks.addEventListener('input', (e) => ui.numDrunksVal.innerText = e.target.value);
ui.numDrunks.addEventListener('change', () => { state.drunks = parseInt(ui.numDrunks.value, 10); });
ui.numSteps.addEventListener('input', (e) => {
    ui.numStepsVal.innerText = e.target.value;
    ui.progressTotal.innerText = e.target.value;
});
ui.numSteps.addEventListener('change', () => { state.steps = parseInt(ui.numSteps.value, 10); });
ui.speed.addEventListener('input', (e) => {
    ui.speedVal.innerText = e.target.value;
    state.fps = parseInt(e.target.value);
    if (state.isPlaying) {
        playAnimation();
    }
});

ui.btnPlay.addEventListener('click', () => {
    if (!state.isPlaying) {
        if (parseInt(ui.numDrunks.value, 10) !== state.drunks || parseInt(ui.numSteps.value, 10) !== state.steps || state.walksData.length === 0) {
            generateWalks();
            state.currentStep = 0;
        }
        playAnimation();
        if (window.StemLogger) {
            window.StemLogger.logEvent('sim_run', 'basic_random_walk', false, true, {
                dim: state.dim,
                drunks: state.drunks,
                steps: state.steps
            });
        }
    }
});
ui.btnPause.addEventListener('click', () => {
    const wasPlaying = state.isPlaying;
    pauseAnimation();
    if (wasPlaying && window.StemLogger) {
        window.StemLogger.logEvent('sim_pause', 'basic_random_walk', true, false, {
            current_step: state.currentStep
        });
    }
});
ui.btnReset.addEventListener('click', () => {
    resetSimulation();
    if (window.StemLogger) {
        window.StemLogger.logEvent('sim_reset', 'basic_random_walk', 'previous', 'new_seed');
    }
});
ui.dimSelect.addEventListener('change', () => {
    const prevDim = state.dim;
    resetSimulation();
    if (window.StemLogger && prevDim !== state.dim) {
        window.StemLogger.logEvent('param_change', 'basic_dim', prevDim, state.dim);
    }
});

// ==============================================================
// CHẾ ĐỘ 2: MODULE BƯỚC ĐI NGẪU NHIÊN ĐÔ THỊ 2D (MARKOV + MONTE CARLO)
// ==============================================================

const URBAN_L = 21;
const URBAN_CELLS = URBAN_L * URBAN_L; // 441 ô
const URBAN_DIRS = [
    { dx: 0, dy: -1, label: 'Bắc' },   // 0
    { dx: 1, dy: 0, label: 'Đông' },   // 1
    { dx: 0, dy: 1, label: 'Nam' },    // 2
    { dx: -1, dy: 0, label: 'Tây' },   // 3
    { dx: 0, dy: 0, label: 'Đứng yên / Xuất phát' } // 4: d_{-1} = (0,0)
];
const URBAN_NUM_STATES = URBAN_CELLS * 5; // 2.205 trạng thái mở rộng (v, d_{t-1})

const urbanState = {
    initialized: false,
    obstacles: new Uint8Array(URBAN_CELLS), // 1 = Tòa nhà/Tường (thuộc O), 0 = Đường đi (thuộc V)
    pubX: 3, pubY: 10,                      // Quán rượu xuất phát A
    homeX: 17, homeY: 10,                   // Nhà hấp thụ H
    activeTool: 'wall',                     // 'wall' | 'pub' | 'home'
    activeMapPreset: 'utrap',
    activeBehavPreset: 'drunk',

    // Tham số Toán học
    beta: 0.0,                              // Độ tỉnh táo nhớ vị trí nhà β ≥ 0
    gamma: 0.0,                             // Quán tính bước chân γ ≥ 0
    phiMode: 'euclidean',                   // 'euclidean' | 'geodesic'
    lazyReflection: false,                  // false = Chuẩn hóa trên N(v), true = Lazy Neumann

    // Tham số Mô phỏng & Hiển thị
    numWalkers: 60,                         // M ∈ [1, 200] cho animation trực tiếp
    activeEnsembleSize: 60,                 // Có thể là M hoặc 1.000 khi bấm chạy nhanh Monte Carlo
    maxSteps: 300,                          // N ∈ [50, 1000]
    fps: 30,
    currentStep: 0,
    isPlaying: false,
    rafId: null,
    lastStepTimestamp: 0,
    lastPlotRenderTime: 0,

    // Cờ kiểm tra liên thông & Dữ liệu trường thế
    isConnected: true,
    geodesicDist: new Float64Array(URBAN_CELLS),
    euclideanDist: new Float64Array(URBAN_CELLS),
    potentialField: new Float64Array(URBAN_CELLS),
    maxFinitePotential: 1,

    // Bảng chuyển tiếp Markov thưa trên (v, d_{t-1})
    transCount: new Uint8Array(URBAN_NUM_STATES),
    transNextCell: new Int16Array(URBAN_NUM_STATES * 4),
    transNextDir: new Uint8Array(URBAN_NUM_STATES * 4),
    transProb: new Float64Array(URBAN_NUM_STATES * 4),
    transCumProb: new Float64Array(URBAN_NUM_STATES * 4),
    reachableStates: [],

    // Kết quả Lý thuyết Markov chính xác P_home(t) = 1 - e_A^T Q^t 1
    theoryCumProb: new Float64Array(301),
    theoryStepPMF: new Float64Array(301),
    theoryCondMfpt: null,

    // Kết quả Thực nghiệm Monte Carlo
    walkersDisplay: [],                     // Tối đa 200 hạt để vẽ quỹ đạo mượt 60 FPS
    mcArrivedByStep: new Uint32Array(301),  // Số hạt có τ_H ≤ t
    mcHitStepCount: new Uint32Array(301),   // Số hạt chạm đích đúng tại bước t
    mcHitTimes: [],                         // Danh sách các giá trị τ_H hữu hạn ≤ N
    visitCounts: new Uint32Array(URBAN_CELLS), // Lượt ghé thăm tích lũy tới bước hiện tại
    maxVisitCount: 1,

    // Lớp phủ & Tab đồ thị
    showPotential: true,
    showHeatmap: true,
    showTrails: true,
    plotTab: 'prob',                        // 'prob' (Tab A) | 'hist' (Tab B)

    // Vẽ Canvas & Tương tác chuột
    offscreenCanvas: null,
    isPointerDown: false,
    paintWallValue: 1,
    mapDirtyDuringDrag: false,
    dragChangedCells: 0,
    wallsBeforeStroke: 0,
    hoverCellX: -1,
    hoverCellY: -1
};

function countUrbanWalls() {
    let c = 0;
    for (let i = 0; i < URBAN_CELLS; i++) {
        if (urbanState.obstacles[i] === 1) c++;
    }
    return c;
}

function cellIndex(x, y) {
    return y * URBAN_L + x;
}

// --- Chuyển đổi giữa Chế độ 1 (Cơ bản) và Chế độ 2 (Đô thị 2D) ---
function switchSubMode(mode) {
    if (mode === currentSubMode) return;
    const prevMode = currentSubMode;
    currentSubMode = mode;

    const btnBasic = document.getElementById('subModeBasicBtn');
    const btnUrban = document.getElementById('subModeUrbanBtn');
    const basicMain = document.getElementById('basicModeMain');
    const urbanSec = document.getElementById('urbanModeSection');

    if (mode === 'urban') {
        pauseAnimation();
        if (btnBasic) btnBasic.classList.remove('active');
        if (btnUrban) btnUrban.classList.add('active');
        if (basicMain) basicMain.style.display = 'none';
        if (urbanSec) urbanSec.style.display = 'grid';

        if (!urbanState.initialized) {
            initUrbanModule();
        }
        requestAnimationFrame(() => {
            resizeUrbanCanvas();
            renderOffscreenUrbanMap();
            renderUrbanCanvas();
            renderUrbanPlot(true);
            const uPlot = document.getElementById('urbanPlotlyChart');
            if (uPlot) Plotly.Plots.resize(uPlot);
        });
    } else {
        pauseUrbanSim();
        if (btnUrban) btnUrban.classList.remove('active');
        if (btnBasic) btnBasic.classList.add('active');
        if (urbanSec) urbanSec.style.display = 'none';
        if (basicMain) basicMain.style.display = 'grid';

        setTimeout(() => {
            Plotly.Plots.resize(ui.chart);
            Plotly.Plots.resize(ui.distChart);
        }, 50);
    }

    if (window.StemLogger) {
        window.StemLogger.logEvent('view_switch', 'sub_mode', prevMode, mode);
    }
}

// --- 4 Bản đồ mẫu khu phố 2D (Map Presets) ---
function loadMapPresetGeometry(presetName) {
    urbanState.obstacles.fill(0);
    urbanState.activeMapPreset = presetName;

    if (presetName === 'open') {
        // 1. Quảng trường trống (đối chứng chuẩn)
        urbanState.pubX = 3; urbanState.pubY = 10;
        urbanState.homeX = 17; urbanState.homeY = 10;
    }
    else if (presetName === 'utrap') {
        // 2. Bẫy bức tường chữ U (mở miệng về phía A để bẫy cực tiểu cục bộ với Φ_Euc)
        urbanState.pubX = 6; urbanState.pubY = 10;
        urbanState.homeX = 15; urbanState.homeY = 10;

        // Tường đáy chữ U tại x = 12, y = 8..12
        for (let y = 8; y <= 12; y++) {
            urbanState.obstacles[cellIndex(12, y)] = 1;
        }
        // Hai nhánh ngang kéo về phía A (x = 10..12 tại y = 8 và y = 12)
        for (let x = 10; x <= 12; x++) {
            urbanState.obstacles[cellIndex(x, 8)] = 1;
            urbanState.obstacles[cellIndex(x, 12)] = 1;
        }
    }
    else if (presetName === 'deadends') {
        // 3. Khu phố ngõ cụt (Entropic Traps - nhiều nhánh hẻm cụt dọc hai bên trục đường chính y = 10)
        urbanState.pubX = 1; urbanState.pubY = 10;
        urbanState.homeX = 19; urbanState.homeY = 10;

        // Xây khối nhà dày đặc hai bên đường chính y = 10, trừ các hẻm cụt rẽ Bắc/Nam
        for (let y = 1; y <= 19; y++) {
            if (y === 10) continue;
            for (let x = 2; x <= 18; x++) {
                urbanState.obstacles[cellIndex(x, y)] = 1;
            }
        }
        // Khoét các hẻm cụt sâu dọc trục chính và các ngách cụt chữ T ở đáy hẻm
        const deepAlleys = [3, 7, 11, 15];
        const mediumAlleys = [5, 9, 13, 17];

        deepAlleys.forEach((ax) => {
            for (let y = 2; y <= 9; y++) urbanState.obstacles[cellIndex(ax, y)] = 0;
            for (let y = 11; y <= 18; y++) urbanState.obstacles[cellIndex(ax, y)] = 0;
            // Mở ngách chữ T ở cuối hẻm (tăng bẫy entropy)
            urbanState.obstacles[cellIndex(ax - 1, 2)] = 0;
            urbanState.obstacles[cellIndex(ax + 1, 2)] = 0;
            urbanState.obstacles[cellIndex(ax - 1, 18)] = 0;
            urbanState.obstacles[cellIndex(ax + 1, 18)] = 0;
        });

        mediumAlleys.forEach((ax) => {
            for (let y = 4; y <= 9; y++) urbanState.obstacles[cellIndex(ax, y)] = 0;
            for (let y = 11; y <= 16; y++) urbanState.obstacles[cellIndex(ax, y)] = 0;
        });
    }
    else if (presetName === 'blocks') {
        // 4. Khu phố bàn cờ đô thị (các khối tòa nhà chữ nhật có giao lộ)
        urbanState.pubX = 1; urbanState.pubY = 19;
        urbanState.homeX = 19; urbanState.homeY = 1;

        const blockRanges = [
            [2, 5],
            [7, 9],
            [11, 13],
            [15, 18]
        ];
        blockRanges.forEach(([x0, x1]) => {
            blockRanges.forEach(([y0, y1]) => {
                for (let y = y0; y <= y1; y++) {
                    for (let x = x0; x <= x1; x++) {
                        urbanState.obstacles[cellIndex(x, y)] = 1;
                    }
                }
            });
        });
    }

    // Đảm bảo A và H không bao giờ bị đè bởi vật cản
    urbanState.obstacles[cellIndex(urbanState.pubX, urbanState.pubY)] = 0;
    urbanState.obstacles[cellIndex(urbanState.homeX, urbanState.homeY)] = 0;

    updateMapPresetButtonsUI();
}

function updateMapPresetButtonsUI() {
    ['open', 'utrap', 'deadends', 'blocks'].forEach((id) => {
        const btn = document.getElementById(`mapPreset-${id}`);
        if (!btn) return;
        if (urbanState.activeMapPreset === id) btn.classList.add('active');
        else btn.classList.remove('active');
    });
}

function applyMapPreset(presetName) {
    const prevPreset = urbanState.activeMapPreset;
    pauseUrbanSim();
    loadMapPresetGeometry(presetName);
    rebuildUrbanModelAndReset();
    if (window.StemLogger) {
        window.StemLogger.logEvent('preset_load', 'urban_map_preset', prevPreset, presetName, {
            wall_cells: countUrbanWalls()
        });
    }
}

// --- 4 Kịch bản hành vi cài sẵn (Behavior Presets) ---
const BEHAVIOR_PRESETS = {
    drunk: {
        beta: 0.0,
        gamma: 0.0,
        phiMode: null,
        title: 'Tình huống 1 — Ngẫu nhiên hoàn toàn',
        desc: 'Người đi chọn đều giữa các lối rẽ trống ở mỗi ngã tư, không nhớ hướng nhà nên rất dễ đi lòng vòng lâu trong các khu nhiều hẻm cụt.'
    },
    inertia: {
        beta: 0.0,
        gamma: 1.6,
        phiMode: null,
        title: 'Tình huống 2 — Có đà đi thẳng',
        desc: 'Dù không nhớ nhà ở đâu, việc giữ đà bước thẳng giúp hạn chế quay đầu ngược lại và đi dọc các con phố nhanh hơn.'
    },
    crow: {
        beta: 2.2,
        gamma: 0.0,
        phiMode: 'euclidean',
        title: 'Tình huống 3 — Nhắm hướng chim bay',
        desc: 'Người đi cứ tiến thẳng về phía nhà theo đường chim bay. Khi gặp bức tường chữ U chắn ngang, họ dễ bị kẹt ở đáy chữ U nếu không chịu đi vòng.'
    },
    tipsy: {
        beta: 1.2,
        gamma: 1.2,
        phiMode: null,
        title: 'Tình huống 4 — Có định hướng & giữ đà',
        desc: 'Kết hợp cả việc nhớ hướng về nhà lẫn đà bước chân. Hãy thử chuyển giữa "Nhắm thẳng đường chim bay" và "Biết đường vòng qua tường" để so sánh tốc độ về nhà.'
    }
};

function applyBehaviorPreset(presetKey) {
    const preset = BEHAVIOR_PRESETS[presetKey];
    if (!preset) return;

    pauseUrbanSim();
    urbanState.activeBehavPreset = presetKey;
    urbanState.beta = preset.beta;
    urbanState.gamma = preset.gamma;
    if (preset.phiMode) {
        urbanState.phiMode = preset.phiMode;
    }

    // Đồng bộ thanh trượt & nút UI
    const betaSlider = document.getElementById('urbanBeta');
    const gammaSlider = document.getElementById('urbanGamma');
    if (betaSlider) betaSlider.value = urbanState.beta.toFixed(1);
    if (gammaSlider) gammaSlider.value = urbanState.gamma.toFixed(1);
    document.getElementById('urbanBetaVal').innerText = urbanState.beta.toFixed(1);
    document.getElementById('urbanGammaVal').innerText = urbanState.gamma.toFixed(1);

    if (typeof syncAllStemRanges === 'function') syncAllStemRanges();
    updatePotentialSwitchUI();
    updateBehaviorPresetUI(presetKey, preset.title, preset.desc);
    rebuildUrbanModelAndReset();
    if (window.StemLogger) {
        window.StemLogger.logEvent('preset_load', 'urban_behavior_preset', null, presetKey, {
            beta: urbanState.beta,
            gamma: urbanState.gamma,
            phi_mode: urbanState.phiMode
        });
    }
}

function updateBehaviorPresetUI(activeKey, title, desc) {
    ['drunk', 'inertia', 'crow', 'tipsy'].forEach((k) => {
        const btn = document.getElementById(`behavPreset-${k}`);
        if (!btn) return;
        if (k === activeKey) btn.classList.add('active');
        else btn.classList.remove('active');
    });
    if (title) document.getElementById('urbanContextTitle').innerText = title;
    if (desc) document.getElementById('urbanContextDesc').innerText = desc;
}

// --- Công cụ chỉnh sửa bản đồ ---
function setUrbanTool(tool) {
    urbanState.activeTool = tool;
    ['wall', 'pub', 'home'].forEach((t) => {
        const btn = document.getElementById(`urbanTool-${t}`);
        if (!btn) return;
        if (t === tool) btn.classList.add('active');
        else btn.classList.remove('active');
    });

    const badge = document.getElementById('urbanActiveToolBadge');
    if (badge) {
        if (tool === 'wall') badge.innerText = 'Công cụ: Vẽ / xóa tường';
        else if (tool === 'pub') badge.innerText = 'Công cụ: Đặt điểm đi (A)';
        else if (tool === 'home') badge.innerText = 'Công cụ: Đặt đích nhà (H)';
    }
}

function clearUrbanObstacles() {
    const prevWalls = countUrbanWalls();
    pauseUrbanSim();
    urbanState.obstacles.fill(0);
    urbanState.activeMapPreset = null;
    updateMapPresetButtonsUI();
    rebuildUrbanModelAndReset();
    if (window.StemLogger && prevWalls > 0) {
        window.StemLogger.logEvent('map_edit', 'clear_urban_walls', prevWalls, 0, {
            cleared_cells: prevWalls
        });
    }
    showToast('🗑️ Đã xóa toàn bộ vật cản trên khu phố!');
}

function setUrbanPotential(mode) {
    if (urbanState.phiMode === mode) return;
    const prev = urbanState.phiMode;
    pauseUrbanSim();
    urbanState.phiMode = mode;
    updatePotentialSwitchUI();
    rebuildUrbanModelAndReset();
    if (window.StemLogger) {
        window.StemLogger.logEvent('param_change', 'urban_phi_mode', prev, mode);
    }
}

function updatePotentialSwitchUI() {
    const btnEuc = document.getElementById('phiBtn-euclidean');
    const btnGeo = document.getElementById('phiBtn-geodesic');
    if (btnEuc && btnGeo) {
        btnEuc.classList.toggle('active', urbanState.phiMode === 'euclidean');
        btnGeo.classList.toggle('active', urbanState.phiMode === 'geodesic');
    }
}

function toggleUrbanLazyReflection(checked) {
    const prev = urbanState.lazyReflection;
    pauseUrbanSim();
    urbanState.lazyReflection = Boolean(checked);
    rebuildUrbanModelAndReset();
    if (window.StemLogger && prev !== urbanState.lazyReflection) {
        window.StemLogger.logEvent('param_change', 'urban_lazy_reflection', prev, urbanState.lazyReflection);
    }
}

function updateUrbanOverlays() {
    const prevPot = urbanState.showPotential;
    const prevHeat = urbanState.showHeatmap;
    const prevTrails = urbanState.showTrails;
    urbanState.showPotential = document.getElementById('togglePotentialLayer').checked;
    urbanState.showHeatmap = document.getElementById('toggleHeatmapLayer').checked;
    urbanState.showTrails = document.getElementById('toggleTrailsLayer').checked;
    renderOffscreenUrbanMap();
    renderUrbanCanvas();

    if (window.StemLogger) {
        if (prevPot !== urbanState.showPotential) {
            window.StemLogger.logEvent('layer_toggle', 'urban_potential_layer', prevPot, urbanState.showPotential);
        }
        if (prevHeat !== urbanState.showHeatmap) {
            window.StemLogger.logEvent('layer_toggle', 'urban_heatmap_layer', prevHeat, urbanState.showHeatmap);
        }
        if (prevTrails !== urbanState.showTrails) {
            window.StemLogger.logEvent('layer_toggle', 'urban_trails_layer', prevTrails, urbanState.showTrails);
        }
    }
}

// ==============================================================
// TOÁN HỌC CỐT LÕI: BFS TRẮC ĐỊA, MA TRẬN BOLTZMANN & XÍCH MARKOV
// ==============================================================

// 1. Tính khoảng cách BFS d_G(v, H), kiểm tra liên thông A -> H và trường thế Φ(v)
function computeGeodesicAndPotential() {
    const geo = urbanState.geodesicDist;
    const euc = urbanState.euclideanDist;
    const pot = urbanState.potentialField;
    const obs = urbanState.obstacles;

    geo.fill(Infinity);
    const homeIdx = cellIndex(urbanState.homeX, urbanState.homeY);
    const pubIdx = cellIndex(urbanState.pubX, urbanState.pubY);

    // Hàng đợi BFS từ Nhà H trên tập ô đường đi V
    const queue = new Int16Array(URBAN_CELLS);
    let head = 0, tail = 0;
    geo[homeIdx] = 0;
    queue[tail++] = homeIdx;

    while (head < tail) {
        const v = queue[head++];
        const vx = v % URBAN_L;
        const vy = (v / URBAN_L) | 0;
        const nextDist = geo[v] + 1;

        for (let d = 0; d < 4; d++) {
            const ux = vx + URBAN_DIRS[d].dx;
            const uy = vy + URBAN_DIRS[d].dy;
            if (ux < 0 || ux >= URBAN_L || uy < 0 || uy >= URBAN_L) continue;
            const u = uy * URBAN_L + ux;
            if (obs[u] === 1 || geo[u] !== Infinity) continue;
            geo[u] = nextDist;
            queue[tail++] = u;
        }
    }

    // Kiểm tra liên thông giữa A và H
    urbanState.isConnected = Number.isFinite(geo[pubIdx]);

    // Tính khoảng cách Euclidean & hàm thế Φ(v)
    let maxPot = 1e-6;
    for (let y = 0; y < URBAN_L; y++) {
        for (let x = 0; x < URBAN_L; x++) {
            const idx = y * URBAN_L + x;
            euc[idx] = Math.hypot(x - urbanState.homeX, y - urbanState.homeY);
            if (obs[idx] === 1) {
                pot[idx] = Infinity;
            } else {
                pot[idx] = (urbanState.phiMode === 'geodesic') ? geo[idx] : euc[idx];
                if (Number.isFinite(pot[idx]) && pot[idx] > maxPot) {
                    maxPot = pot[idx];
                }
            }
        }
    }
    urbanState.maxFinitePotential = maxPot;

    // Hiển thị/ẩn banner cảnh báo mất liên thông
    const alertBanner = document.getElementById('urbanDisconnectAlert');
    if (alertBanner) {
        alertBanner.classList.toggle('hidden', urbanState.isConnected);
    }
}

// 2. Xây dựng ma trận chuyển trạng thái Boltzmann trên không gian mở rộng (X_t, d_{t-1})
function buildMarkovTransitionTable() {
    const {
        obstacles, potentialField, geodesicDist,
        beta, gamma, phiMode, lazyReflection, homeX, homeY
    } = urbanState;

    const homeIdx = cellIndex(homeX, homeY);
    urbanState.transCount.fill(0);
    urbanState.reachableStates = [];

    if (!urbanState.isConnected) return;

    const candCells = new Int16Array(4);
    const candDirs = new Uint8Array(4);
    const candEtas = new Float64Array(4);
    const candWeights = new Float64Array(4);

    for (let v = 0; v < URBAN_CELLS; v++) {
        // Bỏ qua ô vật cản, ô đích hấp thụ H, hoặc ô bị cô lập khỏi H
        if (obstacles[v] === 1 || v === homeIdx || !Number.isFinite(geodesicDist[v])) {
            continue;
        }

        const vx = v % URBAN_L;
        const vy = (v / URBAN_L) | 0;
        const phiV = potentialField[v];

        for (let prevDir = 0; prevDir < 5; prevDir++) {
            const pdx = URBAN_DIRS[prevDir].dx;
            const pdy = URBAN_DIRS[prevDir].dy;
            const stateId = v * 5 + prevDir;

            let count = 0;
            let maxEta = -Infinity;

            if (!lazyReflection) {
                // MẶC ĐỊNH: Phản xạ chuẩn hóa theo bậc trên tập láng giềng hợp lệ N(v)
                for (let dir = 0; dir < 4; dir++) {
                    const dx = URBAN_DIRS[dir].dx;
                    const dy = URBAN_DIRS[dir].dy;
                    const ux = vx + dx;
                    const uy = vy + dy;
                    if (ux < 0 || ux >= URBAN_L || uy < 0 || uy >= URBAN_L) continue;
                    const u = uy * URBAN_L + ux;
                    if (obstacles[u] === 1) continue;

                    const deltaPhi = phiV - potentialField[u];
                    const dot = dx * pdx + dy * pdy; // +1 (thẳng), 0 (rẽ 90°), -1 (quay đầu 180°)
                    const eta = beta * deltaPhi + gamma * dot;

                    candCells[count] = u;
                    candDirs[count] = dir;
                    candEtas[count] = eta;
                    if (eta > maxEta) maxEta = eta;
                    count++;
                }
            } else {
                // TÙY CHỌN: Lazy Reflection / Biên Neumann (chọn 4 hướng, trúng tường đứng nguyên tại v và reset hướng về 0)
                for (let dir = 0; dir < 4; dir++) {
                    const dx = URBAN_DIRS[dir].dx;
                    const dy = URBAN_DIRS[dir].dy;
                    const ux = vx + dx;
                    const uy = vy + dy;
                    const inBounds = (ux >= 0 && ux < URBAN_L && uy >= 0 && uy < URBAN_L);
                    const isRoad = inBounds && obstacles[uy * URBAN_L + ux] === 0;

                    let phiTarget;
                    if (phiMode === 'euclidean') {
                        // Đường chim bay tính tới ô đích dự kiến kể cả khi bị tường chắn
                        phiTarget = Math.hypot(ux - homeX, uy - homeY);
                    } else {
                        phiTarget = isRoad ? geodesicDist[uy * URBAN_L + ux] : phiV;
                    }

                    const deltaPhi = phiV - phiTarget;
                    const dot = dx * pdx + dy * pdy;
                    const eta = beta * deltaPhi + gamma * dot;

                    candCells[count] = isRoad ? (uy * URBAN_L + ux) : v;
                    candDirs[count] = isRoad ? dir : 4; // Va tường mất đà: reset hướng về (0,0)
                    candEtas[count] = eta;
                    if (eta > maxEta) maxEta = eta;
                    count++;
                }
            }

            if (count === 0) continue;

            // Trick trừ maxEta trước khi lấy Math.exp để khử hoàn toàn tràn số (overflow)
            let sumW = 0;
            for (let k = 0; k < count; k++) {
                const w = Math.exp(candEtas[k] - maxEta);
                candWeights[k] = w;
                sumW += w;
            }

            const base = stateId * 4;
            let cum = 0;
            for (let k = 0; k < count; k++) {
                const p = candWeights[k] / sumW;
                cum += p;
                urbanState.transNextCell[base + k] = candCells[k];
                urbanState.transNextDir[base + k] = candDirs[k];
                urbanState.transProb[base + k] = p;
                urbanState.transCumProb[base + k] = (k === count - 1) ? 1.0 : cum;
            }

            urbanState.transCount[stateId] = count;
            urbanState.reachableStates.push(stateId);
        }
    }
}

// 3. Lan truyền xác suất Markov chính xác: p_{t+1} = p_t * Q, P_home(t) = 1 - e_A^T Q^t 1
function computeExactMarkovTheory() {
    const N = urbanState.maxSteps;
    urbanState.theoryCumProb = new Float64Array(N + 1);
    urbanState.theoryStepPMF = new Float64Array(N + 1);
    urbanState.theoryCondMfpt = null;

    if (!urbanState.isConnected) return;

    const pubIdx = cellIndex(urbanState.pubX, urbanState.pubY);
    const homeIdx = cellIndex(urbanState.homeX, urbanState.homeY);

    if (pubIdx === homeIdx) {
        urbanState.theoryCumProb.fill(1.0);
        urbanState.theoryCondMfpt = 0;
        return;
    }

    let pCurr = new Float64Array(URBAN_NUM_STATES);
    let pNext = new Float64Array(URBAN_NUM_STATES);

    // Tại t = 0: xuất phát tại Quán rượu A với d_{-1} = (0, 0) (chỉ số hướng 4)
    pCurr[pubIdx * 5 + 4] = 1.0;
    urbanState.theoryCumProb[0] = 0.0;

    const states = urbanState.reachableStates;
    const tCount = urbanState.transCount;
    const tNextCell = urbanState.transNextCell;
    const tNextDir = urbanState.transNextDir;
    const tProb = urbanState.transProb;

    let cumAbsorbed = 0.0;
    let weightedHitSum = 0.0;

    for (let t = 1; t <= N; t++) {
        pNext.fill(0.0);
        let hitAtStepT = 0.0;

        for (let i = 0; i < states.length; i++) {
            const s = states[i];
            const ps = pCurr[s];
            if (ps === 0.0) continue;

            const base = s * 4;
            const cnt = tCount[s];
            for (let k = 0; k < cnt; k++) {
                const nc = tNextCell[base + k];
                const probMass = ps * tProb[base + k];
                if (nc === homeIdx) {
                    hitAtStepT += probMass;
                } else {
                    pNext[nc * 5 + tNextDir[base + k]] += probMass;
                }
            }
        }

        urbanState.theoryStepPMF[t] = hitAtStepT;
        cumAbsorbed += hitAtStepT;
        weightedHitSum += t * hitAtStepT;

        // Tính tổng xác suất còn lại trên các trạng thái chuyển tiếp: e_A^T Q^t 1
        let sumTransient = 0.0;
        for (let i = 0; i < states.length; i++) {
            sumTransient += pNext[states[i]];
        }

        // Tránh sai số khử số học ở cả miền P nhỏ lẫn miền P → 1
        const exactP = (sumTransient < 0.5)
            ? Math.max(0.0, Math.min(1.0, 1.0 - sumTransient))
            : Math.max(0.0, Math.min(1.0, cumAbsorbed));
        urbanState.theoryCumProb[t] = exactP;

        const tmp = pCurr;
        pCurr = pNext;
        pNext = tmp;
    }

    if (urbanState.theoryCumProb[N] > 1e-12) {
        urbanState.theoryCondMfpt = weightedHitSum / urbanState.theoryCumProb[N];
    }
}

// 4. Mô phỏng Thực nghiệm Monte Carlo cho M hạt độc lập
function simulateUrbanMonteCarlo(ensembleSize, accumulateFullVisits = false) {
    const N = urbanState.maxSteps;
    urbanState.activeEnsembleSize = ensembleSize;
    urbanState.walkersDisplay = [];
    urbanState.mcArrivedByStep = new Uint32Array(N + 1);
    urbanState.mcHitStepCount = new Uint32Array(N + 1);
    urbanState.mcHitTimes = [];
    urbanState.visitCounts.fill(0);
    urbanState.maxVisitCount = 1;

    if (!urbanState.isConnected) return;

    const pubIdx = cellIndex(urbanState.pubX, urbanState.pubY);
    const homeIdx = cellIndex(urbanState.homeX, urbanState.homeY);
    const displayLimit = Math.min(ensembleSize, 200);

    const tCount = urbanState.transCount;
    const tNextCell = urbanState.transNextCell;
    const tNextDir = urbanState.transNextDir;
    const tCumProb = urbanState.transCumProb;

    for (let m = 0; m < ensembleSize; m++) {
        let cell = pubIdx;
        let dir = 4; // d_{-1} = (0, 0)
        let hitStep = -1;

        const keepDisplay = (m < displayLimit);
        const pathCells = keepDisplay ? new Int16Array(N + 1) : null;
        const pathDirs = keepDisplay ? new Uint8Array(N + 1) : null;

        if (keepDisplay) {
            pathCells[0] = cell;
            pathDirs[0] = dir;
        }
        if (accumulateFullVisits) {
            urbanState.visitCounts[cell]++;
        }

        for (let t = 1; t <= N; t++) {
            if (cell !== homeIdx) {
                const s = cell * 5 + dir;
                const cnt = tCount[s];
                if (cnt > 0) {
                    const base = s * 4;
                    const r = Math.random();
                    let chosen = cnt - 1;
                    for (let k = 0; k < cnt; k++) {
                        if (r <= tCumProb[base + k]) {
                            chosen = k;
                            break;
                        }
                    }
                    cell = tNextCell[base + chosen];
                    dir = tNextDir[base + chosen];

                    if (cell === homeIdx) {
                        hitStep = t;
                        urbanState.mcHitStepCount[t]++;
                        urbanState.mcHitTimes.push(t);
                    } else if (accumulateFullVisits) {
                        urbanState.visitCounts[cell]++;
                    }
                }
            }

            if (keepDisplay) {
                pathCells[t] = cell;
                pathDirs[t] = dir;
            }
        }

        if (keepDisplay) {
            urbanState.walkersDisplay.push({
                cells: pathCells,
                dirs: pathDirs,
                hitStep: hitStep,
                // Độ lệch nhỏ cố định trong ô để các hạt không đè khít lên nhau thành 1 điểm
                jitterX: ((m * 37) % 19 - 9) / 28,
                jitterY: ((m * 53) % 19 - 9) / 28
            });
        }
    }

    // Cộng dồn số hạt đã về nhà P̂_home(t) = (# hạt có τ_H ≤ t) / M
    let runningArrived = 0;
    for (let t = 0; t <= N; t++) {
        runningArrived += urbanState.mcHitStepCount[t];
        urbanState.mcArrivedByStep[t] = runningArrived;
    }

    if (accumulateFullVisits) {
        recomputeMaxVisitCount();
    } else {
        // Khởi tạo mật độ ghé thăm tại t = 0
        urbanState.visitCounts[pubIdx] = urbanState.walkersDisplay.length;
        urbanState.maxVisitCount = Math.max(1, urbanState.walkersDisplay.length);
    }
}

function recomputeMaxVisitCount() {
    let maxV = 1;
    const pubIdx = cellIndex(urbanState.pubX, urbanState.pubY);
    for (let i = 0; i < URBAN_CELLS; i++) {
        // Không để ô xuất phát A làm mờ toàn bộ dải màu nhiệt trên đường đi
        if (i === pubIdx) continue;
        if (urbanState.visitCounts[i] > maxV) maxV = urbanState.visitCounts[i];
    }
    urbanState.maxVisitCount = maxV;
}

// Cộng thêm lượt ghé thăm khi animation tiến từ bước (t - 1) sang bước t
function accumulateVisitsAtStep(stepT) {
    const homeIdx = cellIndex(urbanState.homeX, urbanState.homeY);
    const walkers = urbanState.walkersDisplay;
    for (let i = 0; i < walkers.length; i++) {
        const w = walkers[i];
        if (w.hitStep !== -1 && stepT >= w.hitStep) continue;
        const c = w.cells[stepT];
        if (c !== homeIdx) {
            urbanState.visitCounts[c]++;
        }
    }
    recomputeMaxVisitCount();
}

// ==============================================================
// CẬP NHẬT THANH CÔNG THỨC BOLTZMANN, THẺ KPI & ĐỒ THỊ PLOTLY
// ==============================================================

function updateBoltzmannFormulaAndKPIs() {
    document.getElementById('formulaBetaBadge').innerText = `Xu hướng = ${urbanState.beta.toFixed(1)}`;
    document.getElementById('formulaGammaBadge').innerText = `Đà = ${urbanState.gamma.toFixed(1)}`;
    document.getElementById('formulaPhiBadge').innerText = (urbanState.phiMode === 'geodesic')
        ? 'Biết đường vòng'
        : 'Đường chim bay';
    document.getElementById('formulaBoundaryBadge').innerText = urbanState.lazyReflection
        ? 'Đụng tường đứng lại'
        : 'Chỉ rẽ lối trống';

    const N = urbanState.maxSteps;
    const t = Math.min(urbanState.currentStep, N);
    const M = urbanState.activeEnsembleSize;

    document.getElementById('urbanStepText').innerText = t;
    document.getElementById('urbanStepTotal').innerText = N;
    document.getElementById('urbanEnsembleBadge').innerText = `${M} người đi`;

    const pubIdx = cellIndex(urbanState.pubX, urbanState.pubY);
    const dGeoAH = urbanState.geodesicDist[pubIdx];
    const dEucAH = urbanState.euclideanDist[pubIdx];

    const kpiShort = document.getElementById('kpiShortestPath');
    const kpiShortSub = document.getElementById('kpiShortestSub');
    if (!urbanState.isConnected) {
        kpiShort.innerText = 'Bị chắn kín';
        kpiShortSub.innerText = `Khoảng cách thẳng: ${dEucAH.toFixed(1)} ô`;
        document.getElementById('kpiEmpProb').innerText = '--';
        document.getElementById('kpiEmpSub').innerText = 'Lối đi đang bị tường chặn';
        document.getElementById('kpiTheoryProb').innerText = '--';
        document.getElementById('kpiTheorySub').innerText = 'Chưa có lối thông tới H';
        document.getElementById('kpiMfpt').innerText = '--';
        document.getElementById('kpiMfptSub').innerText = 'Chưa có đường tới H';
        return;
    }

    kpiShort.innerText = `${dGeoAH} bước`;
    kpiShortSub.innerText = `Khoảng cách thẳng: ${dEucAH.toFixed(1)} ô`;

    const arrivedCount = urbanState.mcArrivedByStep[t] || 0;
    const empProbPct = (arrivedCount / M) * 100;
    document.getElementById('kpiEmpProb').innerText = `${empProbPct.toFixed(1)}%`;
    document.getElementById('kpiEmpSub').innerText = `${arrivedCount} / ${M} người đã tới đích`;

    const thNowPct = (urbanState.theoryCumProb[t] || 0) * 100;
    const thEndPct = (urbanState.theoryCumProb[N] || 0) * 100;
    document.getElementById('kpiTheoryProb').innerText = `${thNowPct.toFixed(1)}%`;
    document.getElementById('kpiTheorySub').innerText = `Sau ${N} bước: ${thEndPct.toFixed(1)}%`;

    let sumTau = 0;
    let countTau = 0;
    for (let s = 1; s <= t; s++) {
        const c = urbanState.mcHitStepCount[s];
        if (c > 0) {
            sumTau += s * c;
            countTau += c;
        }
    }
    const kpiMfpt = document.getElementById('kpiMfpt');
    const kpiMfptSub = document.getElementById('kpiMfptSub');
    if (countTau > 0) {
        const meanTau = sumTau / countTau;
        kpiMfpt.innerText = `${meanTau.toFixed(1)} bước`;
    } else {
        kpiMfpt.innerText = '--';
    }

    if (urbanState.theoryCondMfpt !== null) {
        kpiMfptSub.innerText = `Trung bình dự kiến: ${urbanState.theoryCondMfpt.toFixed(1)} bước`;
    } else {
        kpiMfptSub.innerText = `Trung bình dự kiến: --`;
    }
}

function switchUrbanPlotTab(tab) {
    if (urbanState.plotTab === tab) return;
    const prev = urbanState.plotTab;
    urbanState.plotTab = tab;
    document.getElementById('urbanTabProbBtn').classList.toggle('active', tab === 'prob');
    document.getElementById('urbanTabHistBtn').classList.toggle('active', tab === 'hist');
    renderUrbanPlot(true);
    if (window.StemLogger) {
        window.StemLogger.logEvent('view_switch', 'urban_plot_tab', prev, tab);
    }
}

function renderUrbanPlot(force = false) {
    const now = performance.now();
    if (!force && (now - urbanState.lastPlotRenderTime < 75)) return;
    urbanState.lastPlotRenderTime = now;

    const plotEl = document.getElementById('urbanPlotlyChart');
    if (!plotEl) return;

    const N = urbanState.maxSteps;
    const curT = Math.min(urbanState.currentStep, N);
    const M = urbanState.activeEnsembleSize;
    const pal = typeof getStemPlotColors === 'function'
        ? getStemPlotColors()
        : { text: '#14171f', muted: '#6c7587', grid: '#e3e7ef', zero: '#9aa3b5', accent: '#1d4ed8', success: '#15803d', tooltipBg: 'rgba(255,255,255,0.95)' };
    const bg = 'rgba(0,0,0,0)';
    const gridCol = pal.grid;

    if (!urbanState.isConnected) {
        Plotly.react(plotEl, [], {
            paper_bgcolor: bg, plot_bgcolor: bg,
            font: { color: pal.muted, family: 'Inter', size: 12 },
            title: { text: 'Lối đi A → H đang bị chắn kín', font: { size: 14, color: '#dc2626' } },
            xaxis: { visible: false }, yaxis: { visible: false },
            margin: { l: 40, r: 20, t: 50, b: 40 }
        }, { responsive: true, displayModeBar: false });
        return;
    }

    if (urbanState.plotTab === 'prob') {
        const xFull = new Array(N + 1);
        const yTheory = new Array(N + 1);
        for (let s = 0; s <= N; s++) {
            xFull[s] = s;
            yTheory[s] = urbanState.theoryCumProb[s];
        }

        const xEmp = new Array(curT + 1);
        const yEmp = new Array(curT + 1);
        for (let s = 0; s <= curT; s++) {
            xEmp[s] = s;
            yEmp[s] = urbanState.mcArrivedByStep[s] / M;
        }

        const traces = [
            {
                x: xFull,
                y: yTheory,
                mode: 'lines',
                name: 'Xu hướng trung bình',
                line: { color: pal.success, width: 2.2, dash: 'dash' },
                hovertemplate: 'Bước %{x}<br>Dự kiến: %{y:.1%}<extra></extra>'
            },
            {
                x: xEmp,
                y: yEmp,
                mode: 'lines',
                name: `Thực tế (${M} người)`,
                line: { color: pal.accent, width: 2.4 },
                fill: 'tozeroy',
                fillcolor: 'rgba(37, 99, 235, 0.08)',
                hovertemplate: 'Bước %{x}<br>Thực tế: %{y:.1%}<extra></extra>'
            },
            {
                x: [curT],
                y: [yEmp[curT]],
                mode: 'markers',
                showlegend: false,
                marker: { size: 8, color: '#d97706', line: { color: '#ffffff', width: 1.5 } },
                hoverinfo: 'skip'
            }
        ];

        const layout = {
            paper_bgcolor: bg,
            plot_bgcolor: bg,
            font: { color: pal.text, family: 'Inter', size: 11 },
            title: { text: 'Tỉ lệ người đã về đến nhà theo số bước', font: { size: 13, color: pal.text } },
            margin: { l: 46, r: 16, t: 42, b: 42 },
            xaxis: { title: 'Số bước đi', range: [0, N], gridcolor: gridCol, zerolinecolor: pal.zero },
            yaxis: { title: 'Tỉ lệ về nhà', range: [0, 1.04], gridcolor: gridCol, zerolinecolor: pal.zero },
            legend: { orientation: 'h', x: 0, y: 1.13, font: { size: 10.5 } },
            uirevision: 'urban-prob',
            transition: { duration: 0 }
        };

        Plotly.react(plotEl, traces, layout, { responsive: true, displayModeBar: false });
    } else {
        const observedHits = [];
        let sumHits = 0;
        for (let i = 0; i < urbanState.mcHitTimes.length; i++) {
            const tau = urbanState.mcHitTimes[i];
            if (tau <= curT) {
                observedHits.push(tau);
                sumHits += tau;
            }
        }

        const xTheoryT = [];
        const yTheoryCount = [];
        const binSize = Math.max(2, Math.round(N / 25));
        for (let bStart = 1; bStart <= N; bStart += binSize) {
            const bEnd = Math.min(N, bStart + binSize - 1);
            let mass = 0;
            for (let s = bStart; s <= bEnd; s++) mass += urbanState.theoryStepPMF[s];
            xTheoryT.push((bStart + bEnd) / 2);
            yTheoryCount.push(mass * M);
        }

        const traces = [
            {
                x: observedHits,
                type: 'histogram',
                name: `Số người về nhà (${observedHits.length}/${M})`,
                xbins: { start: 0.5, end: N + 0.5, size: binSize },
                marker: {
                    color: 'rgba(37, 99, 235, 0.52)',
                    line: { color: pal.accent, width: 1 }
                },
                hovertemplate: 'Khoảng bước: %{x}<br>Số người: %{y}<extra></extra>'
            },
            {
                x: xTheoryT,
                y: yTheoryCount,
                mode: 'lines',
                name: 'Dự kiến trung bình',
                line: { color: pal.success, width: 2.0, dash: 'dot', shape: 'spline' },
                hovertemplate: 'Bước ~%{x:.0f}<br>Dự kiến: %{y:.1f} người<extra></extra>'
            }
        ];

        const shapes = [];
        const annotations = [];
        if (observedHits.length > 0) {
            const meanTau = sumHits / observedHits.length;
            shapes.push({
                type: 'line',
                x0: meanTau, x1: meanTau,
                y0: 0, y1: 1,
                yref: 'paper',
                line: { color: '#d97706', width: 2.2, dash: 'dash' }
            });
            annotations.push({
                x: meanTau,
                y: 0.96,
                yref: 'paper',
                text: `TB = ${meanTau.toFixed(1)} bước`,
                showarrow: false,
                font: { color: pal.text, size: 11, family: 'Inter' },
                bgcolor: pal.tooltipBg,
                bordercolor: '#d97706',
                borderpad: 3
            });
        }

        const layout = {
            paper_bgcolor: bg,
            plot_bgcolor: bg,
            font: { color: pal.text, family: 'Inter', size: 11 },
            title: { text: 'Phân bố số bước cần thiết để về đến nhà', font: { size: 13, color: pal.text } },
            margin: { l: 46, r: 16, t: 42, b: 42 },
            xaxis: { title: 'Số bước đi tới khi chạm đích', range: [0, N], gridcolor: gridCol },
            yaxis: { title: 'Số người', gridcolor: gridCol },
            legend: { orientation: 'h', x: 0, y: 1.13, font: { size: 10.5 } },
            shapes: shapes,
            annotations: annotations,
            bargap: 0.08,
            uirevision: 'urban-hist',
            transition: { duration: 0 }
        };

        Plotly.react(plotEl, traces, layout, { responsive: true, displayModeBar: false });
    }
}

// ==============================================================
// DỰNG HÌNH CANVAS 2D HIỆU NĂNG CAO (60 FPS + OFFSCREEN CACHE)
// ==============================================================

function resizeUrbanCanvas() {
    const canvas = document.getElementById('urbanCanvas');
    if (!canvas) return;
    const rect = canvas.parentElement.getBoundingClientRect();
    const cssSize = Math.max(300, Math.floor(rect.width));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const targetPx = Math.floor(cssSize * dpr);

    if (canvas.width !== targetPx || canvas.height !== targetPx) {
        canvas.width = targetPx;
        canvas.height = targetPx;
    }

    if (!urbanState.offscreenCanvas) {
        urbanState.offscreenCanvas = document.createElement('canvas');
    }
    if (urbanState.offscreenCanvas.width !== targetPx || urbanState.offscreenCanvas.height !== targetPx) {
        urbanState.offscreenCanvas.width = targetPx;
        urbanState.offscreenCanvas.height = targetPx;
        renderOffscreenUrbanMap();
    }
}

// Màu trường thế Φ(v): xanh ngọc thấp ở gần H → chàm tím → đỏ sẫm ở xa H
function potentialColorRGBA(normVal) {
    const t = Math.max(0, Math.min(1, normVal));
    const r = Math.round(16 + 75 * Math.pow(t, 1.25));
    const g = Math.round(135 * (1 - 0.72 * t) + 18);
    const b = Math.round(125 * (1 - 0.35 * t) + 65 * Math.sin(Math.PI * t));
    return `rgba(${r}, ${g}, ${b}, 0.36)`;
}

// Render lớp nền tĩnh (đường phố, trường thế Φ(v), tòa nhà 3D giả lập) lên Offscreen Canvas
function renderOffscreenUrbanMap() {
    const off = urbanState.offscreenCanvas;
    if (!off) return;
    const ctx = off.getContext('2d');
    const W = off.width;
    const cellPx = W / URBAN_L;

    ctx.clearRect(0, 0, W, W);
    ctx.fillStyle = '#090e1a';
    ctx.fillRect(0, 0, W, W);

    const obs = urbanState.obstacles;
    const pot = urbanState.potentialField;
    const geo = urbanState.geodesicDist;
    const maxPot = urbanState.maxFinitePotential || 1;

    // 1. Vẽ ô đường đi & lớp màu trường thế Φ(v)
    for (let y = 0; y < URBAN_L; y++) {
        for (let x = 0; x < URBAN_L; x++) {
            const idx = y * URBAN_L + x;
            const px = x * cellPx;
            const py = y * cellPx;

            if (obs[idx] === 0) {
                if (!Number.isFinite(geo[idx])) {
                    // Ô bị cô lập hoàn toàn khỏi Nhà H
                    ctx.fillStyle = 'rgba(30, 41, 59, 0.55)';
                    ctx.fillRect(px, py, cellPx, cellPx);
                } else if (urbanState.showPotential && Number.isFinite(pot[idx])) {
                    ctx.fillStyle = potentialColorRGBA(pot[idx] / maxPot);
                    ctx.fillRect(px, py, cellPx, cellPx);
                }
            }
        }
    }

    // 2. Vẽ đường kẻ lưới khu phố mảnh
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.11)';
    ctx.lineWidth = Math.max(1, cellPx * 0.03);
    ctx.beginPath();
    for (let i = 0; i <= URBAN_L; i++) {
        const pos = i * cellPx;
        ctx.moveTo(pos, 0); ctx.lineTo(pos, W);
        ctx.moveTo(0, pos); ctx.lineTo(W, pos);
    }
    ctx.stroke();

    // 3. Vẽ các khối Tòa nhà / Vật cản với hiệu ứng mái nổi 3D
    const pad = cellPx * 0.06;
    for (let y = 0; y < URBAN_L; y++) {
        for (let x = 0; x < URBAN_L; x++) {
            const idx = y * URBAN_L + x;
            if (obs[idx] !== 1) continue;

            const px = x * cellPx;
            const py = y * cellPx;

            // Chân khối nhà
            ctx.fillStyle = '#1e293b';
            ctx.fillRect(px + 0.5, py + 0.5, cellPx - 1, cellPx - 1);

            // Mái tòa nhà sáng hơn
            ctx.fillStyle = '#334155';
            ctx.fillRect(px + pad, py + pad, cellPx - pad * 2.2, cellPx - pad * 2.2);

            // Viền sáng cạnh trên-trái tạo chiều sâu đô thị
            ctx.strokeStyle = 'rgba(148, 163, 184, 0.38)';
            ctx.lineWidth = Math.max(1, cellPx * 0.04);
            ctx.strokeRect(px + pad, py + pad, cellPx - pad * 2.2, cellPx - pad * 2.2);

            // Ô cửa sổ trang trí nhỏ
            if (cellPx >= 18) {
                ctx.fillStyle = 'rgba(251, 191, 36, 0.22)';
                const wSize = cellPx * 0.13;
                ctx.fillRect(px + cellPx * 0.24, py + cellPx * 0.24, wSize, wSize);
                ctx.fillRect(px + cellPx * 0.54, py + cellPx * 0.54, wSize, wSize);
            }
        }
    }
}

// Render khung hình động 60 FPS trên Canvas chính
function renderUrbanCanvas() {
    const canvas = document.getElementById('urbanCanvas');
    if (!canvas) return;
    if (!urbanState.offscreenCanvas) {
        resizeUrbanCanvas();
        renderOffscreenUrbanMap();
    }

    const ctx = canvas.getContext('2d');
    const W = canvas.width;
    const cellPx = W / URBAN_L;
    const curT = Math.min(urbanState.currentStep, urbanState.maxSteps);
    const homeIdx = cellIndex(urbanState.homeX, urbanState.homeY);

    // 1. Blit nền khu phố từ Offscreen Canvas
    ctx.drawImage(urbanState.offscreenCanvas, 0, 0);

    // 2. Bản đồ nhiệt mật độ ghé thăm (Visit Heatmap)
    if (urbanState.showHeatmap && curT > 0) {
        const visits = urbanState.visitCounts;
        const logMax = Math.log1p(urbanState.maxVisitCount);
        if (logMax > 0) {
            for (let y = 0; y < URBAN_L; y++) {
                for (let x = 0; x < URBAN_L; x++) {
                    const idx = y * URBAN_L + x;
                    const vCount = visits[idx];
                    if (vCount === 0 || urbanState.obstacles[idx] === 1) continue;

                    const intensity = Math.min(1, Math.log1p(vCount) / logMax);
                    const r = 251;
                    const g = Math.round(191 - 135 * intensity);
                    const b = Math.round(36 + 70 * intensity);
                    const alpha = 0.12 + 0.52 * intensity;
                    ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${alpha.toFixed(3)})`;
                    ctx.fillRect(x * cellPx + 1, y * cellPx + 1, cellPx - 2, cellPx - 2);
                }
            }
        }
    }

    // 3. Vẽ Quỹ đạo mờ gần nhất của các hạt đang hiển thị
    const walkers = urbanState.walkersDisplay;
    if (urbanState.showTrails && curT > 0 && walkers.length > 0) {
        const tailLen = 16;
        ctx.lineWidth = Math.max(1.2, cellPx * 0.055);
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.24)';
        ctx.beginPath();

        for (let i = 0; i < walkers.length; i++) {
            const w = walkers[i];
            const endStep = (w.hitStep !== -1 && w.hitStep < curT) ? w.hitStep : curT;
            if (w.hitStep !== -1 && curT - w.hitStep > 8) continue; // Làm mờ quỹ đạo hạt đã về nhà lâu

            const startStep = Math.max(0, endStep - tailLen);
            if (endStep <= startStep) continue;

            const c0 = w.cells[startStep];
            ctx.moveTo(
                ((c0 % URBAN_L) + 0.5 + w.jitterX * 0.6) * cellPx,
                (((c0 / URBAN_L) | 0) + 0.5 + w.jitterY * 0.6) * cellPx
            );
            for (let s = startStep + 1; s <= endStep; s++) {
                const cs = w.cells[s];
                const jScale = (cs === homeIdx) ? 0 : 0.6;
                ctx.lineTo(
                    ((cs % URBAN_L) + 0.5 + w.jitterX * jScale) * cellPx,
                    (((cs / URBAN_L) | 0) + 0.5 + w.jitterY * jScale) * cellPx
                );
            }
        }
        ctx.stroke();
    }

    // 4. Đánh dấu ô Quán rượu A (🍻) và ô Nhà hấp thụ H (🏠)
    drawSpecialTile(ctx, urbanState.pubX, urbanState.pubY, cellPx, '#f59e0b', 'rgba(245, 158, 11, 0.25)', '🍻', 'A');
    drawSpecialTile(ctx, urbanState.homeX, urbanState.homeY, cellPx, '#10b981', 'rgba(16, 185, 129, 0.28)', '🏠', 'H');

    // 5. Vẽ các hạt đang di chuyển & Hiệu ứng lóe sáng khi chạm đích H
    const dotRadius = Math.max(2.6, cellPx * 0.14);
    const homeCx = (urbanState.homeX + 0.5) * cellPx;
    const homeCy = (urbanState.homeY + 0.5) * cellPx;

    for (let i = 0; i < walkers.length; i++) {
        const w = walkers[i];

        // Hiệu ứng vòng sóng ngọc bích khi hạt vừa về tới Nhà H
        if (w.hitStep !== -1 && curT >= w.hitStep) {
            const age = curT - w.hitStep;
            if (age <= 8) {
                const prog = age / 8;
                const ringR = cellPx * (0.28 + 0.65 * prog);
                ctx.strokeStyle = `rgba(52, 211, 153, ${(0.85 * (1 - prog)).toFixed(3)})`;
                ctx.lineWidth = Math.max(1.5, cellPx * 0.08 * (1 - prog * 0.5));
                ctx.beginPath();
                ctx.arc(homeCx, homeCy, ringR, 0, Math.PI * 2);
                ctx.stroke();
            }
            continue;
        }

        const c = w.cells[curT];
        const dir = w.dirs[curT];
        const cx = ((c % URBAN_L) + 0.5 + w.jitterX) * cellPx;
        const cy = (((c / URBAN_L) | 0) + 0.5 + w.jitterY) * cellPx;

        // Vẽ vệt mũi hướng d_{t-1} nếu có quán tính hoặc đã bước đi
        if (dir < 4) {
            const ux = URBAN_DIRS[dir].dx;
            const uy = URBAN_DIRS[dir].dy;
            ctx.strokeStyle = 'rgba(253, 224, 71, 0.85)';
            ctx.lineWidth = Math.max(1.2, cellPx * 0.055);
            ctx.beginPath();
            ctx.moveTo(cx, cy);
            ctx.lineTo(cx + ux * dotRadius * 1.65, cy + uy * dotRadius * 1.65);
            ctx.stroke();
        }

        ctx.fillStyle = '#38bdf8';
        ctx.beginPath();
        ctx.arc(cx, cy, dotRadius, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = Math.max(0.8, cellPx * 0.03);
        ctx.stroke();
    }

    // 6. Highlight ô đang rê chuột trên lưới
    if (urbanState.hoverCellX >= 0 && urbanState.hoverCellY >= 0) {
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.7)';
        ctx.lineWidth = Math.max(1.5, cellPx * 0.06);
        ctx.strokeRect(
            urbanState.hoverCellX * cellPx + 1,
            urbanState.hoverCellY * cellPx + 1,
            cellPx - 2,
            cellPx - 2
        );
    }
}

function drawSpecialTile(ctx, gx, gy, cellPx, strokeColor, fillBg, emoji, tag) {
    const px = gx * cellPx;
    const py = gy * cellPx;

    ctx.fillStyle = fillBg;
    ctx.fillRect(px + 1, py + 1, cellPx - 2, cellPx - 2);

    ctx.strokeStyle = strokeColor;
    ctx.lineWidth = Math.max(2, cellPx * 0.08);
    ctx.strokeRect(px + 1.5, py + 1.5, cellPx - 3, cellPx - 3);

    ctx.font = `${Math.max(11, Math.floor(cellPx * 0.56))}px "Segoe UI Emoji", "Apple Color Emoji", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(emoji, px + cellPx * 0.5, py + cellPx * 0.52);

    if (cellPx >= 20) {
        ctx.font = `bold ${Math.max(8, Math.floor(cellPx * 0.24))}px Inter, sans-serif`;
        ctx.fillStyle = '#ffffff';
        ctx.fillText(tag, px + cellPx * 0.82, py + cellPx * 0.22);
    }
}

// ==============================================================
// ĐIỀU KHIỂN VÒNG LẶP ANIMATION ĐÔ THỊ 2D & SỰ KIỆN TƯƠNG TÁC
// ==============================================================

function rebuildUrbanModelAndReset(ensembleOverride = null) {
    pauseUrbanSim();
    urbanState.numWalkers = parseInt(document.getElementById('urbanNumWalkers').value);
    urbanState.maxSteps = parseInt(document.getElementById('urbanMaxSteps').value);
    urbanState.fps = parseInt(document.getElementById('urbanSpeed').value);

    computeGeodesicAndPotential();
    buildMarkovTransitionTable();
    computeExactMarkovTheory();

    const targetM = ensembleOverride || urbanState.numWalkers;
    const fullVisits = (ensembleOverride !== null);
    simulateUrbanMonteCarlo(targetM, fullVisits);

    urbanState.currentStep = fullVisits ? urbanState.maxSteps : 0;

    renderOffscreenUrbanMap();
    renderUrbanCanvas();
    updateBoltzmannFormulaAndKPIs();
    renderUrbanPlot(true);
}

function urbanAnimationLoop(timestamp) {
    if (!urbanState.isPlaying) return;
    if (window.StemLogger) window.StemLogger.tickFrame();

    const intervalMs = 1000 / Math.max(1, urbanState.fps);
    if (!urbanState.lastStepTimestamp) {
        urbanState.lastStepTimestamp = timestamp;
    }

    const elapsed = timestamp - urbanState.lastStepTimestamp;
    if (elapsed >= intervalMs) {
        // Bù bước nếu FPS cao để giữ tiến độ thời gian mượt
        const stepsToAdvance = Math.min(3, Math.max(1, Math.floor(elapsed / intervalMs)));
        urbanState.lastStepTimestamp = timestamp - (elapsed % intervalMs);

        for (let k = 0; k < stepsToAdvance; k++) {
            if (urbanState.currentStep < urbanState.maxSteps) {
                urbanState.currentStep++;
                accumulateVisitsAtStep(urbanState.currentStep);
            }
        }

        renderUrbanCanvas();
        updateBoltzmannFormulaAndKPIs();
        const reachedEnd = (urbanState.currentStep >= urbanState.maxSteps);
        renderUrbanPlot(reachedEnd);

        if (reachedEnd) {
            pauseUrbanSim();
            return;
        }
    }

    urbanState.rafId = requestAnimationFrame(urbanAnimationLoop);
}

function playUrbanSim() {
    computeGeodesicAndPotential();
    if (!urbanState.isConnected) {
        showToast('🚧 Lối đi từ Quán rượu (A) tới Nhà (H) đang bị tường chắn kín! Hãy mở lối đi trước khi chạy.');
        return;
    }

    // Nếu trước đó đang ở kết quả cuối N (hoặc sau khi chạy nhanh 1.000 hạt), đặt lại về bước 0 với M hạt
    if (urbanState.currentStep >= urbanState.maxSteps || urbanState.activeEnsembleSize !== urbanState.numWalkers) {
        simulateUrbanMonteCarlo(urbanState.numWalkers, false);
        urbanState.currentStep = 0;
        updateBoltzmannFormulaAndKPIs();
        renderUrbanPlot(true);
    }

    urbanState.isPlaying = true;
    urbanState.lastStepTimestamp = 0;
    document.getElementById('btnUrbanPlay').classList.add('opacity-50', 'cursor-not-allowed');
    document.getElementById('btnUrbanPause').classList.remove('opacity-50', 'cursor-not-allowed');

    if (urbanState.rafId) cancelAnimationFrame(urbanState.rafId);
    urbanState.rafId = requestAnimationFrame(urbanAnimationLoop);

    if (window.StemLogger) {
        window.StemLogger.logEvent('sim_run', 'urban_random_walk', false, true, {
            walkers: urbanState.numWalkers,
            max_steps: urbanState.maxSteps
        });
    }
}

function pauseUrbanSim(fromUser = false) {
    const wasPlaying = urbanState.isPlaying;
    urbanState.isPlaying = false;
    if (urbanState.rafId) {
        cancelAnimationFrame(urbanState.rafId);
        urbanState.rafId = null;
    }
    const btnP = document.getElementById('btnUrbanPlay');
    const btnS = document.getElementById('btnUrbanPause');
    if (btnP) btnP.classList.remove('opacity-50', 'cursor-not-allowed');
    if (btnS) btnS.classList.add('opacity-50', 'cursor-not-allowed');

    if (fromUser && wasPlaying && window.StemLogger) {
        window.StemLogger.logEvent('sim_pause', 'urban_random_walk', true, false, {
            current_step: urbanState.currentStep
        });
    }
}

function resetUrbanSim() {
    rebuildUrbanModelAndReset(null);
    if (!quizSubmitted && Object.keys(userAnswers).length === 0) {
        shuffleQuizQuestions();
        renderQuizCards();
        if (window.StemLogger) window.StemLogger.syncQuizStructure(quizQuestions);
    }
    if (window.StemLogger) {
        window.StemLogger.logEvent('sim_reset', 'urban_random_walk', 'previous', 'new_seed');
    }
}

function runFastMonteCarlo1000() {
    computeGeodesicAndPotential();
    if (!urbanState.isConnected) {
        showToast('🚧 Không thể chạy Monte Carlo: đường từ Quán rượu (A) đến Nhà (H) đang bị chắn kín!');
        return;
    }
    rebuildUrbanModelAndReset(1000);
    if (window.StemLogger) {
        window.StemLogger.logEvent('mc_batch_run', 'urban_fast_mc_1000', urbanState.numWalkers, 1000, {
            ensemble_size: 1000,
            emp_home_prob: Number(((urbanState.mcArrivedByStep[urbanState.maxSteps] || 0) / 1000).toFixed(4)),
            theory_home_prob: Number((urbanState.theoryCumProb[urbanState.maxSteps] || 0).toFixed(4))
        });
    }
    showToast('⚡ Đã hoàn tất Monte Carlo 1.000 hạt độc lập và đối chiếu với nghiệm Markov chính xác!');
}

// --- Xử lý chuột / cảm ứng chỉnh sửa bản đồ khu phố trên Canvas ---
function getGridCoordsFromPointer(evt, canvas) {
    const rect = canvas.getBoundingClientRect();
    const relX = (evt.clientX - rect.left) / rect.width;
    const relY = (evt.clientY - rect.top) / rect.height;
    const gx = Math.floor(relX * URBAN_L);
    const gy = Math.floor(relY * URBAN_L);
    if (gx < 0 || gx >= URBAN_L || gy < 0 || gy >= URBAN_L) return null;
    return { gx, gy, px: evt.clientX - rect.left, py: evt.clientY - rect.top, wrapW: rect.width };
}

function updateCanvasHoverTooltip(info) {
    const tip = document.getElementById('urbanCanvasTooltip');
    if (!tip) return;
    if (!info) {
        tip.classList.add('hidden');
        return;
    }

    const { gx, gy, px, py, wrapW } = info;
    const idx = cellIndex(gx, gy);
    let role = 'Đường đi';
    if (gx === urbanState.pubX && gy === urbanState.pubY) role = '🍻 Quán rượu (A)';
    else if (gx === urbanState.homeX && gy === urbanState.homeY) role = '🏠 Nhà đích (H)';
    else if (urbanState.obstacles[idx] === 1) role = '🧱 Tòa nhà';

    const dG = urbanState.geodesicDist[idx];
    const phi = urbanState.potentialField[idx];
    const visits = urbanState.visitCounts[idx];

    const dGStr = Number.isFinite(dG) ? `${dG} ô` : 'Bị chắn';
    tip.innerHTML = `<b>Ô (${gx}, ${gy})</b> • ${role} • Cách nhà: ${dGStr} • Đã qua: ${visits} lượt`;
    tip.classList.remove('hidden');

    const leftPos = (px > wrapW * 0.55) ? Math.max(6, px - tip.offsetWidth - 12) : (px + 12);
    const topPos = Math.max(6, py - 34);
    tip.style.left = `${leftPos}px`;
    tip.style.top = `${topPos}px`;
}

function applyCanvasEditAtCell(gx, gy, isInitialClick) {
    const idx = cellIndex(gx, gy);

    if (urbanState.activeTool === 'wall') {
        if ((gx === urbanState.pubX && gy === urbanState.pubY) ||
            (gx === urbanState.homeX && gy === urbanState.homeY)) {
            if (isInitialClick) {
                showToast('⚠️ Không thể xây tòa nhà đè lên Quán rượu (A) hoặc Nhà (H)!');
            }
            return;
        }

        if (isInitialClick) {
            urbanState.paintWallValue = urbanState.obstacles[idx] === 1 ? 0 : 1;
        }
        if (urbanState.obstacles[idx] !== urbanState.paintWallValue) {
            pauseUrbanSim();
            urbanState.obstacles[idx] = urbanState.paintWallValue;
            urbanState.activeMapPreset = null;
            updateMapPresetButtonsUI();
            urbanState.mapDirtyDuringDrag = true;
            urbanState.dragChangedCells += 1;

            computeGeodesicAndPotential();
            renderOffscreenUrbanMap();
            renderUrbanCanvas();
        }
    }
    else if (urbanState.activeTool === 'pub' && isInitialClick) {
        if (gx === urbanState.homeX && gy === urbanState.homeY) {
            showToast('⚠️ Quán rượu (A) không được trùng vị trí với Nhà (H)!');
            return;
        }
        const prevPub = { x: urbanState.pubX, y: urbanState.pubY };
        pauseUrbanSim();
        urbanState.obstacles[idx] = 0;
        urbanState.pubX = gx;
        urbanState.pubY = gy;
        urbanState.activeMapPreset = null;
        updateMapPresetButtonsUI();
        rebuildUrbanModelAndReset();
        if (window.StemLogger && (prevPub.x !== gx || prevPub.y !== gy)) {
            window.StemLogger.logEvent('map_edit', 'urban_pub_pos', prevPub, { x: gx, y: gy });
        }
    }
    else if (urbanState.activeTool === 'home' && isInitialClick) {
        if (gx === urbanState.pubX && gy === urbanState.pubY) {
            showToast('⚠️ Nhà (H) không được trùng vị trí với Quán rượu (A)!');
            return;
        }
        const prevHome = { x: urbanState.homeX, y: urbanState.homeY };
        pauseUrbanSim();
        urbanState.obstacles[idx] = 0;
        urbanState.homeX = gx;
        urbanState.homeY = gy;
        urbanState.activeMapPreset = null;
        updateMapPresetButtonsUI();
        rebuildUrbanModelAndReset();
        if (window.StemLogger && (prevHome.x !== gx || prevHome.y !== gy)) {
            window.StemLogger.logEvent('map_edit', 'urban_home_pos', prevHome, { x: gx, y: gy });
        }
    }
}

function initUrbanModule() {
    urbanState.initialized = true;

    // Nạp bản đồ mẫu mặc định (Bẫy bức tường chữ U) & Kịch bản 1
    loadMapPresetGeometry('utrap');
    pauseUrbanSim();

    const canvas = document.getElementById('urbanCanvas');
    if (canvas) {
        canvas.addEventListener('pointerdown', (e) => {
            canvas.setPointerCapture(e.pointerId);
            const info = getGridCoordsFromPointer(e, canvas);
            if (!info) return;
            urbanState.isPointerDown = true;
            urbanState.mapDirtyDuringDrag = false;
            urbanState.dragChangedCells = 0;
            urbanState.wallsBeforeStroke = countUrbanWalls();
            applyCanvasEditAtCell(info.gx, info.gy, true);
        });

        canvas.addEventListener('pointermove', (e) => {
            const info = getGridCoordsFromPointer(e, canvas);
            if (!info) {
                urbanState.hoverCellX = -1;
                urbanState.hoverCellY = -1;
                updateCanvasHoverTooltip(null);
                renderUrbanCanvas();
                return;
            }

            const cellChanged = (info.gx !== urbanState.hoverCellX || info.gy !== urbanState.hoverCellY);
            urbanState.hoverCellX = info.gx;
            urbanState.hoverCellY = info.gy;

            if (urbanState.isPointerDown && urbanState.activeTool === 'wall' && cellChanged) {
                applyCanvasEditAtCell(info.gx, info.gy, false);
            } else if (cellChanged) {
                renderUrbanCanvas();
            }
            updateCanvasHoverTooltip(info);
        });

        const finishPointer = () => {
            if (urbanState.isPointerDown && urbanState.mapDirtyDuringDrag) {
                const changedCount = urbanState.dragChangedCells;
                const beforeWalls = urbanState.wallsBeforeStroke;
                urbanState.mapDirtyDuringDrag = false;
                urbanState.dragChangedCells = 0;
                rebuildUrbanModelAndReset();
                if (window.StemLogger && changedCount > 0) {
                    const afterWalls = countUrbanWalls();
                    window.StemLogger.logEvent('map_edit', 'urban_wall_brush', beforeWalls, afterWalls, {
                        changed_cells: changedCount,
                        action: urbanState.paintWallValue === 1 ? 'add_wall' : 'erase_wall',
                        is_connected: urbanState.isConnected
                    });
                }
            }
            urbanState.isPointerDown = false;
        };

        canvas.addEventListener('pointerup', finishPointer);
        canvas.addEventListener('pointercancel', finishPointer);
        canvas.addEventListener('pointerleave', () => {
            urbanState.hoverCellX = -1;
            urbanState.hoverCellY = -1;
            updateCanvasHoverTooltip(null);
            renderUrbanCanvas();
        });
    }

    // Gắn sự kiện cho các thanh trượt Chế độ 2
    let paramRebuildTimer = null;
    const scheduleUrbanRebuild = () => {
        clearTimeout(paramRebuildTimer);
        paramRebuildTimer = setTimeout(() => {
            rebuildUrbanModelAndReset();
        }, 45);
    };

    document.getElementById('urbanBeta').addEventListener('input', (e) => {
        urbanState.beta = parseFloat(e.target.value);
        document.getElementById('urbanBetaVal').innerText = urbanState.beta.toFixed(1);
        document.getElementById('formulaBetaBadge').innerText = `β = ${urbanState.beta.toFixed(1)}`;
        updateBehaviorPresetUI(null);
        scheduleUrbanRebuild();
    });

    document.getElementById('urbanGamma').addEventListener('input', (e) => {
        urbanState.gamma = parseFloat(e.target.value);
        document.getElementById('urbanGammaVal').innerText = urbanState.gamma.toFixed(1);
        document.getElementById('formulaGammaBadge').innerText = `γ = ${urbanState.gamma.toFixed(1)}`;
        updateBehaviorPresetUI(null);
        scheduleUrbanRebuild();
    });

    document.getElementById('urbanNumWalkers').addEventListener('input', (e) => {
        document.getElementById('urbanNumWalkersVal').innerText = e.target.value;
    });
    document.getElementById('urbanNumWalkers').addEventListener('change', () => {
        rebuildUrbanModelAndReset();
    });

    document.getElementById('urbanMaxSteps').addEventListener('input', (e) => {
        document.getElementById('urbanMaxStepsVal').innerText = e.target.value;
        document.getElementById('urbanStepTotal').innerText = e.target.value;
    });
    document.getElementById('urbanMaxSteps').addEventListener('change', () => {
        rebuildUrbanModelAndReset();
    });

    document.getElementById('urbanSpeed').addEventListener('input', (e) => {
        urbanState.fps = parseInt(e.target.value);
        document.getElementById('urbanSpeedVal').innerText = e.target.value;
    });

    resizeUrbanCanvas();
    rebuildUrbanModelAndReset();
}

// ==============================================================
// PHẦN CÂU HỎI DỰ ĐOÁN HIỆN TƯỢNG (RANDOM WALK - 5 CÂU HỎI)
// ==============================================================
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

let currentMainTab = 'sim';
let userAnswers = {};
let userNotes = {};
let quizSubmitted = false;
let toastTimer = null;
let lastDrunkQuizKeySig = '';

function drunkRandomInt(maxExclusive) {
    if (typeof window !== 'undefined' && window.crypto && window.crypto.getRandomValues) {
        const buf = new Uint32Array(1);
        window.crypto.getRandomValues(buf);
        return buf[0] % maxExclusive;
    }
    return Math.floor(Math.random() * maxExclusive);
}

function shuffleDrunkArray(arr) {
    for (let i = arr.length - 1; i > 0; i--) {
        const j = drunkRandomInt(i + 1);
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

    let targetSlots = [0, 1, 2, 3, drunkRandomInt(4)];
    for (let attempt = 0; attempt < 12; attempt++) {
        targetSlots = shuffleDrunkArray([0, 1, 2, 3, drunkRandomInt(4)]);
        const sig = targetSlots.join(',');
        if (sig !== lastDrunkQuizKeySig) {
            lastDrunkQuizKeySig = sig;
            break;
        }
    }

    quizQuestions.forEach((q, qIdx) => {
        const targetCorrectIdx = targetSlots[qIdx];
        const distractorOrigIndices = [0, 1, 2, 3].filter((idx) => idx !== q._baseCorrect);
        shuffleDrunkArray(distractorOrigIndices);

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
    const prevTab = currentMainTab;
    currentMainTab = tab;

    const btnSim = document.getElementById('tabNavSim');
    const btnQuiz = document.getElementById('tabNavQuiz');
    const simView = document.getElementById('simView');
    const quizView = document.getElementById('quizView');

    if (tab === 'quiz') {
        pauseAnimation();
        pauseUrbanSim();
        if (btnSim) btnSim.classList.remove('active');
        if (btnQuiz) btnQuiz.classList.add('active');
        if (simView) simView.style.display = 'none';
        if (quizView) quizView.style.display = 'flex';
    } else {
        if (btnQuiz) btnQuiz.classList.remove('active');
        if (btnSim) btnSim.classList.add('active');
        if (quizView) quizView.style.display = 'none';
        if (simView) simView.style.display = 'flex';
        setTimeout(() => {
            if (currentSubMode === 'basic') {
                Plotly.Plots.resize(ui.chart);
                Plotly.Plots.resize(ui.distChart);
            } else if (urbanState.initialized) {
                resizeUrbanCanvas();
                renderOffscreenUrbanMap();
                renderUrbanCanvas();
                const uPlot = document.getElementById('urbanPlotlyChart');
                if (uPlot) Plotly.Plots.resize(uPlot);
            }
        }, 50);
    }

    if (window.StemLogger) {
        window.StemLogger.logEvent('view_switch', 'main_tab', prevTab, tab);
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
    if (quizSubmitted) return;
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
        showToast('Hãy chọn ít nhất 1 câu trả lời dự đoán trước khi nộp.');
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
        if (scoreIcon) scoreIcon.innerText = `Kết quả: ${correctCount}/5`;
        if (correctCount >= 4) {
            scoreTitle.innerText = `Rất tốt! Bạn dự đoán đúng ${correctCount}/5 câu.`;
            scoreDesc.innerText = 'Hãy mở mô phỏng để quan sát trực tiếp chuyển động ngẫu nhiên và độ xa trung bình theo từng bước.';
        } else if (correctCount >= 2) {
            scoreTitle.innerText = `Bạn dự đoán đúng ${correctCount}/5 câu.`;
            scoreDesc.innerText = 'Xem nhanh lời giải thích dưới mỗi câu hỏi, sau đó chạy mô phỏng để kiểm chứng lại.';
        } else {
            scoreTitle.innerText = `Đã ghi nhận dự đoán (${correctCount}/5 câu đúng).`;
            scoreDesc.innerText = 'Hãy mở hai biểu đồ Quỹ đạo và Khoảng cách để quan sát trực tiếp quy luật bước đi ngẫu nhiên.';
        }

        scoreBanner.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }

    const submitBtn = document.getElementById('btnSubmitQuiz');
    if (submitBtn) {
        submitBtn.innerText = 'Đã nộp dự đoán (bấm để cập nhật)';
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

    const scoreBanner = document.getElementById('quizScoreBanner');
    if (scoreBanner) {
        scoreBanner.classList.add('hidden');
    }

    const submitBtn = document.getElementById('btnSubmitQuiz');
    if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.innerText = 'Nộp dự đoán';
    }

    renderQuizCards();
    updateQuizProgress();

    const quizView = document.getElementById('quizView');
    if (quizView) {
        quizView.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    showToast('Đã làm mới phiếu câu hỏi dự đoán.');
}

function startSimFromQuiz() {
    switchMainTab('sim');
    if (currentSubMode !== 'basic') {
        switchSubMode('basic');
    }
    resetSimulation();
    playAnimation();
    if (window.StemLogger) {
        window.StemLogger.logEvent('sim_run', 'basic_random_walk_from_poe', false, true, {
            dim: state.dim,
            drunks: state.drunks,
            steps: state.steps
        });
    }
    showToast('Đang chạy mô phỏng để kiểm chứng dự đoán.');
}

function getBasicMeanDistanceAtCurrentStep() {
    if (!state.walksData || state.walksData.length === 0) return 0;
    const stepIdx = Math.max(0, Math.min(state.currentStep, state.steps));
    let sum = 0;
    for (let i = 0; i < state.walksData.length; i++) {
        const dArr = state.walksData[i].dist;
        sum += (dArr && dArr[stepIdx] !== undefined) ? dArr[stepIdx] : 0;
    }
    return Number((sum / state.walksData.length).toFixed(3));
}

// Khởi tạo lần đầu
window.onload = () => {
    shuffleQuizQuestions();
    renderQuizCards();
    resetSimulation();

    if (window.StemLogger) {
        window.StemLogger.init({
            simId: 'drunk',
            independentVars: [
                'sub_mode',
                'basic_dim',
                'basic_drunks',
                'basic_steps',
                'urban_beta',
                'urban_gamma',
                'urban_phi_mode',
                'urban_lazy_reflection',
                'urban_num_walkers',
                'urban_max_steps'
            ],
            quizTotal: quizQuestions.length,
            isSimActive: () => currentMainTab === 'sim' && (state.isPlaying || urbanState.isPlaying),
            getParams: () => ({
                sub_mode: currentSubMode,
                basic_dim: Number(ui.dimSelect ? parseInt(ui.dimSelect.value, 10) : state.dim),
                basic_drunks: Number(ui.numDrunks ? parseInt(ui.numDrunks.value, 10) : state.drunks),
                basic_steps: Number(ui.numSteps ? parseInt(ui.numSteps.value, 10) : state.steps),
                basic_fps: Number(state.fps),
                urban_map_preset: urbanState.activeMapPreset,
                urban_behav_preset: urbanState.activeBehavPreset,
                urban_beta: Number(urbanState.beta.toFixed(2)),
                urban_gamma: Number(urbanState.gamma.toFixed(2)),
                urban_phi_mode: urbanState.phiMode,
                urban_lazy_reflection: Boolean(urbanState.lazyReflection),
                urban_num_walkers: Number(document.getElementById('urbanNumWalkers') ? parseInt(document.getElementById('urbanNumWalkers').value, 10) : urbanState.numWalkers),
                urban_max_steps: Number(document.getElementById('urbanMaxSteps') ? parseInt(document.getElementById('urbanMaxSteps').value, 10) : urbanState.maxSteps),
                urban_fps: Number(urbanState.fps),
                urban_wall_cells: urbanState.initialized ? countUrbanWalls() : 9
            }),
            getKpi: () => {
                if (currentSubMode === 'urban' && urbanState.initialized) {
                    const N = urbanState.maxSteps;
                    const t = Math.min(urbanState.currentStep, N);
                    const M = Math.max(1, urbanState.activeEnsembleSize);
                    const pubIdx = cellIndex(urbanState.pubX, urbanState.pubY);
                    const dGeo = urbanState.geodesicDist[pubIdx];
                    return {
                        mode: 'urban',
                        current_step: t,
                        ensemble_size: M,
                        is_connected: Boolean(urbanState.isConnected),
                        emp_home_prob: urbanState.isConnected ? Number(((urbanState.mcArrivedByStep[t] || 0) / M).toFixed(4)) : null,
                        theory_home_prob_end: urbanState.isConnected ? Number((urbanState.theoryCumProb[N] || 0).toFixed(4)) : null,
                        shortest_path_ah: Number.isFinite(dGeo) ? dGeo : null
                    };
                }
                return {
                    mode: 'basic',
                    current_step: state.currentStep,
                    total_steps: state.steps,
                    mean_distance: getBasicMeanDistanceAtCurrentStep()
                };
            }
        });

        window.StemLogger.syncQuizStructure(quizQuestions);

        // Gắn bộ lọc chống nhiễu cho toàn bộ thanh trượt Chế độ 1 & Chế độ 2
        window.StemLogger.bindRangeSlider('numDrunks', {
            target: 'basic_drunks',
            parse: (v) => parseInt(v, 10)
        });
        window.StemLogger.bindRangeSlider('numSteps', {
            target: 'basic_steps',
            parse: (v) => parseInt(v, 10)
        });
        window.StemLogger.bindRangeSlider('speed', {
            target: 'basic_speed_fps',
            parse: (v) => parseInt(v, 10)
        });
        window.StemLogger.bindRangeSlider('urbanBeta', {
            target: 'urban_beta',
            parse: (v) => Number(parseFloat(v).toFixed(1))
        });
        window.StemLogger.bindRangeSlider('urbanGamma', {
            target: 'urban_gamma',
            parse: (v) => Number(parseFloat(v).toFixed(1))
        });
        window.StemLogger.bindRangeSlider('urbanNumWalkers', {
            target: 'urban_num_walkers',
            parse: (v) => parseInt(v, 10)
        });
        window.StemLogger.bindRangeSlider('urbanMaxSteps', {
            target: 'urban_max_steps',
            parse: (v) => parseInt(v, 10)
        });
        window.StemLogger.bindRangeSlider('urbanSpeed', {
            target: 'urban_speed_fps',
            parse: (v) => parseInt(v, 10)
        });
    }

    window.addEventListener('resize', () => {
        if (currentSubMode === 'basic') {
            Plotly.Plots.resize(ui.chart);
            Plotly.Plots.resize(ui.distChart);
        } else if (urbanState.initialized) {
            resizeUrbanCanvas();
            renderOffscreenUrbanMap();
            renderUrbanCanvas();
            const uPlot = document.getElementById('urbanPlotlyChart');
            if (uPlot) Plotly.Plots.resize(uPlot);
        }
    });

    window.addEventListener('stem-theme-change', () => {
        if (currentSubMode === 'basic') {
            renderStep();
        } else if (urbanState.initialized) {
            renderUrbanPlot(true);
        }
    });
};


Object.assign(window, {
  getColor,
  updateContext,
  generateWalks,
  getPlotLayout,
  getDistancePlotLayout,
  renderStep,
  stepAnimation,
  playAnimation,
  pauseAnimation,
  resetSimulation,
  countUrbanWalls,
  cellIndex,
  switchSubMode,
  loadMapPresetGeometry,
  updateMapPresetButtonsUI,
  applyMapPreset,
  applyBehaviorPreset,
  updateBehaviorPresetUI,
  setUrbanTool,
  clearUrbanObstacles,
  setUrbanPotential,
  updatePotentialSwitchUI,
  toggleUrbanLazyReflection,
  updateUrbanOverlays,
  computeGeodesicAndPotential,
  buildMarkovTransitionTable,
  computeExactMarkovTheory,
  simulateUrbanMonteCarlo,
  recomputeMaxVisitCount,
  accumulateVisitsAtStep,
  updateBoltzmannFormulaAndKPIs,
  switchUrbanPlotTab,
  renderUrbanPlot,
  resizeUrbanCanvas,
  potentialColorRGBA,
  renderOffscreenUrbanMap,
  renderUrbanCanvas,
  drawSpecialTile,
  rebuildUrbanModelAndReset,
  urbanAnimationLoop,
  playUrbanSim,
  pauseUrbanSim,
  resetUrbanSim,
  runFastMonteCarlo1000,
  getGridCoordsFromPointer,
  updateCanvasHoverTooltip,
  applyCanvasEditAtCell,
  initUrbanModule,
  drunkRandomInt,
  shuffleDrunkArray,
  shuffleQuizQuestions,
  showToast,
  switchMainTab,
  renderQuizCards,
  selectQuizOption,
  updateQuizNote,
  updateQuizProgress,
  submitQuiz,
  resetQuiz,
  startSimFromQuiz,
  getBasicMeanDistanceAtCurrentStep
});
