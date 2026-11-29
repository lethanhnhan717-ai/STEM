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
        document.getElementById('connStatusText').innerText = "Đã kết nối Server";
        document.getElementById('connStatusBadge').className = "flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-semibold bg-emerald-950/60 text-emerald-400 border border-emerald-500/30";

        // Đăng ký vai trò Teacher với máy chủ
        ws.send(JSON.stringify({ type: "teacher_join" }));
        showToast("✅ Kết nối máy chủ thành công!");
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
        document.getElementById('connStatusText').innerText = "Mất kết nối Server";
        document.getElementById('connStatusBadge').className = "flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-semibold bg-rose-950/60 text-rose-400 border border-rose-500/30";
        // Tự động thử kết nối lại sau 2.5 giây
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
        unlockText.innerText = "Khóa Đáp Án (Học sinh đang xem)";
        unlockIcon.innerText = "🔒";
        unlockBtn.className = "bg-amber-600 hover:bg-amber-500 text-white font-semibold text-xs md:text-sm px-4 py-2 rounded-xl transition-all shadow-lg flex items-center gap-1.5";
        lockStatus.innerText = "Đã mở khóa đáp án";
        lockStatus.className = "text-xs text-emerald-400 font-medium";
    } else {
        unlockText.innerText = "Mở Khóa Đáp Án Cho Học Sinh";
        unlockIcon.innerText = "🔓";
        unlockBtn.className = "bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs md:text-sm px-4 py-2 rounded-xl transition-all shadow-lg shadow-indigo-600/30 flex items-center gap-1.5";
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

    // Vẽ các biểu đồ thống kê
    renderScoreDistributionChart(stats.score_distribution);
    renderQuestionsCharts(stats.questions_stats);

    // Render bảng danh sách học sinh
    renderStudentsTable(stats.students_list);
}

// --- 4. Vẽ Biểu Đồ Bằng Plotly ---
function renderScoreDistributionChart(scoreDist) {
    const x = ['0 điểm', '1 điểm', '2 điểm', '3 điểm', '4 điểm', '5 điểm (Tuyệt đối)'];
    const y = [scoreDist[0] || 0, scoreDist[1] || 0, scoreDist[2] || 0, scoreDist[3] || 0, scoreDist[4] || 0, scoreDist[5] || 0];

    const trace = {
        x: x,
        y: y,
        type: 'bar',
        marker: {
            color: ['#f43f5e', '#fb923c', '#facc15', '#38bdf8', '#818cf8', '#10b981'],
            line: { color: 'rgba(255,255,255,0.2)', width: 1 }
        },
        text: y.map(v => v > 0 ? `${v} HS` : ''),
        textposition: 'auto',
        hoverinfo: 'x+y'
    };

    const layout = {
        paper_bgcolor: 'rgba(0,0,0,0)',
        plot_bgcolor: 'rgba(0,0,0,0)',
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

        // Cập nhật badge tỷ lệ đúng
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

        // Màu sắc: Đáp án đúng A sẽ có viền sáng xanh lá, các đáp án khác là slate/indigo
        const colors = ['#10b981', '#64748b', '#64748b', '#64748b'];
        const borderColors = ['#34d399', 'transparent', 'transparent', 'transparent'];

        const trace = {
            x: optionsLabels,
            y: counts,
            type: 'bar',
            marker: {
                color: colors,
                line: { color: borderColors, width: 2 }
            },
            text: pcts.map((p, idx) => counts[idx] > 0 ? `${counts[idx]} (${p}%)` : '0'),
            textposition: 'auto',
            hoverinfo: 'x+y'
        };

        const layout = {
            paper_bgcolor: 'rgba(0,0,0,0)',
            plot_bgcolor: 'rgba(0,0,0,0)',
            font: { color: '#cbd5e1', family: 'Inter', size: 10 },
            margin: { l: 25, r: 15, t: 10, b: 30 },
            xaxis: { gridcolor: '#1e293b' },
            yaxis: { gridcolor: '#334155' },
            showlegend: false
        };

        Plotly.react(elemId, [trace], layout, { responsive: true, displayModeBar: false });
    });
}

