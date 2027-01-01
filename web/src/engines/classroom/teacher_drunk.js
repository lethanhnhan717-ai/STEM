import Plotly from 'plotly.js-dist-min';
import QRCode from 'easyqrcodejs';

// --- 1. Biến Toàn Cục & Cấu Hình ---
let ws = null;
let serverConfig = {
    ip: window.location.hostname || '127.0.0.1',
    port: window.location.port || '8000',
    studentUrl: ''
};
serverConfig.studentUrl = `http://${serverConfig.ip}:${serverConfig.port}/classroom/student_drunk.html`;

let currentTab = 'analytics';
let latestStats = null;
let isBroadcasting = false;
let qrcodeObj = null;

// Trạng thái mô phỏng mẫu của Giáo viên
let simState = {
    dim: 2,
    drunks: 10,
    steps: 200,
    fps: 30,
    currentStep: 0,
    isPlaying: false,
    timer: null,
    walksData: [],
    maxLimit: 10,
    maxDist: 10
};

const colorPalette = [
    '#ef4444', '#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', 
    '#ec4899', '#14b8a6', '#f43f5e', '#84cc16', '#0ea5e9',
    '#d946ef', '#f97316', '#06b6d4', '#eab308', '#6366f1'
];
function getColor(i) { return colorPalette[i % colorPalette.length]; }

// --- 2. Khởi tạo WebSocket kết nối Server ---
function initWebSocket() {
    const proto = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const host = window.location.host || '127.0.0.1:8000';
    const wsUrl = `${proto}//${host}/ws`;

    ws = new WebSocket(wsUrl);

    ws.onopen = () => {
        document.getElementById('connStatusText').innerText = "Đã kết nối";
        document.getElementById('connStatusBadge').className = "ds-badge ds-badge-success";

        ws.send(JSON.stringify({ type: "teacher_join" }));
        showToast("Đã kết nối máy chủ phòng học.");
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
        document.getElementById('connStatusText').innerText = "Mất kết nối";
        document.getElementById('connStatusBadge').className = "ds-badge ds-badge-danger";
        setTimeout(initWebSocket, 2500);
    };

    ws.onerror = (err) => {
        console.error("Lỗi kết nối WebSocket:", err);
    };
}

function handleServerMessage(msg) {
    if (msg.type === "init_teacher") {
        serverConfig.ip = msg.local_ip || serverConfig.ip;
        serverConfig.port = msg.port || serverConfig.port;
        serverConfig.studentUrl = `http://${serverConfig.ip}:${serverConfig.port}/classroom/student_drunk.html`;
        document.getElementById('displayLocalIp').innerText = `${serverConfig.ip}:${serverConfig.port}`;
        document.getElementById('modalStudentUrl').innerText = serverConfig.studentUrl;
        updateStatsUI(msg.stats);
    } 
    else if (msg.type === "stats_update") {
        updateStatsUI(msg.stats);
    }
}

// --- 3. Cập nhật Giao diện & Thống kê khi có dữ liệu mới ---
function updateStatsUI(stats) {
    if (!stats) return;
    latestStats = stats;

    // KPI Cards
    document.getElementById('kpiTotalStudents').innerText = stats.total_students;
    document.getElementById('kpiSubmittedCount').innerText = stats.submitted_count;
    document.getElementById('badgeSubmissions').innerText = `${stats.submitted_count} đã nộp`;

    const submitPct = stats.total_students > 0 ? Math.round(stats.submitted_count / stats.total_students * 100) : 0;
    document.getElementById('kpiSubmitRate').innerText = `${submitPct}% tiến độ`;
    document.getElementById('kpiAvgScore').innerText = stats.avg_score.toFixed(1);

    // Cập nhật trạng thái Mở khóa / Nhận bài
    const unlockBtn = document.getElementById('btnUnlockAnswers');
    const unlockText = document.getElementById('unlockText');
    const unlockIcon = document.getElementById('unlockIcon');
    const lockStatus = document.getElementById('kpiAnswerLockStatus');

    if (stats.quiz_unlocked) {
        unlockText.innerText = "Khóa lại đáp án";
        unlockIcon.innerText = "";
        unlockBtn.className = "ds-btn active";
        lockStatus.innerText = "Đã mở đáp án";
        lockStatus.className = "cl-kpi-meta";
    } else {
        unlockText.innerText = "Mở đáp án cho học sinh";
        unlockIcon.innerText = "";
        unlockBtn.className = "ds-btn ds-btn-primary";
        lockStatus.innerText = "Chưa mở đáp án";
        lockStatus.className = "cl-kpi-meta";
    }

    const acceptingText = document.getElementById('acceptingText');
    const acceptingIcon = document.getElementById('acceptingIcon');
    const quizStatus = document.getElementById('kpiQuizStatus');

    if (stats.quiz_accepting) {
        acceptingText.innerText = "Khóa nhận bài";
        acceptingIcon.innerText = "";
        quizStatus.innerText = "Đang nhận bài";
        quizStatus.style.color = "var(--success)";
    } else {
        acceptingText.innerText = "Mở nhận bài";
        acceptingIcon.innerText = "";
        quizStatus.innerText = "Đã khóa nộp";
        quizStatus.style.color = "var(--danger)";
    }

    renderScoreDistributionChart(stats.score_distribution);
    renderQuestionsCharts(stats.questions_stats);
    renderStudentsTable(stats.students_list);
}

