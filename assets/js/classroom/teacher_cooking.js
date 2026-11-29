const LESSON_ID = 'cooking';
let ws = null;
let serverConfig = {
    ip: window.location.hostname || '127.0.0.1',
    port: window.location.port || '8000',
    studentUrl: ''
};
serverConfig.studentUrl = `http://${serverConfig.ip}:${serverConfig.port}/classroom/student_cooking.html`;

let currentTab = 'analytics';
let latestStats = null;
let isBroadcasting = false;

// Trạng thái mô phỏng Nấu ăn
let simMode = 'macro'; // 'macro' hoặc 'micro'
let stoveIsOn = false;
let bottomPlateTemp = 0.1;
const NUM_LAYERS = 10;
let layerTemps = new Float32Array(NUM_LAYERS).fill(0.1);

let cookingParams = {
    temperature: 0.1,
    particleMass: 0.2,
    extraCount: 0,
    showTrails: false
};

// Three.js variables
let scene, camera, renderer, animationFrameId = null, controls = null;
let particles = [];
let trackedLines = [];
const potRadius = 15;
const potHeight = 25;
let bottomPlateMesh = null;
let heatGlowLight = null;
const clock = new THREE.Clock();

const trackedColors = [
    0xff4500, 0x00ffff, 0xff00ff, 0xffff00, 0x00ff00,
    0xff1493, 0x1e90ff, 0xffd700, 0xadff2f, 0xff69b4
];

// --- 1. Khởi Tạo WebSocket ---
function initWebSocket() {
    const proto = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const host = window.location.host || '127.0.0.1:8000';
    const wsUrl = `${proto}//${host}/ws`;

    ws = new WebSocket(wsUrl);

    ws.onopen = () => {
        document.getElementById('connStatusText').innerText = "Đã kết nối Server";
        document.getElementById('connStatusBadge').className = "flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-semibold bg-emerald-950/60 text-emerald-400 border border-emerald-500/30";

        // Đăng ký với bài học cooking
        ws.send(JSON.stringify({
            type: "teacher_join",
            lesson: LESSON_ID
        }));
        showToast("✅ Kết nối máy chủ thành công (Bài Cooking)!");
    };

    ws.onmessage = (event) => {
        try {
            const data = JSON.parse(event.data);
            if (data.type === "init_teacher") {
                serverConfig.ip = data.local_ip || serverConfig.ip;
                serverConfig.port = data.port || serverConfig.port;
                serverConfig.studentUrl = `http://${serverConfig.ip}:${serverConfig.port}/classroom/student_cooking.html`;
                document.getElementById('displayLocalIp').innerText = `${serverConfig.ip}:${serverConfig.port}`;
                document.getElementById('modalStudentUrl').innerText = serverConfig.studentUrl;
                updateStatsUI(data.stats);
            } else if (data.type === "stats_update") {
                updateStatsUI(data.stats);
            }
        } catch (e) {
            console.error("Lỗi parse WS:", e);
        }
    };

    ws.onclose = () => {
        document.getElementById('connStatusText').innerText = "Mất kết nối Server";
        document.getElementById('connStatusBadge').className = "flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-semibold bg-rose-950/60 text-rose-400 border border-rose-500/30";
        setTimeout(initWebSocket, 2500);
    };
}