// --- 5. Bảng Danh Sách Học Sinh ---
function renderStudentsTable(students) {
    const tbody = document.getElementById('studentsTableBody');
    const countBadge = document.getElementById('studentsCountBadge');
    if (!tbody || !students) return;

    countBadge.innerText = `${students.length} học sinh`;

    if (students.length === 0) {
        tbody.innerHTML = `<tr><td colspan="9" class="p-6 text-center text-slate-500">Chưa có học sinh nào kết nối.</td></tr>`;
        return;
    }

    let html = '';
    students.forEach((s, idx) => {
        const statusBadge = s.submitted 
            ? `<span class="bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 px-2 py-0.5 rounded text-[11px] font-semibold">Đã nộp lúc ${s.submitted_at || ''}</span>`
            : `<span class="bg-amber-500/20 text-amber-400 border border-amber-500/30 px-2 py-0.5 rounded text-[11px]">Đang làm bài</span>`;

        const scoreBadge = s.submitted
            ? `<span class="font-extrabold text-sm ${s.score >= 4 ? 'text-emerald-400' : (s.score >= 3 ? 'text-indigo-400' : 'text-rose-400')}">${s.score} / 5</span>`
            : `<span class="text-slate-500">-</span>`;

        // Render câu 1 -> 5
        let qCells = '';
        for (let q = 1; q <= 5; q++) {
            if (s.submitted) {
                const isCorrect = s.answers && s.answers[q] === 0;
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

        // Gộp các ghi chú của học sinh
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

    document.getElementById('tabBtnAnalytics').className = `tab-btn px-4 py-2.5 rounded-xl font-semibold text-xs md:text-sm flex items-center gap-2 ${tab === 'analytics' ? 'active' : ''}`;
    document.getElementById('tabBtnSim').className = `tab-btn px-4 py-2.5 rounded-xl font-semibold text-xs md:text-sm flex items-center gap-2 ${tab === 'sim' ? 'active' : ''}`;
    document.getElementById('tabBtnStudents').className = `tab-btn px-4 py-2.5 rounded-xl font-semibold text-xs md:text-sm flex items-center gap-2 ${tab === 'students' ? 'active' : ''}`;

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
        if (btn) btn.innerText = "Đã copy!";
        showToast("📋 Đã copy link tham gia của Học sinh!");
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

// --- 9. Thuật Toán Mô Phỏng Mẫu Giảng Dạy (Sim Engine) ---
function updateSimContext() {
    simState.dim = parseInt(document.getElementById('simDimSelect').value);
    const title = document.getElementById('simContextTitle');
    const desc = document.getElementById('simContextDesc');
    if (simState.dim === 1) {
        title.innerHTML = "🚶‍♂️ Con hẻm hẹp (1D)";
        desc.innerText = "Gã say chỉ tiến hoặc lùi với xác suất 50-50. Đồ thị trái vẽ Vị trí theo Thời gian.";
    } else if (simState.dim === 2) {
        title.innerHTML = "🚶‍♂️ Quảng trường (2D)";
        desc.innerText = "Gã say đi ngẫu nhiên 4 hướng. Đồ thị trái vẽ mặt bằng quảng trường nhìn từ trên xuống.";
    } else if (simState.dim === 3) {
        title.innerHTML = "🚁 Không gian 3D (Drone ngẫu nhiên)";
        desc.innerText = "Bay hỗn loạn 6 hướng trong không gian. Kiểm chứng định lý George Pólya (xác suất về nhà chỉ ~34%).";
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
    const bg = 'rgba(0,0,0,0)';
    const gridCol = '#1e293b';
    const zeroCol = '#94a3b8';

    let layout = {
        paper_bgcolor: bg, plot_bgcolor: bg,
        font: { color: '#e2e8f0', family: 'Inter', size: 11 },
        margin: { l: 40, r: 20, t: 40, b: 40 },
        showlegend: false,
        hovermode: false,
        transition: { duration: 0 }
    };

    if (simState.dim === 1) {
        layout.title = 'Vị trí theo thời gian (1D)';
        layout.xaxis = { title: 'Số bước (Thời gian)', range: [0, simState.steps], gridcolor: gridCol };
        layout.yaxis = { title: 'Tọa độ X', range: [-simState.maxLimit, simState.maxLimit], gridcolor: gridCol, zerolinecolor: '#ef4444' };
    } else if (simState.dim === 2) {
        layout.title = 'Mặt bằng quảng trường (2D)';
        layout.xaxis = { title: 'Trục X', range: [-simState.maxLimit, simState.maxLimit], gridcolor: gridCol, zerolinecolor: zeroCol };
        layout.yaxis = { title: 'Trục Y', range: [-simState.maxLimit, simState.maxLimit], gridcolor: gridCol, zerolinecolor: zeroCol, scaleanchor: 'x' };
    } else if (simState.dim === 3) {
        layout.title = 'Không gian bay 3D';
        layout.margin = { l: 0, r: 0, t: 30, b: 0 };
        layout.scene = {
            xaxis: { title: 'X', range: [-simState.maxLimit, simState.maxLimit], gridcolor: gridCol, backgroundcolor: '#0f172a' },
            yaxis: { title: 'Y', range: [-simState.maxLimit, simState.maxLimit], gridcolor: gridCol, backgroundcolor: '#0f172a' },
            zaxis: { title: 'Z', range: [-simState.maxLimit, simState.maxLimit], gridcolor: gridCol, backgroundcolor: '#0f172a' }
        };
    }
    return layout;
}

function getSimDistLayout() {
    return {
        paper_bgcolor: 'rgba(0,0,0,0)', plot_bgcolor: 'rgba(0,0,0,0)',
        font: { color: '#e2e8f0', family: 'Inter', size: 11 },
        margin: { l: 40, r: 20, t: 40, b: 40 },
        showlegend: false,
        hovermode: false,
        title: 'Khoảng cách so với Gốc ban đầu',
        xaxis: { title: 'Số bước', range: [0, simState.steps], gridcolor: '#1e293b' },
        yaxis: { title: 'Khoảng cách (d)', range: [0, simState.maxDist], gridcolor: '#1e293b', zerolinecolor: '#94a3b8' },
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
        label.innerText = "Đang phát sóng trực tiếp";
        label.className = "ml-2.5 text-xs font-bold text-rose-400";
        badge.classList.remove('hidden');
        broadcastSimState();
        showToast("📡 Bắt đầu phát sóng mô phỏng tới Học sinh!");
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
});