function renderScoreDistributionChart(scoreDist) {
    const pal = typeof getStemPlotColors === 'function'
        ? getStemPlotColors()
        : { text: '#14171f', grid: '#e3e7ef', accent: '#1d4ed8' };
    const x = ['0 điểm', '1 điểm', '2 điểm', '3 điểm', '4 điểm', '5 điểm'];
    const y = [scoreDist[0] || 0, scoreDist[1] || 0, scoreDist[2] || 0, scoreDist[3] || 0, scoreDist[4] || 0, scoreDist[5] || 0];

    const trace = {
        x: x, y: y, type: 'bar',
        marker: { color: pal.accent },
        text: y.map(v => v > 0 ? `${v} HS` : ''),
        textposition: 'auto', hoverinfo: 'x+y'
    };

    const layout = {
        paper_bgcolor: 'rgba(0,0,0,0)',
        plot_bgcolor: 'rgba(0,0,0,0)',
        font: { color: pal.text, family: 'Inter', size: 11 },
        margin: { l: 32, r: 20, t: 15, b: 35 },
        xaxis: { gridcolor: pal.grid },
        yaxis: { title: 'Số học sinh', gridcolor: pal.grid, dtick: 2 },
        showlegend: false
    };

    Plotly.react('chartScoreDist', [trace], layout, { responsive: true, displayModeBar: false });
}

function renderQuestionsCharts(qStats) {
    if (!qStats) return;
    const pal = typeof getStemPlotColors === 'function'
        ? getStemPlotColors()
        : { text: '#14171f', grid: '#e3e7ef', success: '#15803d' };

    qStats.forEach(q => {
        const elemId = `chartQ${q.id}`;
        const elem = document.getElementById(elemId);
        if (!elem) return;

        const badge = document.getElementById(`q${q.id}RateBadge`);
        if (badge) {
            badge.innerText = `Đúng: ${q.correct_percentage}% (${q.correct_count} HS)`;
            if (q.correct_percentage >= 70) badge.className = "ds-badge ds-badge-success";
            else if (q.correct_percentage >= 40) badge.className = "ds-badge ds-badge-warning";
            else badge.className = "ds-badge ds-badge-danger";
        }

        const optionsLabels = ['A', 'B', 'C', 'D'];
        const counts = [q.counts[0], q.counts[1], q.counts[2], q.counts[3]];
        const pcts = [q.percentages[0], q.percentages[1], q.percentages[2], q.percentages[3]];

        const colors = [pal.success, '#94a3b8', '#94a3b8', '#94a3b8'];

        const trace = {
            x: optionsLabels, y: counts, type: 'bar',
            marker: { color: colors },
            text: pcts.map((p, idx) => counts[idx] > 0 ? `${counts[idx]} (${p}%)` : '0'),
            textposition: 'auto', hoverinfo: 'x+y'
        };

        const layout = {
            paper_bgcolor: 'rgba(0,0,0,0)',
            plot_bgcolor: 'rgba(0,0,0,0)',
            font: { color: pal.text, family: 'Inter', size: 10.5 },
            margin: { l: 28, r: 15, t: 10, b: 30 },
            xaxis: { gridcolor: pal.grid },
            yaxis: { gridcolor: pal.grid },
            showlegend: false
        };

        Plotly.react(elemId, [trace], layout, { responsive: true, displayModeBar: false });
    });
}