// --- 2. Cập Nhật Thống Kê & Vẽ Biểu Đồ ---
function updateStatsUI(stats) {
    if (!stats) return;
    latestStats = stats;

    document.getElementById('kpiTotalStudents').innerText = stats.total_students;
    document.getElementById('kpiSubmittedCount').innerText = stats.submitted_count;
    document.getElementById('badgeSubmissions').innerText = `${stats.submitted_count} đã nộp`;

    const submitPct = stats.total_students > 0 ? Math.round(stats.submitted_count / stats.total_students * 100) : 0;
    document.getElementById('kpiSubmitRate').innerText = `${submitPct}% tiến độ`;
    document.getElementById('kpiAvgScore').innerText = stats.avg_score.toFixed(1);

    // Cập nhật trạng thái mở khóa / nhận bài
    const unlockBtn = document.getElementById('btnUnlockAnswers');
    const unlockText = document.getElementById('unlockText');
    const unlockIcon = document.getElementById('unlockIcon');
    const lockStatus = document.getElementById('kpiAnswerLockStatus');

    if (stats.quiz_unlocked) {
        unlockText.innerText = "Khóa Đáp Án (Học sinh đang xem)";
        unlockIcon.innerText = "🔒";
        unlockBtn.className = "bg-amber-600 hover:bg-amber-500 text-white font-semibold text-xs md:text-sm px-4 py-2 rounded-xl transition-all shadow-lg flex items-center gap-1.5";
        lockStatus.innerText = "Đã mở khóa đáp án";
        lockStatus.className = "text-xs text-emerald-400 font-medium";
    } else {
        unlockText.innerText = "Mở Khóa Đáp Án Cho Học Sinh";
        unlockIcon.innerText = "🔓";
        unlockBtn.className = "bg-orange-600 hover:bg-orange-500 text-white font-semibold text-xs md:text-sm px-4 py-2 rounded-xl transition-all shadow-lg shadow-orange-600/30 flex items-center gap-1.5";
        lockStatus.innerText = "Chưa mở đáp án";
        lockStatus.className = "text-xs text-slate-400 font-medium";
    }

    const acceptingBtn = document.getElementById('btnToggleAccepting');
    const acceptingText = document.getElementById('acceptingText');
    const acceptingIcon = document.getElementById('acceptingIcon');
    const quizStatus = document.getElementById('kpiQuizStatus');

    if (stats.quiz_accepting) {
        acceptingText.innerText = "Khóa Cổng Nhận Bài";
        acceptingIcon.innerText = "🛑";
        quizStatus.innerText = "Đang nhận bài";
        quizStatus.className = "text-sm font-bold text-emerald-400";
    } else {
        acceptingText.innerText = "Mở Cổng Nhận Bài";
        acceptingIcon.innerText = "▶";
        quizStatus.innerText = "Đã khóa nộp bài";
        quizStatus.className = "text-sm font-bold text-rose-400";
    }

    renderScoreDistributionChart(stats.score_distribution);
    renderQuestionsCharts(stats.questions_stats);
    renderStudentsTable(stats.students_list);
}

function renderScoreDistributionChart(scoreDist) {
    const x = ['0 điểm', '1 điểm', '2 điểm', '3 điểm', '4 điểm', '5 điểm (Tuyệt đối)'];
    const y = [scoreDist[0] || 0, scoreDist[1] || 0, scoreDist[2] || 0, scoreDist[3] || 0, scoreDist[4] || 0, scoreDist[5] || 0];

    const trace = {
        x: x, y: y, type: 'bar',
        marker: {
            color: ['#f43f5e', '#fb923c', '#facc15', '#38bdf8', '#fb923c', '#10b981'],
            line: { color: 'rgba(255,255,255,0.2)', width: 1 }
        },
        text: y.map(v => v > 0 ? `${v} HS` : ''),
        textposition: 'auto', hoverinfo: 'x+y'
    };

    const layout = {
        paper_bgcolor: 'rgba(0,0,0,0)', plot_bgcolor: 'rgba(0,0,0,0)',
        font: { color: '#e2e8f0', family: 'Inter', size: 11 },
        margin: { l: 30, r: 20, t: 15, b: 35 },
        xaxis: { gridcolor: '#1e293b' },
        yaxis: { title: 'Số học sinh', gridcolor: '#334155', dtick: 2 },
        showlegend: false
    };

    Plotly.react('chartScoreDist', [trace], layout, { responsive: true, displayModeBar: false });
}