function renderStudentsTable(students) {
    const tbody = document.getElementById('studentsTableBody');
    const countBadge = document.getElementById('studentsCountBadge');
    if (!tbody || !students) return;

    countBadge.innerText = `${students.length} học sinh`;

    if (students.length === 0) {
        tbody.innerHTML = `<tr><td colspan="9" class="cl-center" style="padding:24px;color:var(--text-muted);">Chưa có học sinh nào kết nối.</td></tr>`;
        return;
    }

    let html = '';
    students.forEach((s) => {
        const statusBadge = s.submitted
            ? `<span class="ds-badge ds-badge-success">Đã nộp ${s.submitted_at || ''}</span>`
            : `<span class="ds-badge ds-badge-warning">Đang làm</span>`;

        const scoreBadge = s.submitted
            ? `<strong>${s.score} / 5</strong>`
            : `<span>-</span>`;

        let qCells = '';
        for (let q = 1; q <= 5; q++) {
            if (s.submitted) {
                const isCorrect = s.answers && s.answers[q] === 0;
                const optLetter = s.answers && s.answers[q] !== undefined ? ['A', 'B', 'C', 'D'][s.answers[q]] : '-';
                const cls = isCorrect ? 'cl-ans-ok' : 'cl-ans-err';
                qCells += `<td class="cl-center"><span class="cl-ans-pill ${cls}">${optLetter}</span></td>`;
            } else {
                qCells += `<td class="cl-center">-</td>`;
            }
        }

        let notesSummary = [];
        if (s.notes) {
            for (let q in s.notes) {
                if (s.notes[q] && s.notes[q].trim()) {
                    notesSummary.push(`<b>C${q}:</b> ${s.notes[q]}`);
                }
            }
        }
        const notesHtml = notesSummary.length > 0
            ? `<div style="max-width:300px;font-size:12px;">${notesSummary.join(' • ')}</div>`
            : `<span style="color:var(--text-muted);font-size:12px;">-</span>`;

        html += `
            <tr>
                <td><strong>${s.name}</strong>${s.is_mock ? ' <span class="ds-badge ds-badge-neutral">Mẫu</span>' : ''}</td>
                <td class="cl-center">${statusBadge}</td>
                <td class="cl-center">${scoreBadge}</td>
                ${qCells}
                <td>${notesHtml}</td>
            </tr>
        `;
    });

    tbody.innerHTML = html;
}

function filterStudentsTable() {
    if (!latestStats || !latestStats.students_list) return;
    const query = (document.getElementById('searchStudentInput').value || '').toLowerCase();
    const filterScore = document.getElementById('scoreFilterSelect').value;

    let filtered = latestStats.students_list.filter(s => {
        const matchName = s.name.toLowerCase().includes(query);
        let matchScore = true;
        if (filterScore === '5') matchScore = (s.score === 5);
        else if (filterScore === 'high') matchScore = (s.score >= 4);
        else if (filterScore === 'low') matchScore = (s.score < 3 && s.submitted);
        return matchName && matchScore;
    });

    renderStudentsTable(filtered);
}

// --- 6. Các Thao Tác Điều Khiển Của Giáo Viên ---
function toggleUnlockAnswers() {
    if (!ws || ws.readyState !== WebSocket.OPEN) return;
    const newState = !latestStats.quiz_unlocked;
    ws.send(JSON.stringify({ type: "unlock_quiz", unlocked: newState }));
    showToast(newState ? "🔓 Đã mở khóa đáp án cho cả lớp!" : "🔒 Đã khóa đáp án.");
}

function toggleAccepting() {
    if (!ws || ws.readyState !== WebSocket.OPEN) return;
    const newState = !latestStats.quiz_accepting;
    ws.send(JSON.stringify({ type: "toggle_accepting", accepting: newState }));
    showToast(newState ? "▶ Đã mở cổng nhận bài." : "🛑 Đã khóa cổng nhận bài!");
}

function generateMockStudents() {
    if (!ws || ws.readyState !== WebSocket.OPEN) return;
    ws.send(JSON.stringify({ type: "generate_mock", count: 25 }));
    showToast("🎲 Đã tạo 25 học sinh ảo để demo biểu đồ!");
}

function resetSession() {
    if (!confirm("Thầy/Cô có chắc chắn muốn làm mới phiên học (xóa kết quả để khảo sát lại)?")) return;
    if (!ws || ws.readyState !== WebSocket.OPEN) return;
    ws.send(JSON.stringify({ type: "reset_session" }));
    showToast("🔄 Đã làm mới phiên học!");
}

function exportCSV() {
    if (!latestStats || !latestStats.students_list || latestStats.students_list.length === 0) {
        alert("Chưa có dữ liệu học sinh để xuất file!");
        return;
    }
    let csv = "Họ và tên,Thời gian nộp,Điểm số (Thang 5),Câu 1,Câu 2,Câu 3,Câu 4,Câu 5,Ghi chú lập luận\n";
    latestStats.students_list.forEach(s => {
        const q1 = s.answers && s.answers[1] !== undefined ? ['A','B','C','D'][s.answers[1]] : '';
        const q2 = s.answers && s.answers[2] !== undefined ? ['A','B','C','D'][s.answers[2]] : '';
        const q3 = s.answers && s.answers[3] !== undefined ? ['A','B','C','D'][s.answers[3]] : '';
        const q4 = s.answers && s.answers[4] !== undefined ? ['A','B','C','D'][s.answers[4]] : '';
        const q5 = s.answers && s.answers[5] !== undefined ? ['A','B','C','D'][s.answers[5]] : '';

        let notes = [];
        if (s.notes) {
            for (let q in s.notes) if (s.notes[q]) notes.push(`C${q}: ${s.notes[q]}`);
        }
        const noteClean = `"${notes.join(' ; ').replace(/"/g, '""')}"`;
        csv += `"${s.name}","${s.submitted_at || ''}",${s.score || 0},"${q1}","${q2}","${q3}","${q4}","${q5}",${noteClean}\n`;
    });

    const blob = new Blob(["\uFEFF" + csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Ket_qua_du_doan_STEM_${new Date().toISOString().slice(0,10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast("📥 Đã xuất file CSV thành công!");
}

// --- 7. Đổi Tab Giao Diện ---
function switchTab(tab) {
    currentTab = tab;
    document.getElementById('viewAnalytics').style.display = tab === 'analytics' ? 'flex' : 'none';
    document.getElementById('viewSim').style.display = tab === 'sim' ? 'flex' : 'none';
    document.getElementById('viewStudents').style.display = tab === 'students' ? 'flex' : 'none';

    document.getElementById('tabBtnAnalytics').className = `ds-tab ${tab === 'analytics' ? 'active' : ''}`;
    document.getElementById('tabBtnSim').className = `ds-tab ${tab === 'sim' ? 'active' : ''}`;
    document.getElementById('tabBtnStudents').className = `ds-tab ${tab === 'students' ? 'active' : ''}`;

    if (tab === 'sim') {
        setTimeout(() => {
            Plotly.Plots.resize('plotlyTrajChart');
            Plotly.Plots.resize('plotlyDistChart');
        }, 50);
    }
}

// --- 8. QR Code & Chia Sẻ Link ---
function openQRModal() {
    document.getElementById('qrModal').classList.remove('hidden');
    const container = document.getElementById('qrcodeContainer');
    container.innerHTML = '';
    if (typeof QRCode !== 'undefined') {
        qrcodeObj = new QRCode(container, {
            text: serverConfig.studentUrl,
            width: 200,
            height: 200,
            colorDark: "#0f172a",
            colorLight: "#ffffff",
            correctLevel: QRCode.CorrectLevel.M
        });
    } else {
        // Fallback nếu không có CDN QRCode
        container.innerHTML = `<img src="https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(serverConfig.studentUrl)}" alt="QR Code" class="w-[200px] h-[200px]">`;
    }
}

function closeQRModal() {
    document.getElementById('qrModal').classList.add('hidden');
}

function copyStudentUrl() {
    navigator.clipboard.writeText(serverConfig.studentUrl).then(() => {
        const btn = document.getElementById('copyBtnText');
        if (btn) btn.innerText = "Đã sao chép";
        showToast("Đã sao chép liên kết cho học sinh.");
        setTimeout(() => { if (btn) btn.innerText = "Sao chép link"; }, 2000);
    });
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

function updateSimContext() {
    simState.dim = parseInt(document.getElementById('simDimSelect').value);
    const title = document.getElementById('simContextTitle');
    const desc = document.getElementById('simContextDesc');
    if (simState.dim === 1) {
        title.innerText = "Con hẻm thẳng (1 chiều)";
        desc.innerText = "Người đi chỉ tiến hoặc lùi với khả năng ngang nhau. Biểu đồ trái thể hiện vị trí theo từng bước.";
    } else if (simState.dim === 2) {
        title.innerText = "Quảng trường (2 chiều)";
        desc.innerText = "Người đi rẽ ngẫu nhiên theo 4 hướng trên mặt phẳng. Biểu đồ trái là đường đi nhìn từ trên cao.";
    } else if (simState.dim === 3) {
        title.innerText = "Không trung (3 chiều)";
        desc.innerText = "Di chuyển ngẫu nhiên 6 hướng trong không gian 3 chiều, khó tình cờ quay lại điểm xuất phát hơn nhiều.";
    }
}

function generateSimWalks() {
    simState.drunks = parseInt(document.getElementById('simDrunks').value);
    simState.steps = parseInt(document.getElementById('simSteps').value);
    document.getElementById('simProgressTotal').innerText = simState.steps;

    simState.walksData = [];
    simState.maxLimit = 0;
    simState.maxDist = 0;

    for (let i = 0; i < simState.drunks; i++) {
        let walk = { t: [0], x: [0], y: [0], z: [0], dist: [0] };
        let cx = 0, cy = 0, cz = 0;

        for (let s = 1; s <= simState.steps; s++) {
            if (simState.dim === 1) {
                cx += (Math.random() < 0.5) ? 1 : -1;
                cy = 0;
            } else if (simState.dim === 2) {
                const r = Math.floor(Math.random() * 4);
                if (r === 0) cx += 1;
                else if (r === 1) cx -= 1;
                else if (r === 2) cy += 1;
                else cy -= 1;
            } else if (simState.dim === 3) {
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

            const maxCoord = Math.max(Math.abs(cx), Math.abs(cy), Math.abs(cz));
            if (maxCoord > simState.maxLimit) simState.maxLimit = maxCoord;
            if (dist > simState.maxDist) simState.maxDist = dist;
        }
        simState.walksData.push(walk);
    }

    simState.maxLimit = Math.max(5, simState.maxLimit + 2);
    simState.maxDist = Math.max(5, Math.ceil(simState.maxDist + 2));
}

function getSimPlotLayout() {
    const pal = typeof getStemPlotColors === 'function'
        ? getStemPlotColors()
        : { text: '#14171f', grid: '#e3e7ef', zero: '#9aa3b5', sceneBg: '#f3f5f8' };
    const bg = 'rgba(0,0,0,0)';
    const gridCol = pal.grid;
    const zeroCol = pal.zero;

    let layout = {
        paper_bgcolor: bg, plot_bgcolor: bg,
        font: { color: pal.text, family: 'Inter', size: 11 },
        margin: { l: 42, r: 20, t: 40, b: 40 },
        showlegend: false,
        hovermode: false,
        transition: { duration: 0 }
    };

    if (simState.dim === 1) {
        layout.title = 'Vị trí theo số bước (1D)';
        layout.xaxis = { title: 'Số bước', range: [0, simState.steps], gridcolor: gridCol };
        layout.yaxis = { title: 'Vị trí', range: [-simState.maxLimit, simState.maxLimit], gridcolor: gridCol, zerolinecolor: '#dc2626' };
    } else if (simState.dim === 2) {
        layout.title = 'Đường đi trên mặt phẳng (2D)';
        layout.xaxis = { title: 'Đông – Tây (X)', range: [-simState.maxLimit, simState.maxLimit], gridcolor: gridCol, zerolinecolor: zeroCol };
        layout.yaxis = { title: 'Nam – Bắc (Y)', range: [-simState.maxLimit, simState.maxLimit], gridcolor: gridCol, zerolinecolor: zeroCol, scaleanchor: 'x' };
    } else if (simState.dim === 3) {
        layout.title = 'Đường đi trong không gian (3D)';
        layout.margin = { l: 0, r: 0, t: 30, b: 0 };
        layout.scene = {
            xaxis: { title: 'X', range: [-simState.maxLimit, simState.maxLimit], gridcolor: gridCol, backgroundcolor: pal.sceneBg },
            yaxis: { title: 'Y', range: [-simState.maxLimit, simState.maxLimit], gridcolor: gridCol, backgroundcolor: pal.sceneBg },
            zaxis: { title: 'Z', range: [-simState.maxLimit, simState.maxLimit], gridcolor: gridCol, backgroundcolor: pal.sceneBg }
        };
    }
    return layout;
}

function getSimDistLayout() {
    const pal = typeof getStemPlotColors === 'function'
        ? getStemPlotColors()
        : { text: '#14171f', grid: '#e3e7ef', zero: '#9aa3b5' };
    return {
        paper_bgcolor: 'rgba(0,0,0,0)', plot_bgcolor: 'rgba(0,0,0,0)',
        font: { color: pal.text, family: 'Inter', size: 11 },
        margin: { l: 42, r: 20, t: 40, b: 40 },
        showlegend: false,
        hovermode: false,
        title: 'Khoảng cách tới điểm xuất phát',
        xaxis: { title: 'Số bước', range: [0, simState.steps], gridcolor: pal.grid },
        yaxis: { title: 'Khoảng cách', range: [0, simState.maxDist], gridcolor: pal.grid, zerolinecolor: pal.zero },
        transition: { duration: 0 }
    };
}

function renderSimStep() {
    try {
        let trajTraces = [];
        let distTraces = [];
        let headX = [], headY = [], headZ = [], headTexts = [], headColors = [];
        let distHeadX = [], distHeadY = [], distHeadColors = [];
        const icon = simState.dim === 3 ? '🚁' : '🚶‍♂️';

        if (simState.dim !== 1) {
            trajTraces.push({
                x: [0], y: [0], z: simState.dim === 3 ? [0] : undefined,
                mode: 'text',
                type: simState.dim === 3 ? 'scatter3d' : 'scatter',
                text: ['🏠'],
                textfont: { size: 20 }
            });
        }

        for (let i = 0; i < simState.drunks; i++) {
            const w = simState.walksData[i];
            const c = getColor(i);
            let tx, ty, tz;

            if (simState.dim === 1) {
                tx = w.t.slice(0, simState.currentStep + 1);
                ty = w.x.slice(0, simState.currentStep + 1);
            } else {
                tx = w.x.slice(0, simState.currentStep + 1);
                ty = w.y.slice(0, simState.currentStep + 1);
                tz = simState.dim === 3 ? w.z.slice(0, simState.currentStep + 1) : undefined;
            }

            trajTraces.push({
                x: tx, y: ty, z: tz,
                mode: 'lines',
                type: simState.dim === 3 ? 'scatter3d' : 'scatter',
                line: { width: 2, color: c },
                opacity: 0.5
            });

            headX.push(tx[tx.length - 1]);
            headY.push(ty[ty.length - 1]);
            if (simState.dim === 3) headZ.push(tz[tz.length - 1]);
            headTexts.push(icon);
            headColors.push(c);

            const dt = w.t.slice(0, simState.currentStep + 1);
            const dd = w.dist.slice(0, simState.currentStep + 1);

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
            x: headX, y: headY, z: simState.dim === 3 ? headZ : undefined,
            mode: 'markers+text',
            type: simState.dim === 3 ? 'scatter3d' : 'scatter',
            text: headTexts,
            textfont: { size: 20 },
            textposition: 'top center',
            marker: { size: 5, color: headColors }
        });

        distTraces.push({
            x: distHeadX, y: distHeadY,
            mode: 'markers', type: 'scatter',
            marker: { size: 7, color: distHeadColors }
        });

        document.getElementById('simProgressStep').innerText = simState.currentStep;

        Plotly.react('plotlyTrajChart', trajTraces, getSimPlotLayout(), { responsive: true, displayModeBar: false });
        Plotly.react('plotlyDistChart', distTraces, getSimDistLayout(), { responsive: true, displayModeBar: false });

        // Nếu đang phát sóng: gửi gói tin tới học sinh
        if (isBroadcasting) {
            broadcastSimState();
        }
    } catch (err) {
        console.error("Lỗi Render Sim:", err);
        pauseSim();
    }
}

function playSim() {
    if (simState.currentStep >= simState.steps) {
        simState.currentStep = 0;
    }
    simState.isPlaying = true;
    if (simState.timer) clearInterval(simState.timer);
    simState.timer = setInterval(() => {
        if (simState.currentStep >= simState.steps) {
            pauseSim();
            return;
        }
        simState.currentStep++;
        renderSimStep();
    }, 1000 / simState.fps);
    if (isBroadcasting) broadcastSimState();
}

function pauseSim() {
    simState.isPlaying = false;
    if (simState.timer) clearInterval(simState.timer);
    if (isBroadcasting) broadcastSimState();
}

function resetSim() {
    pauseSim();
    updateSimContext();
    generateSimWalks();
    simState.currentStep = 0;
    renderSimStep();
    if (isBroadcasting) broadcastSimState();
}

function toggleBroadcast(enabled) {
    isBroadcasting = enabled;
    const label = document.getElementById('broadcastLabel');
    const badge = document.getElementById('broadcastBadge');
    if (enabled) {
        label.innerText = "Đang phát trực tiếp";
        badge.classList.remove('hidden');
        broadcastSimState();
        showToast("Đã bật đồng bộ mô phỏng tới học sinh.");
    } else {
        label.innerText = "Chưa phát sóng";
        badge.classList.add('hidden');
        showToast("Đã tắt đồng bộ mô phỏng.");
    }
}

function broadcastSimState() {
    if (!ws || ws.readyState !== WebSocket.OPEN) return;
    ws.send(JSON.stringify({
        type: "broadcast_sim",
        sim_state: {
            dim: simState.dim,
            drunks: simState.drunks,
            steps: simState.steps,
            fps: simState.fps,
            currentStep: simState.currentStep,
            isPlaying: simState.isPlaying,
            walksData: simState.walksData,
            maxLimit: simState.maxLimit,
            maxDist: simState.maxDist
        }
    }));
}

// Lắng nghe sự kiện thanh trượt Sim
document.getElementById('simDrunks').addEventListener('input', (e) => {
    document.getElementById('simDrunksVal').innerText = e.target.value;
});
document.getElementById('simSteps').addEventListener('input', (e) => {
    document.getElementById('simStepsVal').innerText = e.target.value;
    document.getElementById('simProgressTotal').innerText = e.target.value;
});
document.getElementById('simSpeed').addEventListener('input', (e) => {
    document.getElementById('simSpeedVal').innerText = e.target.value;
    simState.fps = parseInt(e.target.value);
    if (simState.isPlaying) playSim();
});
document.getElementById('simDimSelect').addEventListener('change', resetSim);

// Khởi động trang khi load xong
window.addEventListener('load', () => {
    initWebSocket();
    updateSimContext();
    generateSimWalks();
    renderSimStep();
    window.addEventListener('stem-theme-change', () => {
        if (latestStats) updateStatsUI(latestStats);
        renderSimStep();
    });
});


Object.assign(window, {
  getColor,
  initWebSocket,
  handleServerMessage,
  updateStatsUI,
  renderScoreDistributionChart,
  renderQuestionsCharts,
  renderStudentsTable,
  filterStudentsTable,
  toggleUnlockAnswers,
  toggleAccepting,
  generateMockStudents,
  resetSession,
  exportCSV,
  switchTab,
  openQRModal,
  closeQRModal,
  copyStudentUrl,
  showToast,
  updateSimContext,
  generateSimWalks,
  getSimPlotLayout,
  getSimDistLayout,
  renderSimStep,
  playSim,
  pauseSim,
  resetSim,
  toggleBroadcast,
  broadcastSimState
});