function renderQuestionsCharts(qStats) {
    if (!qStats) return;

    qStats.forEach(q => {
        const elemId = `chartQ${q.id}`;
        const elem = document.getElementById(elemId);
        if (!elem) return;

        const badge = document.getElementById(`q${q.id}RateBadge`);
        if (badge) {
            badge.innerText = `Đúng: ${q.correct_percentage}% (${q.correct_count} HS)`;
            if (q.correct_percentage >= 70) badge.className = "text-xs font-bold px-2 py-0.5 rounded correct-badge whitespace-nowrap";
            else if (q.correct_percentage >= 40) badge.className = "text-xs font-bold px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/40 whitespace-nowrap";
            else badge.className = "text-xs font-bold px-2 py-0.5 rounded wrong-badge whitespace-nowrap";
        }

        const optionsLabels = ['Phương án A', 'Phương án B', 'Phương án C', 'Phương án D'];
        const counts = [q.counts[0], q.counts[1], q.counts[2], q.counts[3]];
        const pcts = [q.percentages[0], q.percentages[1], q.percentages[2], q.percentages[3]];

        // Đổi màu: Đáp án đúng sẽ có màu xanh lá và viền sáng
        let colors = ['#64748b', '#64748b', '#64748b', '#64748b'];
        let borderColors = ['transparent', 'transparent', 'transparent', 'transparent'];
        colors[q.correct] = '#10b981';
        borderColors[q.correct] = '#34d399';

        const trace = {
            x: optionsLabels, y: counts, type: 'bar',
            marker: { color: colors, line: { color: borderColors, width: 2 } },
            text: pcts.map((p, idx) => counts[idx] > 0 ? `${counts[idx]} (${p}%)` : '0'),
            textposition: 'auto', hoverinfo: 'x+y'
        };

        const layout = {
            paper_bgcolor: 'rgba(0,0,0,0)', plot_bgcolor: 'rgba(0,0,0,0)',
            font: { color: '#cbd5e1', family: 'Inter', size: 10 },
            margin: { l: 25, r: 15, t: 10, b: 30 },
            xaxis: { gridcolor: '#1e293b' },
            yaxis: { gridcolor: '#334155' },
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
        tbody.innerHTML = `<tr><td colspan="9" class="p-6 text-center text-slate-500">Chưa có học sinh nào nộp bài.</td></tr>`;
        return;
    }

    // Đáp án chuẩn Cooking: C1: 0, C2: 1, C3: 0, C4: 0, C5: 0
    const correctKeys = { 1: 0, 2: 1, 3: 0, 4: 0, 5: 0 };

    let html = '';
    students.forEach((s) => {
        const statusBadge = s.submitted 
            ? `<span class="bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 px-2 py-0.5 rounded text-[11px] font-semibold">Đã nộp ${s.submitted_at || ''}</span>`
            : `<span class="bg-amber-500/20 text-amber-400 border border-amber-500/30 px-2 py-0.5 rounded text-[11px]">Đang làm bài</span>`;

        const scoreBadge = s.submitted
            ? `<span class="font-extrabold text-sm ${s.score >= 4 ? 'text-emerald-400' : (s.score >= 3 ? 'text-orange-400' : 'text-rose-400')}">${s.score} / 5</span>`
            : `<span class="text-slate-500">-</span>`;

        let qCells = '';
        for (let q = 1; q <= 5; q++) {
            if (s.submitted) {
                const isCorrect = s.answers && s.answers[q] === correctKeys[q];
                const optLetter = s.answers && s.answers[q] !== undefined ? ['A', 'B', 'C', 'D'][s.answers[q]] : '-';
                if (isCorrect) {
                    qCells += `<td class="p-3 text-center"><span class="inline-block w-6 h-6 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 text-[11px] font-bold leading-6">${optLetter} ✔</span></td>`;
                } else {
                    qCells += `<td class="p-3 text-center"><span class="inline-block w-6 h-6 rounded-full bg-rose-500/20 text-rose-300 border border-rose-500/40 text-[11px] font-bold leading-6">${optLetter} ✘</span></td>`;
                }
            } else {
                qCells += `<td class="p-3 text-center text-slate-600">-</td>`;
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
            ? `<div class="max-w-xs truncate text-[11px] text-slate-300" title="${notesSummary.join(' | ')}">${notesSummary.join(' • ')}</div>`
            : `<span class="text-slate-600 italic">Không có ghi chú</span>`;

        html += `
            <tr class="hover:bg-slate-800/40 transition-colors">
                <td class="p-3 font-semibold text-white flex items-center gap-2">
                    <span>${s.is_mock ? '🤖' : '👤'}</span> ${s.name}
                </td>
                <td class="p-3 text-center">${statusBadge}</td>
                <td class="p-3 text-center">${scoreBadge}</td>
                ${qCells}
                <td class="p-3">${notesHtml}</td>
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

// --- 3. Các Thao Tác Điều Khiển Giáo Viên ---
function toggleUnlockAnswers() {
    if (!ws || ws.readyState !== WebSocket.OPEN) return;
    const newState = !latestStats.quiz_unlocked;
    ws.send(JSON.stringify({ type: "unlock_quiz", lesson: LESSON_ID, unlocked: newState }));
    showToast(newState ? "🔓 Đã mở khóa đáp án Cooking cho học sinh!" : "🔒 Đã khóa đáp án.");
}

function toggleAccepting() {
    if (!ws || ws.readyState !== WebSocket.OPEN) return;
    const newState = !latestStats.quiz_accepting;
    ws.send(JSON.stringify({ type: "toggle_accepting", lesson: LESSON_ID, accepting: newState }));
    showToast(newState ? "▶ Đã mở cổng nhận bài." : "🛑 Đã khóa cổng nhận bài!");
}

function generateMockStudents() {
    if (!ws || ws.readyState !== WebSocket.OPEN) return;
    ws.send(JSON.stringify({ type: "generate_mock", lesson: LESSON_ID, count: 25 }));
    showToast("🎲 Đã tạo 25 học sinh ảo để demo biểu đồ Cooking!");
}

function resetSession() {
    if (!confirm("Thầy/Cô có chắc chắn muốn làm mới phiên học Cooking (xóa kết quả để khảo sát lại)?")) return;
    if (!ws || ws.readyState !== WebSocket.OPEN) return;
    ws.send(JSON.stringify({ type: "reset_session", lesson: LESSON_ID }));
    showToast("🔄 Đã làm mới phiên học Cooking!");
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
    a.download = `Ket_qua_Cooking_STEM_${new Date().toISOString().slice(0,10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast("📥 Đã xuất file CSV thành công!");
}

function switchModule(moduleId) {
    if (moduleId === 'portal') {
        window.location.href = '../index.html';
    } else if (moduleId === 'drunk') {
        window.location.href = './teacher_drunk.html';
    }
}

// --- 4. Điều Hướng Tab Giao Diện ---
function switchTab(tab) {
    currentTab = tab;
    document.getElementById('viewAnalytics').style.display = tab === 'analytics' ? 'flex' : 'none';
    document.getElementById('viewSim').style.display = tab === 'sim' ? 'flex' : 'none';
    document.getElementById('viewStudents').style.display = tab === 'students' ? 'flex' : 'none';

    document.getElementById('tabBtnAnalytics').className = `tab-btn px-4 py-2.5 rounded-xl font-semibold text-xs md:text-sm flex items-center gap-2 ${tab === 'analytics' ? 'active' : ''}`;
    document.getElementById('tabBtnSim').className = `tab-btn px-4 py-2.5 rounded-xl font-semibold text-xs md:text-sm flex items-center gap-2 ${tab === 'sim' ? 'active' : ''}`;
    document.getElementById('tabBtnStudents').className = `tab-btn px-4 py-2.5 rounded-xl font-semibold text-xs md:text-sm flex items-center gap-2 ${tab === 'students' ? 'active' : ''}`;

    if (tab === 'sim' && simMode === 'micro') {
        setTimeout(onWindowResize, 50);
    }
}

function openQRModal() {
    document.getElementById('qrModal').classList.remove('hidden');
    const container = document.getElementById('qrcodeContainer');
    container.innerHTML = '';
    if (typeof QRCode !== 'undefined') {
        new QRCode(container, {
            text: serverConfig.studentUrl,
            width: 200, height: 200,
            colorDark: "#0f172a", colorLight: "#ffffff",
            correctLevel: QRCode.CorrectLevel.M
        });
    } else {
        container.innerHTML = `<img src="https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(serverConfig.studentUrl)}" alt="QR Code" class="w-[200px] h-[200px]">`;
    }
}
function closeQRModal() { document.getElementById('qrModal').classList.add('hidden'); }

function copyStudentUrl() {
    navigator.clipboard.writeText(serverConfig.studentUrl).then(() => {
        const btn = document.getElementById('copyBtnText');
        if (btn) btn.innerText = "Đã copy!";
        showToast("📋 Đã copy link bài Cooking của Học sinh!");
        setTimeout(() => { if (btn) btn.innerText = "Copy Link"; }, 2000);
    });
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

// --- 5. Mô Phỏng Cooking (Macro & Micro 3D Three.js) ---
function switchSimViewMode(mode) {
    simMode = mode;
    const btnMacro = document.getElementById('btnViewMacro');
    const btnMicro = document.getElementById('btnViewMicro');
    const macroContainer = document.getElementById('simMacroContainer');
    const microContainer = document.getElementById('simMicroContainer');

    if (mode === 'macro') {
        btnMacro.className = "flex-1 py-2 rounded-xl text-xs font-bold bg-orange-600 text-white transition-all flex items-center justify-center gap-1.5";
        btnMicro.className = "flex-1 py-2 rounded-xl text-xs font-bold bg-slate-800 text-slate-400 hover:text-white transition-all flex items-center justify-center gap-1.5";
        macroContainer.classList.remove('hidden');
        microContainer.classList.add('hidden');
    } else {
        btnMicro.className = "flex-1 py-2 rounded-xl text-xs font-bold bg-orange-600 text-white transition-all flex items-center justify-center gap-1.5";
        btnMacro.className = "flex-1 py-2 rounded-xl text-xs font-bold bg-slate-800 text-slate-400 hover:text-white transition-all flex items-center justify-center gap-1.5";
        macroContainer.classList.add('hidden');
        microContainer.classList.remove('hidden');

        if (!renderer) {
            initThreeJS();
        } else {
            onWindowResize();
        }
    }

    if (isBroadcasting) broadcastSimState();
}

function toggleStove() {
    stoveIsOn = !stoveIsOn;
    const fire = document.getElementById('macroFire');
    const btnText = document.getElementById('stoveBtnText');
    const statusText = document.getElementById('macroStatusText');

    if (stoveIsOn) {
        fire.classList.add('active');
        btnText.innerText = "Tắt Bếp Lửa";
        statusText.innerText = "🔥 Bếp đang bật • Nước đang nhận nhiệt từ đáy";
        showToast("🔥 Bếp đã bật! Mâm nhiệt bắt đầu truyền nhiệt năng.");
    } else {
        fire.classList.remove('active');
        btnText.innerText = "Bật Bếp Lửa Đun Nước";
        statusText.innerText = "Bếp đang tắt • Nước tản nhiệt tự nhiên";
        showToast("Đã tắt bếp lửa.");
    }

    if (isBroadcasting) broadcastSimState();
}

function changeParamMass(val) {
    cookingParams.particleMass = parseFloat(val);
    document.getElementById('massVal').innerText = cookingParams.particleMass.toFixed(2);
    particles.forEach(p => { if (!p.isTracked) p.mass = cookingParams.particleMass; });
    if (isBroadcasting) broadcastSimState();
}

function changeParamExtra(val) {
    cookingParams.extraCount = parseInt(val);
    document.getElementById('extraCountVal').innerText = cookingParams.extraCount;
    if (renderer) adjustExtraParticles();
    if (isBroadcasting) broadcastSimState();
}

function toggleTrails() {
    cookingParams.showTrails = !cookingParams.showTrails;
    const btn = document.getElementById('btnToggleTrails');
    btn.innerText = cookingParams.showTrails ? "Tắt vết (10 hạt)" : "Bật vết (10 hạt)";
    btn.className = cookingParams.showTrails 
        ? "text-xs bg-orange-600 text-white px-3 py-1 rounded-lg font-semibold"
        : "text-xs bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 px-3 py-1 rounded-lg font-semibold";
    trackedLines.forEach(l => { if (l.mesh) l.mesh.visible = cookingParams.showTrails; });
    if (isBroadcasting) broadcastSimState();
}

function toggleBroadcast(enabled) {
    isBroadcasting = enabled;
    const label = document.getElementById('broadcastLabel');
    const badge = document.getElementById('broadcastBadge');
    if (enabled) {
        label.innerText = "Đang phát sóng trực tiếp";
        label.className = "ml-2.5 text-xs font-bold text-rose-400";
        badge.classList.remove('hidden');
        broadcastSimState();
        showToast("📡 Bắt đầu phát sóng Cooking tới Học sinh!");
    } else {
        label.innerText = "Tắt phát sóng";
        label.className = "ml-2.5 text-xs font-semibold text-slate-300";
        badge.classList.add('hidden');
        showToast("Đã dừng phát sóng.");
    }
}

function broadcastSimState() {
    if (!ws || ws.readyState !== WebSocket.OPEN) return;
    ws.send(JSON.stringify({
        type: "broadcast_sim",
        lesson: LESSON_ID,
        sim_state: {
            simMode: simMode,
            stoveIsOn: stoveIsOn,
            temperature: cookingParams.temperature,
            particleMass: cookingParams.particleMass,
            extraCount: cookingParams.extraCount,
            showTrails: cookingParams.showTrails,
            bottomPlateTemp: bottomPlateTemp
        }
    }));
}

// --- 6. Thuật Toán Three.js 3D & Lan Tỏa Nhiệt Phân Lớp ---
function initThreeJS() {
    const container = document.getElementById('threeCanvasContainer');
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

    const ambientLight = new THREE.AmbientLight(0xffffff, 0.65);
    scene.add(ambientLight);
    const pointLight = new THREE.PointLight(0xffffff, 1.2);
    pointLight.position.set(20, 30, 20);
    scene.add(pointLight);

    createPotBoundary();
    initParticles();

    window.addEventListener('resize', onWindowResize);
    clock.start();
    animate();
}

function createPotBoundary() {
    const potGroup = new THREE.Group();

    const cylGeo = new THREE.CylinderGeometry(potRadius, potRadius, potHeight, 32);
    const wireMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, wireframe: true, transparent: true, opacity: 0.22 });
    potGroup.add(new THREE.Mesh(cylGeo, wireMat));

    const plateGeo = new THREE.CylinderGeometry(potRadius * 0.98, potRadius * 0.98, 0.8, 32);
    const plateMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4, metalness: 0.7, emissive: 0x000000 });
    bottomPlateMesh = new THREE.Mesh(plateGeo, plateMat);
    bottomPlateMesh.position.y = -potHeight / 2 - 0.4;
    potGroup.add(bottomPlateMesh);

    const ringGeo = new THREE.RingGeometry(potRadius * 0.25, potRadius * 0.88, 32);
    ringGeo.rotateX(-Math.PI / 2);
    const ringMat = new THREE.MeshBasicMaterial({ color: 0xf97316, transparent: true, opacity: 0.0, side: THREE.DoubleSide });
    const ringMesh = new THREE.Mesh(ringGeo, ringMat);
    ringMesh.position.y = -potHeight / 2 + 0.02;
    bottomPlateMesh.ring = ringMesh;
    potGroup.add(ringMesh);

    heatGlowLight = new THREE.PointLight(0xff4500, 0, 40);
    heatGlowLight.position.set(0, -potHeight / 2 + 1.0, 0);
    potGroup.add(heatGlowLight);

    scene.add(potGroup);
}

function initParticles() {
    particles = [];
    trackedLines = [];
    const total = 10 + cookingParams.extraCount;

    for (let i = 0; i < total; i++) {
        const isTracked = i < 10;
        const radius = isTracked ? 0.9 : 0.5;
        const mass = isTracked ? 1.0 : cookingParams.particleMass;
        const color = isTracked ? trackedColors[i] : 0x38bdf8;

        const geo = new THREE.SphereGeometry(radius, 16, 16);
        const mat = new THREE.MeshStandardMaterial({
            color: color, roughness: 0.3, metalness: 0.2,
            emissive: isTracked ? color : 0x000000,
            emissiveIntensity: isTracked ? 0.25 : 0.0
        });
        const mesh = new THREE.Mesh(geo, mat);

        let r = Math.random() * (potRadius - 4);
        let theta_pos = Math.random() * Math.PI * 2;
        let pos = new THREE.Vector3(r * Math.cos(theta_pos), (Math.random() - 0.5) * (potHeight - 4), r * Math.sin(theta_pos));
        mesh.position.copy(pos);
        scene.add(mesh);

        let initialTemp = getFluidTempAtY(pos.y);
        let speed = Math.sqrt(initialTemp) * (Math.random() * 0.8 + 0.4);
        let theta = Math.random() * Math.PI * 2;
        let phi = Math.acos((Math.random() * 2) - 1);
        let vel = new THREE.Vector3(speed * Math.sin(phi) * Math.cos(theta), speed * Math.sin(phi) * Math.sin(theta), speed * Math.cos(phi));

        particles.push({ mesh, pos, vel, radius, mass, temp: initialTemp, isTracked });

        if (isTracked) {
            const lineGeo = new THREE.BufferGeometry();
            const lineMat = new THREE.LineBasicMaterial({ color: color, transparent: true, opacity: 0.7 });
            const lineMesh = new THREE.Line(lineGeo, lineMat);
            lineMesh.visible = cookingParams.showTrails;
            scene.add(lineMesh);
            trackedLines.push({ mesh: lineMesh, points: [] });
        }
    }
}

function adjustExtraParticles() {
    let target = 10 + cookingParams.extraCount;
    while (particles.length > target && particles.length > 10) {
        let p = particles.pop();
        scene.remove(p.mesh);
    }
    while (particles.length < target) {
        let radius = 0.5, mass = cookingParams.particleMass, color = 0x38bdf8;
        const geo = new THREE.SphereGeometry(radius, 16, 16);
        const mat = new THREE.MeshStandardMaterial({ color: color, roughness: 0.3, metalness: 0.2 });
        const mesh = new THREE.Mesh(geo, mat);
        let r = Math.random() * (potRadius - 4);
        let theta_pos = Math.random() * Math.PI * 2;
        let pos = new THREE.Vector3(r * Math.cos(theta_pos), (Math.random() - 0.5) * (potHeight - 4), r * Math.sin(theta_pos));
        mesh.position.copy(pos);
        scene.add(mesh);
        let initialTemp = getFluidTempAtY(pos.y);
        let speed = Math.sqrt(initialTemp);
        let vel = new THREE.Vector3((Math.random()-0.5)*speed, (Math.random()-0.5)*speed, (Math.random()-0.5)*speed);
        particles.push({ mesh, pos, vel, radius, mass, temp: initialTemp, isTracked: false });
    }
}

function getFluidTempAtY(y) {
    let halfH = potHeight / 2;
    let norm = Math.max(0, Math.min(0.999, (y + halfH) / potHeight));
    let u = norm * NUM_LAYERS;
    let k = Math.floor(u);
    let frac = u - k;
    let nextK = Math.min(NUM_LAYERS - 1, k + 1);
    return layerTemps[k] * (1 - frac) + layerTemps[nextK] * frac;
}

function updateThermalPhysics(dt) {
    let targetPlate = stoveIsOn ? 5.0 : 0.1;
    let rate = stoveIsOn ? 0.9 : 0.45;
    bottomPlateTemp += (targetPlate - bottomPlateTemp) * (1 - Math.exp(-rate * dt));

    layerTemps[0] += (bottomPlateTemp - layerTemps[0]) * 1.8 * dt;

    let newTemps = new Float32Array(layerTemps);
    for (let k = 0; k < NUM_LAYERS - 1; k++) {
        let diff = layerTemps[k] - layerTemps[k + 1];
        let conduction = diff * 0.5 * dt;
        let convection = Math.max(0, diff) * 1.1 * dt;
        let flux = conduction + convection;
        newTemps[k] -= flux;
        newTemps[k + 1] += flux;
    }
    newTemps[NUM_LAYERS - 1] += (0.1 - newTemps[NUM_LAYERS - 1]) * 0.25 * dt;

    for (let k = 0; k < NUM_LAYERS; k++) {
        newTemps[k] += (0.1 - newTemps[k]) * 0.03 * dt;
        layerTemps[k] = Math.max(0.1, Math.min(5.0, newTemps[k]));
    }

    let sum = 0;
    for (let k = 0; k < NUM_LAYERS; k++) sum += layerTemps[k];
    cookingParams.temperature = sum / NUM_LAYERS;

    document.getElementById('tempValText').innerText = cookingParams.temperature.toFixed(1);
    document.getElementById('bottomTempText').innerText = layerTemps[0].toFixed(1);
    document.getElementById('topTempText').innerText = layerTemps[NUM_LAYERS - 1].toFixed(1);

    let pct = Math.min(100, Math.max(2, (cookingParams.temperature / 5.0) * 100));
    document.getElementById('tempBarFill').style.width = pct + '%';

    if (bottomPlateMesh && bottomPlateMesh.material) {
        let heatRatio = Math.max(0, (bottomPlateTemp - 0.1) / 4.9);
        bottomPlateMesh.material.emissive.setRGB(heatRatio * 0.95, heatRatio * 0.35, heatRatio * 0.05);
        bottomPlateMesh.material.emissiveIntensity = heatRatio * 1.8;
        if (bottomPlateMesh.ring) bottomPlateMesh.ring.material.opacity = heatRatio * 0.85;
    }
    if (heatGlowLight) {
        let heatRatio = Math.max(0, (bottomPlateTemp - 0.1) / 4.9);
        heatGlowLight.intensity = heatRatio * 3.0;
    }
}

function animate() {
    animationFrameId = requestAnimationFrame(animate);
    let dt = Math.min(clock.getDelta(), 0.05);
    if (dt <= 0) return;

    updateThermalPhysics(dt);

    let halfH = potHeight / 2;
    let currentTemp = cookingParams.temperature;

    for (let i = 0; i < particles.length; i++) {
        let p = particles[i];
        let fluidTemp = getFluidTempAtY(p.pos.y);
        p.temp += (fluidTemp - p.temp) * 0.8 * dt;

        let targetSpeed = Math.sqrt(p.temp) * 1.8 / Math.sqrt(p.mass);
        let currentSpeed = p.vel.length();
        if (currentSpeed > 0.001) {
            p.vel.multiplyScalar(1 + (targetSpeed / currentSpeed - 1) * 0.3 * dt);
        }

        // Lực nổi đối lưu
        let buoyancy = (p.temp - currentTemp) * 0.45;
        p.vel.y += buoyancy * dt;

        p.pos.addScaledVector(p.vel, dt * 10);

        // Va chạm thành nồi
        let r = Math.sqrt(p.pos.x * p.pos.x + p.pos.z * p.pos.z);
        let maxR = potRadius - p.radius;
        if (r > maxR) {
            p.pos.x = (p.pos.x / r) * maxR;
            p.pos.z = (p.pos.z / r) * maxR;
            let nx = p.pos.x / r;
            let nz = p.pos.z / r;
            let dot = p.vel.x * nx + p.vel.z * nz;
            if (dot > 0) {
                p.vel.x -= 2 * dot * nx;
                p.vel.z -= 2 * dot * nz;
            }
        }

        if (p.pos.y - p.radius < -halfH) {
            p.pos.y = -halfH + p.radius;
            p.vel.y = Math.abs(p.vel.y) * 0.95;
            p.temp += (bottomPlateTemp - p.temp) * 0.6;
        } else if (p.pos.y + p.radius > halfH) {
            p.pos.y = halfH - p.radius;
            p.vel.y = -Math.abs(p.vel.y) * 0.95;
        }

        // Va chạm giữa các hạt
        for (let j = i + 1; j < particles.length; j++) {
            let p2 = particles[j];
            let distVec = new THREE.Vector3().subVectors(p2.pos, p.pos);
            let dist = distVec.length();
            let minDist = p.radius + p2.radius;
            if (dist < minDist) {
                let normal = distVec.clone().normalize();
                let overlap = 0.5 * (minDist - dist);
                p.pos.addScaledVector(normal, -overlap);
                p2.pos.addScaledVector(normal, overlap);

                let kx = p.vel.x - p2.vel.x;
                let ky = p.vel.y - p2.vel.y;
                let kz = p.vel.z - p2.vel.z;
                let pn = kx * normal.x + ky * normal.y + kz * normal.z;
                if (pn > 0) {
                    let factor = (2 * pn) / (p.mass + p2.mass);
                    p.vel.addScaledVector(normal, -factor * p2.mass);
                    p2.vel.addScaledVector(normal, factor * p.mass);

                    let dTemp = (p2.temp - p.temp) * 0.25;
                    p.temp += dTemp;
                    p2.temp -= dTemp;
                }
            }
        }

        p.mesh.position.copy(p.pos);

        if (p.isTracked && cookingParams.showTrails) {
            let trail = trackedLines[i];
            trail.points.push(p.pos.clone());
            if (trail.points.length > 50) trail.points.shift();
            trail.mesh.geometry.dispose();
            trail.mesh.geometry = new THREE.BufferGeometry().setFromPoints(trail.points);
        }
    }

    if (controls) controls.update();
    renderer.render(scene, camera);
}

function onWindowResize() {
    if (simMode !== 'micro' || !renderer || !camera) return;
    const container = document.getElementById('threeCanvasContainer');
    if (!container) return;
    camera.aspect = container.clientWidth / container.clientHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(container.clientWidth, container.clientHeight);
}

window.addEventListener('load', () => {
    initWebSocket();
});
