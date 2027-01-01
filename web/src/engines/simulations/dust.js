import L from 'leaflet';
import osm from './hcm-osm.json';
import osmStreets from './hcm-streets.json';

(function () {
    "use strict";

    // ============================================================================
    // 0. TOAST & TAB SWITCHING + 5-QUESTION PRE-SIMULATION QUIZ
    // ============================================================================
    let toastTimer = null;
    function showToast(msg) {
        const el = document.getElementById('dustToast');
        if (!el) return;
        el.innerHTML = msg;
        el.classList.add('show');
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => {
            el.classList.remove('show');
        }, 3000);
    }

    const dustQuizQuestions = [
        {
            id: 1,
            topic: "Gió mùa & luồng gió qua khe cao ốc",
            question: "Vào mùa khô tại TP.HCM, gió Đông – Đông Nam thổi từ khu vực cảng Cát Lái về phía trung tâm. Khi luồng gió thổi mạnh lên và lùa qua khe hẹp giữa hai dãy cao ốc, vệt bụi mịn PM2.5 thay đổi thế nào?",
            options: [
                "Vệt bụi kéo dài theo chiều gió, lùa nhanh qua khe hẹp giữa các tòa nhà nhưng lại quẩn xoáy lâu hơn ở khoảng khuất gió phía sau cao ốc.",
                "Đám bụi chỉ bốc thẳng lên cao ngay tại khu vực cảng chứ không trôi sang các quận lân cận.",
                "Luồng bụi bị dội ngược hoàn toàn về phía biển ngược với chiều gió thổi.",
                "Nhà cao tầng và tốc độ gió không làm thay đổi hình dạng hay hướng trôi của đám bụi."
            ],
            correct: 0,
            explanation: "Gió vừa đẩy bụi trôi về cuối gió vừa bị các khối nhà cao tầng chặn và bẻ hướng. Ở khe hẹp giữa hai tòa nhà gió lùa mạnh cuốn bụi đi nhanh hơn, còn vùng khuất gió sau lưng tòa nhà lại sinh xoáy nhẹ khiến bụi nán lại lâu hơn."
        },
        {
            id: 2,
            topic: "Không khí tù đọng buổi sáng sớm",
            question: "Nhiều buổi sáng sớm mùa khô ở TP.HCM trời lặng gió, lớp không khí mát sát mặt đất ít xáo trộn lên cao đúng vào giờ cao điểm xe cộ đông đúc. Điều gì thường xảy ra với nồng độ bụi mịn?",
            options: [
                "Khói bụi từ dòng xe và mặt đường khó thoát lên cao, bị giữ lại giữa các dãy nhà làm chỉ số chất lượng không khí nhanh chóng chuyển sang mức xấu.",
                "Không khí càng đứng gió thì khói bụi càng tự loãng ra khắp thành phố nhanh hơn lúc có gió mạnh.",
                "Bụi mịn lập tức lắng sạch xuống mặt đường ngay khi vừa thoát ra khỏi ống xả.",
                "Nồng độ bụi buổi sáng đứng gió luôn thấp hơn buổi trưa nắng và có gió thoáng."
            ],
            correct: 0,
            explanation: "Khi gió yếu và không khí ít đối lưu lên cao, các tuyến phố có nhà cao tầng hai bên giống như một lòng máng giữ khói xe ngay ở tầm hít thở. Bạn có thể chọn kịch bản Sáng nghịch nhiệt trong mô phỏng để quan sát bụi tích tụ quanh các trục đường lớn."
        },
        {
            id: 3,
            topic: "Mưa rào & mảng cây xanh đô thị",
            question: "Một cơn mưa rào buổi chiều kết hợp với các mảng tường phủ cây xanh trên tòa nhà giúp cải thiện bụi mịn PM2.5 trong thành phố theo cách nào?",
            options: [
                "Mưa rào rửa trôi bụi trên diện rộng làm không khí sạch nhanh, còn tán lá và tường cây xanh giữ lại một phần hạt bụi bay tạt qua bề mặt công trình.",
                "Mưa rào chỉ làm ướt mặt đường chứ không ảnh hưởng đến lượng bụi đang lơ lửng trong không khí.",
                "Tường bê tông trơn nhẵn giữ bụi tốt hơn nhiều lần so với bề mặt phủ cây xanh.",
                "Cơn mưa làm bụi mịn tập trung đặc hơn ở tầng thấp suốt nhiều giờ sau đó."
            ],
            correct: 0,
            explanation: "Hạt mưa rơi xuống cuốn theo bụi lơ lửng trên toàn khu vực nên nồng độ PM2.5 giảm rất nhanh. Trong khi đó, bề mặt lá cây có độ nhám giúp giữ lại một phần bụi va vào mặt tường thay vì để bụi bật ngược trở lại dòng gió như tường bê tông nhẵn."
        },
        {
            id: 4,
            topic: "Gió giật quanh nhà cao tầng & số đo cảm biến",
            question: "Ở các tuyến phố nhiều nhà cao tầng và xe lớn chạy qua, gió thường giật và đổi nhịp liên tục. Khi đó đường biểu diễn PM2.5 theo thời gian tại trạm đo có đặc điểm gì?",
            options: [
                "Đường đo nhấp nhô lên xuống liên tục quanh mức trung bình, giống tín hiệu cảm biến chất lượng không khí ngoài thực tế.",
                "Luôn là một đường thẳng nằm ngang hoàn toàn cố định từ đầu đến cuối.",
                "Giảm ngay về mức 0 ngay khi xuất hiện gió xoáy quanh tòa nhà.",
                "Chỉ thay đổi một lần duy nhất lúc bắt đầu rồi giữ nguyên không dao động."
            ],
            correct: 0,
            explanation: "Các luồng gió xoáy nhỏ quanh góc nhà và đuôi xe làm từng đợt khí giàu bụi rồi ít bụi lần lượt lướt qua đầu thu cảm biến. Bạn có thể mở mục Tùy chọn nâng cao và tăng thanh Nhiễu gió giật để thấy đường đồ thị chuyển từ mượt sang nhấp nhô thực tế."
        },
        {
            id: 5,
            topic: "Khói xe di chuyển & bụi cuốn mặt đường",
            question: "Khi đoàn xe tải và tàu hàng chạy liên tục dọc các trục đường lớn và tuyến sông, đồng thời cuốn thêm bụi khô trên mặt đường, bản đồ bụi mịn thay đổi ra sao?",
            options: [
                "Mỗi xe và tàu để lại một dải khói kéo dài trôi theo gió; xe chạy càng nhanh càng cuốn thêm bụi đường và cộng dồn với các ống khói cố định ở phía cuối gió.",
                "Xe đang chạy nhanh thì khói bụi bị triệt tiêu ngay sau xe nên không tạo thành vệt bụi.",
                "Khi hai luồng khói bụi từ xe cộ và nhà máy gặp nhau, chúng tự khử nhau làm không khí sạch hơn.",
                "Bụi từ phương tiện giao thông chỉ nằm cố định tại bến xuất phát chứ không đi theo hành trình của xe."
            ],
            correct: 0,
            explanation: "Nguồn thải từ giao thông vừa di chuyển dọc tuyến đường vừa khuấy tung lớp bụi mịn nằm sẵn trên mặt nhựa khô. Khi các dải bụi này trôi về cuối gió và nhập vào luồng khói từ khu công nghiệp hoặc cảng, khu vực hạ lưu sẽ xuất hiện điểm nóng ô nhiễm rõ rệt."
        }
    ];

    let userQuizAnswers = {};
    let userQuizNotes = {};
    let quizSubmitted = false;
    let currentDustTab = 'sim';
    let lastDustQuizKeySig = '';

    function dustRandomInt(maxExclusive) {
        if (typeof window !== 'undefined' && window.crypto && window.crypto.getRandomValues) {
            const buf = new Uint32Array(1);
            window.crypto.getRandomValues(buf);
            return buf[0] % maxExclusive;
        }
        return Math.floor(Math.random() * maxExclusive);
    }

    function shuffleDustArray(arr) {
        for (let i = arr.length - 1; i > 0; i--) {
            const j = dustRandomInt(i + 1);
            const tmp = arr[i];
            arr[i] = arr[j];
            arr[j] = tmp;
        }
        return arr;
    }

    function shuffleDustQuizQuestions() {
        dustQuizQuestions.forEach((q) => {
            if (!q._baseOptions) {
                q._baseOptions = q.options.slice();
                q._baseCorrect = q.correct;
            }
        });

        let targetSlots = [0, 1, 2, 3, dustRandomInt(4)];
        for (let attempt = 0; attempt < 12; attempt++) {
            targetSlots = shuffleDustArray([0, 1, 2, 3, dustRandomInt(4)]);
            const sig = targetSlots.join(',');
            if (sig !== lastDustQuizKeySig) {
                lastDustQuizKeySig = sig;
                break;
            }
        }

        dustQuizQuestions.forEach((q, qIdx) => {
            const targetCorrectIdx = targetSlots[qIdx];
            const distractorOrigIndices = [0, 1, 2, 3].filter((idx) => idx !== q._baseCorrect);
            shuffleDustArray(distractorOrigIndices);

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

    function renderDustQuiz() {
        const container = document.getElementById('quizCardsList');
        if (!container) return;

        const letters = ['A', 'B', 'C', 'D'];
        let html = '';

        dustQuizQuestions.forEach((q) => {
            let optsHtml = '';
            q.options.forEach((optText, idx) => {
                const isSelected = userQuizAnswers[q.id] === idx;
                let cls = '';
                if (quizSubmitted) {
                    if (idx === q.correct) cls = 'correct';
                    else if (isSelected && idx !== q.correct) cls = 'incorrect';
                } else if (isSelected) {
                    cls = 'selected';
                }

                optsHtml += `
                    <div class="ds-quiz-opt ${cls}" onclick="window.selectDustQuizOption(${q.id}, ${idx})">
                        <div class="ds-opt-letter">${letters[idx]}</div>
                        <div>${optText}</div>
                    </div>
                `;
            });

            let statusHtml = '';
            if (quizSubmitted) {
                if (userQuizAnswers[q.id] === q.correct) {
                    statusHtml = `<span class="ds-badge ds-badge-success">Đúng</span>`;
                } else if (userQuizAnswers[q.id] !== undefined) {
                    statusHtml = `<span class="ds-badge ds-badge-danger">Chưa đúng</span>`;
                } else {
                    statusHtml = `<span class="ds-badge ds-badge-neutral">Chưa chọn</span>`;
                }
            }

            const noteVal = userQuizNotes[q.id] || '';
            const expStyle = quizSubmitted ? 'display:block;' : 'display:none;';

            html += `
                <div class="ds-quiz-card">
                    <div class="ds-quiz-meta">
                        <span class="ds-quiz-topic">Câu ${q.id} • ${q.topic}</span>
                        ${statusHtml}
                    </div>
                    <p class="ds-quiz-q">${q.question}</p>
                    <div class="ds-quiz-options">
                        ${optsHtml}
                    </div>
                    <input type="text" value="${noteVal.replace(/"/g, '&quot;')}"
                        oninput="window.updateDustQuizNote(${q.id}, this.value)"
                        placeholder="Ghi chú nhanh lý do bạn chọn phương án này (không bắt buộc)..."
                        class="ds-quiz-note">
                    <div class="ds-quiz-explain" style="${expStyle}">
                        <b>Giải thích:</b> ${q.explanation}
                    </div>
                </div>
            `;
        });

        container.innerHTML = html;
        updateDustQuizProgress();
    }

    function updateDustQuizProgress() {
        const count = Object.keys(userQuizAnswers).length;
        const countEl = document.getElementById('quizAnsweredCount');
        const barEl = document.getElementById('quizProgressBar');
        const badgeEl = document.getElementById('quizBadgeCounter');
        if (countEl) countEl.textContent = count;
        if (barEl) barEl.style.width = `${(count / 5) * 100}%`;
        if (badgeEl) badgeEl.textContent = `${count}/5`;
    }

    window.selectDustQuizOption = function (qId, optIdx) {
        if (quizSubmitted) return;
        userQuizAnswers[qId] = optIdx;
        renderDustQuiz();

        const q = dustQuizQuestions.find((item) => item.id === qId);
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
    };

    window.updateDustQuizNote = function (qId, val) {
        userQuizNotes[qId] = val;
        if (window.StemLogger) {
            window.StemLogger.recordQuizNote(qId, val);
        }
    };

    window.submitDustQuiz = function () {
        const count = Object.keys(userQuizAnswers).length;
        if (count === 0) {
            showToast('Hãy chọn ít nhất 1 câu trả lời dự đoán trước khi nộp.');
            return;
        }
        quizSubmitted = true;
        let score = 0;
        dustQuizQuestions.forEach((q) => {
            if (userQuizAnswers[q.id] === q.correct) score++;
        });
        renderDustQuiz();

        const banner = document.getElementById('quizScoreBanner');
        const icon = document.getElementById('quizScoreIcon');
        const title = document.getElementById('quizScoreTitle');
        const desc = document.getElementById('quizScoreDesc');
        if (banner) {
            banner.classList.remove('hidden');
            icon.textContent = `Kết quả: ${score}/5`;
            if (score >= 4) {
                title.textContent = `Rất tốt! Bạn dự đoán đúng ${score}/5 câu.`;
                desc.textContent = 'Hãy chuyển sang Bản đồ TP.HCM để thử vẽ tòa nhà, thả tuyến xe và quan sát thực tế.';
            } else if (score >= 2) {
                title.textContent = `Bạn dự đoán đúng ${score}/5 câu.`;
                desc.textContent = 'Xem nhanh phần giải thích bên dưới mỗi câu, sau đó mở Bản đồ TP.HCM để quan sát vệt bụi mịn.';
            } else {
                title.textContent = `Đã ghi nhận dự đoán (${score}/5 câu đúng).`;
                desc.textContent = 'Hãy đọc phần giải thích bên dưới và mở Bản đồ mô phỏng TP.HCM để trực tiếp kéo các thanh trượt kiểm chứng.';
            }
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
        showToast(`Đã chấm phiếu dự đoán: ${score}/5 câu đúng.`);
        if (window.StemLogger) {
            window.StemLogger.recordQuizSubmit({
                score: score,
                totalQuestions: dustQuizQuestions.length
            });
        }
    };

    window.resetDustQuiz = function () {
        userQuizAnswers = {};
        userQuizNotes = {};
        quizSubmitted = false;
        shuffleDustQuizQuestions();
        if (window.StemLogger) {
            window.StemLogger.recordQuizReset(dustQuizQuestions);
        }
        const banner = document.getElementById('quizScoreBanner');
        if (banner) {
            banner.classList.add('hidden');
            banner.classList.remove('flex');
        }
        renderDustQuiz();
        showToast('Đã làm mới và xáo trộn lại thứ tự đáp án.');
    };

    let hcmMap = null;
    window.switchDustTab = function (tab) {
        if (tab === currentDustTab) return;
        const prevTab = currentDustTab;
        currentDustTab = tab;

        const simView = document.getElementById('simViewContainer');
        const quizView = document.getElementById('quizViewContainer');
        const btnSim = document.getElementById('tabBtnSim');
        const btnQuiz = document.getElementById('tabBtnQuiz');

        if (tab === 'quiz') {
            simView.classList.add('hidden');
            quizView.classList.remove('hidden');
            btnSim.classList.remove('active');
            btnQuiz.classList.add('active');
            renderDustQuiz();
        } else {
            quizView.classList.add('hidden');
            simView.classList.remove('hidden');
            btnQuiz.classList.remove('active');
            btnSim.classList.add('active');
            if (hcmMap) {
                setTimeout(() => hcmMap.invalidateSize(), 60);
            }
        }

        if (window.StemLogger) {
            window.StemLogger.logEvent('view_switch', 'main_tab', prevTab, tab);
        }
    };

    // ============================================================================
    // 1. HO CHI MINH CITY GEOGRAPHIC COORDINATES & GIS MAP DATA
    //    Domain: 10.66°N -> 10.88°N (24.5 km), 106.56°E -> 106.82°E (28.0 km)
    // ============================================================================
    const NX = 88;
    const NY = 88;
    const N_CELLS = NX * NY;
    const DX = 1.0;
    const DY = 1.0;
    const MAX_CONCENTRATION = 500.0;

    const LON_MIN = 106.56, LON_MAX = 106.82;
    const LAT_MIN = 10.66,  LAT_MAX = 10.88;

    function latLonToGrid(lat, lon) {
        const gx = ((lon - LON_MIN) / (LON_MAX - LON_MIN)) * (NX - 1);
        const gy = ((lat - LAT_MIN) / (LAT_MAX - LAT_MIN)) * (NY - 1);
        return { x: Math.round(gx), y: Math.round(gy), fx: gx, fy: gy };
    }

    function gridToLatLon(gx, gy) {
        const lon = LON_MIN + (gx / (NX - 1)) * (LON_MAX - LON_MIN);
        const lat = LAT_MIN + (gy / (NY - 1)) * (LAT_MAX - LAT_MIN);
        return { lat, lon };
    }

    const HCM_LANDMARKS = [
        { name: "Quận 1", sub: "Bến Thành", lat: 10.773, lon: 106.698, major: true },
        { name: "Quận 3", sub: "Hồ Con Rùa", lat: 10.783, lon: 106.688, major: false },
        { name: "Quận 4", sub: "Khánh Hội", lat: 10.758, lon: 106.705, major: false },
        { name: "Quận 5", sub: "Chợ Lớn", lat: 10.754, lon: 106.663, major: true },
        { name: "Quận 6", sub: "Phú Lâm", lat: 10.746, lon: 106.632, major: false },
        { name: "Quận 7", sub: "Phú Mỹ Hưng", lat: 10.730, lon: 106.722, major: true },
        { name: "Quận 8", sub: "Kênh Đôi", lat: 10.724, lon: 106.628, major: false },
        { name: "Quận 10", sub: "Ngã 6 Dân Chủ", lat: 10.772, lon: 106.668, major: false },
        { name: "Quận 11", sub: "Đầm Sen", lat: 10.765, lon: 106.642, major: false },
        { name: "Quận 12", sub: "An Sương", lat: 10.852, lon: 106.628, major: true },
        { name: "Q. Bình Thạnh", sub: "Hàng Xanh", lat: 10.803, lon: 106.712, major: true },
        { name: "Q. Tân Bình", sub: "Sân bay TSN", lat: 10.814, lon: 106.654, major: true },
        { name: "Q. Tân Phú", sub: "Tân Kỳ Tân Quý", lat: 10.792, lon: 106.625, major: false },
        { name: "Q. Phú Nhuận", sub: "Nguyễn Văn Trỗi", lat: 10.799, lon: 106.680, major: false },
        { name: "Q. Gò Vấp", sub: "Quang Trung", lat: 10.838, lon: 106.668, major: true },
        { name: "Q. Bình Tân", sub: "KCN Vĩnh Lộc", lat: 10.768, lon: 106.598, major: true },
        { name: "TP. Thủ Đức", sub: "Thủ Thiêm - Thảo Điền", lat: 10.792, lon: 106.742, major: true },
        { name: "TP. Thủ Đức (Bắc)", sub: "Khu Công Nghệ Cao", lat: 10.846, lon: 106.775, major: true },
        { name: "Cảng Cát Lái", sub: "Nam Thủ Đức", lat: 10.758, lon: 106.786, major: true },
        { name: "H. Nhà Bè", sub: "KCN Hiệp Phước", lat: 10.684, lon: 106.740, major: true },
        { name: "H. Bình Chánh", sub: "Cửa ngõ Tây Nam", lat: 10.702, lon: 106.595, major: true }
    ].map(lm => {
        const g = latLonToGrid(lm.lat, lm.lon);
        return { ...lm, gx: g.fx, gy: g.fy };
    });

    const SAIGON_RIVER_LATLON = [
        [10.880, 106.692], [10.860, 106.706], [10.842, 106.712],
        [10.828, 106.710], [10.818, 106.726], [10.824, 106.738],
        [10.808, 106.746], [10.798, 106.730], [10.788, 106.714],
        [10.775, 106.707],
        [10.762, 106.709], [10.752, 106.728], [10.744, 106.744],
        [10.752, 106.768], [10.742, 106.788],
        [10.715, 106.765], [10.685, 106.758], [10.660, 106.762]
    ].map(pt => latLonToGrid(pt[0], pt[1]));

    function findNearestLandmark(gx, gy) {
        let best = HCM_LANDMARKS[0];
        let minD2 = Infinity;
        for (let i = 0; i < HCM_LANDMARKS.length; i++) {
            const lm = HCM_LANDMARKS[i];
            const dx = lm.gx - gx;
            const dy = lm.gy - gy;
            const d2 = dx * dx + dy * dy;
            if (d2 < minD2) {
                minD2 = d2;
                best = lm;
            }
        }
        return best;
    }

    function initLeafletMap() {
        try {
            const bounds = L.latLngBounds(
                L.latLng(LAT_MIN, LON_MIN),
                L.latLng(LAT_MAX, LON_MAX)
            );
            hcmMap = L.map('hcmLeafletMap', {
                zoomControl: false,
                dragging: false,
                scrollWheelZoom: false,
                doubleClickZoom: false,
                boxZoom: false,
                keyboard: false,
                touchZoom: false,
                attributionControl: false
            });
            hcmMap.fitBounds(bounds, { animate: false, padding: [0, 0] });
        } catch (err) {
            console.warn("Leaflet offline fallback active:", err);
        }
    }

    // ============================================================================
    // 2. PRE-ALLOCATED TYPED ARRAYS FOR 60 FPS ZERO-ALLOCATION SIMULATION
    // ============================================================================
    let C = new Float32Array(N_CELLS);
    let C_next = new Float32Array(N_CELLS);

    // Urban Buildings Mask & Extruded 3D Height Field
    const obstacleMask = new Uint8Array(N_CELLS);    // 0 = air (Ω_air), 1 = solid building (B_b)
    const obstacleHeight = new Float32Array(N_CELLS); // Visual height (100..230) for 3D skyscraper prisms

    // 2D Incompressible CFD Flow Arrays: u(x,y), Pressure p, Divergence, Vorticity, Face Fluxes
    let uX = new Float32Array(N_CELLS);
    let uY = new Float32Array(N_CELLS);
    let uX_star = new Float32Array(N_CELLS);
    let uY_star = new Float32Array(N_CELLS);
    const pressure = new Float32Array(N_CELLS);
    const divergence = new Float32Array(N_CELLS);
    const vorticity = new Float32Array(N_CELLS);
    const uFaceX = new Float32Array((NX + 1) * NY); // Staggered East/West face normal velocity
    const uFaceY = new Float32Array(NX * (NY + 1)); // Staggered North/South face normal velocity

    // Spatially & Temporally Varying Eddy Diffusivity Field K(x,y,t)
    const KField = new Float32Array(N_CELLS);

    // Reusable scratch small typed buffers (Zero allocation inside rAF)
    const sampleVelScratch = new Float32Array(2);
    const kernelWeightsScratch = new Float32Array(25);
    const kernelIndicesScratch = new Int32Array(25);

    // Pre-allocated 3D Painter's Algorithm Render Pool (Zero heap allocations per frame)
    const STRIDE_3D = 2;
    const GX_3D = Math.floor((NX - 1) / STRIDE_3D); // 43
    const GY_3D = Math.floor((NY - 1) / STRIDE_3D); // 43
    const MAX_3D_ITEMS = GX_3D * GY_3D * 2;         // Surface quad + optional building prism per cell
    const item3DType = new Uint8Array(MAX_3D_ITEMS); // 0 = plume quad, 1 = 3D building prism
    const item3DI = new Uint8Array(MAX_3D_ITEMS);
    const item3DJ = new Uint8Array(MAX_3D_ITEMS);
    const item3DDepth = new Float32Array(MAX_3D_ITEMS);
    const item3DVal = new Float32Array(MAX_3D_ITEMS);
    const sortOrder3D = new Array(MAX_3D_ITEMS);
    for (let k = 0; k < MAX_3D_ITEMS; k++) sortOrder3D[k] = k;

    const AMBIENT_BG_HCMC = 15.0;

    // Physical & Boundary Parameters
    const params = {
        K: 0.28,          // Background urban eddy diffusivity K_bg
        windSpeed: 2.2,   // Ambient far-field wind speed |u_∞| (m/s)
        windAngle: 135,   // Wind blowing direction θ (degrees, 0=East, 90=North, 135=NW)
        lambda: 0.025,    // Volume dry deposition / rain washout rate λ
        sigma: 0.24,      // Multiplicative stochastic noise intensity σ
        S0: 165,          // Base source emission strength Q_0 (µg/m³·s)
        wallBC: 'neumann', // 'neumann' (∂C/∂n = 0) or 'robin' (−K∇C·n = v_d·C)
        vWall: 0.25       // Robin wall deposition velocity v_d^wall
    };

    // Mobile Source Default Configuration
    const mobileConfig = {
        trajType: 'waypoints',     // 'waypoints' | 'loop' | 'random'
        speed: 2.6,                // Grid cells / sec
        routeBehavior: 'pingpong', // 'pingpong' | 'loop'
        vitEnabled: true,          // Vehicle-Induced Turbulence K_VIT
        resuspEnabled: true,       // Road dust resuspension Q_m = Q_0(1 + β|v_m|)
        betaResusp: 0.24           // Resuspension coefficient β
    };

    // Interactive Tool Modes
    let interactionMode = 'station'; // 'station' | 'static_source' | 'mobile_source' | 'building'
    let buildingTool = 'rect';       // 'rect' | 'brush' | 'erase'
    let isRunning = true;
    let viewMode = '2D';
    let showWindVectors = false;
    let showHcmLabels = true;
    let showParticles = true;
    let showContours = true;
    let simTime = 0;
    let currentUMax = 2.2;
    let sourceIdCounter = 1;
    let activePresetKey = 'industrial';
    let lastDomainMaxC = 0;
    let lastDomainMeanC = 0;
    let lastStationVal = 0;

    // Active Sources (Both Stationary & Mobile) + Draft Polyline State
    let sources = [];
    let draftWaypoints = [];
    const pointerState = {
        isDown: false,
        startX: 0,
        startY: 0,
        currX: 0,
        currY: 0,
        startGridX: 0,
        startGridY: 0,
        currGridX: 44,
        currGridY: 44,
        hasHover: false,
        dragDistance: 0,
        rectActive: false,
        brushModified: false,
        bldgCellsBefore: 0
    };

    const station = { x: 47, y: 45 }; // Default near Quận 1 (Bến Thành)

    const MAX_HISTORY = 160;
    const historyInstant = [];
    const historySmooth = [];
    let smoothedStationVal = 0;

    const camera3D = {
        yaw: -0.62,
        pitch: 0.64
    };

    const NUM_PARTICLES = 180;
    const particles = [];
    for (let i = 0; i < NUM_PARTICLES; i++) {
        particles.push({
            x: Math.random() * (NX - 2) + 1,
            y: Math.random() * (NY - 2) + 1,
            age: Math.random() * 100
        });
    }

    const offscreenCanvas = document.createElement('canvas');
    offscreenCanvas.width = NX;
    offscreenCanvas.height = NY;
    const offCtx = offscreenCanvas.getContext('2d');
    const heatmapImgData = offCtx.createImageData(NX, NY);

    const simCanvas = document.getElementById('simCanvas');
    const simCtx = simCanvas.getContext('2d');
    const chartCanvas = document.getElementById('chartCanvas');
    const chartCtx = chartCanvas.getContext('2d');
    const compassCanvas = document.getElementById('compassCanvas');
    const compassCtx = compassCanvas.getContext('2d');

    // ============================================================================
    // 3. AQI COLOR LUT (QCVN 05:2023) & NORMAL RANDOM GENERATOR
    // ============================================================================
    const COLOR_LUT_SIZE = 1024;
    const colorLUT = new Uint8ClampedArray(COLOR_LUT_SIZE * 4);

    function buildColorLUT() {
        const stops = [
            { c: 0,   r: 15,  g: 23,  b: 42,  a: 0   },
            { c: 16,  r: 16,  g: 185, b: 129, a: 45  },
            { c: 35,  r: 250, g: 204, b: 21,  a: 118 },
            { c: 75,  r: 249, g: 115, b: 22,  a: 168 },
            { c: 130, r: 239, g: 68,  b: 68,  a: 198 },
            { c: 200, r: 168, g: 85,  b: 247, a: 218 },
            { c: 300, r: 153, g: 27,  b: 27,  a: 238 }
        ];

        for (let i = 0; i < COLOR_LUT_SIZE; i++) {
            const val = (i / (COLOR_LUT_SIZE - 1)) * 300.0;
            let s0 = stops[0], s1 = stops[stops.length - 1];
            for (let k = 0; k < stops.length - 1; k++) {
                if (val >= stops[k].c && val <= stops[k + 1].c) {
                    s0 = stops[k];
                    s1 = stops[k + 1];
                    break;
                }
            }
            const t = s1.c === s0.c ? 0 : Math.min(1, Math.max(0, (val - s0.c) / (s1.c - s0.c)));
            const idx = i * 4;
            colorLUT[idx]     = Math.round(s0.r + t * (s1.r - s0.r));
            colorLUT[idx + 1] = Math.round(s0.g + t * (s1.g - s0.g));
            colorLUT[idx + 2] = Math.round(s0.b + t * (s1.b - s0.b));
            colorLUT[idx + 3] = Math.round(s0.a + t * (s1.a - s0.a));
        }
    }
    buildColorLUT();

    const rgbScratch = [0, 0, 0];
    function getColorRGB(concentration) {
        const norm = Math.min(1, Math.max(0, concentration / 300.0));
        const idx = Math.floor(norm * (COLOR_LUT_SIZE - 1)) * 4;
        rgbScratch[0] = colorLUT[idx];
        rgbScratch[1] = colorLUT[idx + 1];
        rgbScratch[2] = colorLUT[idx + 2];
        return rgbScratch;
    }

    function getAqiInfo(pm25) {
        if (pm25 <= 25) {
            return {
                label: 'Tốt',
                badgeClass: 'aqi-good',
                advice: 'Không khí khu vực này trong lành, thuận lợi cho mọi hoạt động ngoài trời.'
            };
        } else if (pm25 <= 50) {
            return {
                label: 'Trung bình (Đạt chuẩn)',
                badgeClass: 'aqi-mod',
                advice: 'Nồng độ PM2.5 nằm trong ngưỡng cho phép của QCVN 05:2023 (≤ 50 µg/m³).'
            };
        } else if (pm25 <= 100) {
            return {
                label: 'Kém (Vượt chuẩn)',
                badgeClass: 'aqi-poor',
                advice: 'Vượt ngưỡng khuyến nghị. Khi đi qua khu vực này nên đeo khẩu trang lọc bụi mịn.'
            };
        } else if (pm25 <= 150) {
            return {
                label: 'Xấu',
                badgeClass: 'aqi-bad',
                advice: 'Ô nhiễm bụi mịn cao (thường gặp ở hẻm cao ốc kín gió hoặc giờ cao điểm). Hạn chế vận động mạnh ngoài trời.'
            };
        } else if (pm25 <= 250) {
            return {
                label: 'Rất xấu',
                badgeClass: 'aqi-vbad',
                advice: 'Ô nhiễm nghiêm trọng. Tránh hoạt động ngoài trời lâu và sử dụng khẩu trang chống bụi mịn đạt chuẩn.'
            };
        } else {
            return {
                label: 'Nguy hại',
                badgeClass: 'aqi-haz',
                advice: 'Mức bụi mịn đặc biệt cao. Cần hạn chế ra ngoài và đóng cửa sổ phía đón luồng khói.'
            };
        }
    }

    let spareRandom = null;
    function randNormal() {
        if (spareRandom !== null) {
            const val = spareRandom;
            spareRandom = null;
            return val;
        }
        let u = 0, v = 0, s = 0;
        do {
            u = Math.random() * 2 - 1;
            v = Math.random() * 2 - 1;
            s = u * u + v * v;
        } while (s >= 1 || s === 0);
        const mul = Math.sqrt(-2.0 * Math.log(s) / s);
        spareRandom = v * mul;
        return u * mul;
    }

    // ============================================================================
    // 4. OBSTACLE / BUILDING GEOMETRY HELPERS
    // ============================================================================
    function isInsideDomain(ix, iy) {
        return ix >= 1 && ix < NX - 1 && iy >= 1 && iy < NY - 1;
    }

    function isObstacleCell(ix, iy) {
        if (ix < 0 || ix >= NX || iy < 0 || iy >= NY) return false;
        return obstacleMask[iy * NX + ix] === 1;
    }

    function findNearestAirCell(gx, gy, maxRadius) {
        const ix0 = Math.min(NX - 3, Math.max(2, Math.round(gx)));
        const iy0 = Math.min(NY - 3, Math.max(2, Math.round(gy)));
        if (obstacleMask[iy0 * NX + ix0] === 0) return { x: ix0, y: iy0 };

        const rMax = maxRadius || 16;
        for (let r = 1; r <= rMax; r++) {
            for (let dy = -r; dy <= r; dy++) {
                for (let dx = -r; dx <= r; dx++) {
                    if (Math.abs(dx) !== r && Math.abs(dy) !== r) continue;
                    const nx = ix0 + dx;
                    const ny = iy0 + dy;
                    if (nx >= 2 && nx < NX - 2 && ny >= 2 && ny < NY - 2) {
                        if (obstacleMask[ny * NX + nx] === 0) {
                            return { x: nx, y: ny };
                        }
                    }
                }
            }
        }
        return { x: 2, y: 2 };
    }

    function countBuildingCells() {
        let count = 0;
        for (let k = 0; k < N_CELLS; k++) {
            if (obstacleMask[k] === 1) count++;
        }
        return count;
    }

    function sanitizeEntitiesAfterBuildingEdit() {
        // Ensure AQI station is never trapped inside a newly drawn building
        if (obstacleMask[station.y * NX + station.x] === 1) {
            const safe = findNearestAirCell(station.x, station.y, 20);
            station.x = safe.x;
            station.y = safe.y;
            updateStationBadgeUI();
        }
        // Relocate any stationary source covered by concrete to nearest facade air cell
        for (let s = 0; s < sources.length; s++) {
            const src = sources[s];
            const ix = Math.round(src.x);
            const iy = Math.round(src.y);
            if (ix >= 0 && ix < NX && iy >= 0 && iy < NY && obstacleMask[iy * NX + ix] === 1) {
                const safe = findNearestAirCell(src.x, src.y, 14);
                src.x = safe.x;
                src.y = safe.y;
                if (src.type === 'mobile') {
                    src.prevX = safe.x;
                    src.prevY = safe.y;
                }
            }
        }
        // Zero concentration & velocity strictly inside solid buildings
        for (let k = 0; k < N_CELLS; k++) {
            if (obstacleMask[k] === 1) {
                C[k] = 0.0;
                C_next[k] = 0.0;
                uX[k] = 0.0;
                uY[k] = 0.0;
            }
        }
        updateBuildingBadgeUI();
    }

    function fillBuildingRect(x0, y0, x1, y1, heightVal) {
        const minX = Math.max(2, Math.min(x0, x1));
        const maxX = Math.min(NX - 3, Math.max(x0, x1));
        const minY = Math.max(2, Math.min(y0, y1));
        const maxY = Math.min(NY - 3, Math.max(y0, y1));
        const hBase = heightVal || 165;

        for (let j = minY; j <= maxY; j++) {
            const row = j * NX;
            for (let i = minX; i <= maxX; i++) {
                obstacleMask[row + i] = 1;
                obstacleHeight[row + i] = hBase + ((i * 13 + j * 7) % 35);
            }
        }
    }

    function applyBuildingBrush(gx, gy, radius, isErase) {
        const minX = Math.max(2, gx - radius);
        const maxX = Math.min(NX - 3, gx + radius);
        const minY = Math.max(2, gy - radius);
        const maxY = Math.min(NY - 3, gy + radius);
        let changed = false;

        for (let j = minY; j <= maxY; j++) {
            const row = j * NX;
            for (let i = minX; i <= maxX; i++) {
                const idx = row + i;
                if (isErase) {
                    if (obstacleMask[idx] === 1) {
                        obstacleMask[idx] = 0;
                        obstacleHeight[idx] = 0;
                        C[idx] = AMBIENT_BG_HCMC;
                        C_next[idx] = AMBIENT_BG_HCMC;
                        changed = true;
                    }
                } else {
                    if (obstacleMask[idx] === 0) {
                        obstacleMask[idx] = 1;
                        obstacleHeight[idx] = 155 + ((i * 11 + j * 17) % 45);
                        C[idx] = 0;
                        C_next[idx] = 0;
                        changed = true;
                    }
                }
            }
        }
        return changed;
    }

    function clearAllBuildings(silent) {
        const prevCells = countBuildingCells();
        for (let k = 0; k < N_CELLS; k++) {
            if (obstacleMask[k] === 1) {
                obstacleMask[k] = 0;
                obstacleHeight[k] = 0;
                C[k] = AMBIENT_BG_HCMC;
                C_next[k] = AMBIENT_BG_HCMC;
            }
        }
        resetFlowToAmbient();
        updateBuildingBadgeUI();
        if (!silent) {
            if (window.StemLogger && prevCells > 0) {
                window.StemLogger.logEvent('map_edit', 'clear_all_buildings', prevCells, 0, {
                    cleared_cells: prevCells
                });
            }
            showToast('🧹 Đã xóa toàn bộ khối tòa nhà vật cản trên bản đồ TP.HCM.');
        }
    }

    function loadBuildingPreset(presetId, silent) {
        const prevCells = countBuildingCells();
        clearAllBuildings(true);

        if (presetId === 'q1_canyon') {
            // Hẻm phố cao ốc Quận 1 (Nguyễn Huệ - Đồng Khởi - Lê Lợi - Hàm Nghi):
            // Two parallel high-rise rows with a narrow central Venturi throat & leeward wake pocket
            const q1 = latLonToGrid(10.774, 106.700);
            const cx = q1.x;
            const cy = q1.y;

            // Windward SE Skyscraper Row (broken by narrow 2-cell Venturi gap in the middle!)
            fillBuildingRect(cx + 3, cy - 9, cx + 6, cy - 2, 195);
            fillBuildingRect(cx + 3, cy + 1, cx + 6, cy + 8, 205);

            // Parallel Leeward NW Skyscraper Row (creates classic Street Canyon between the 2 rows)
            fillBuildingRect(cx - 5, cy - 8, cx - 2, cy - 1, 185);
            fillBuildingRect(cx - 5, cy + 2, cx - 2, cy + 9, 190);

            // Flanking Financial Tower (Bitexco-style block)
            fillBuildingRect(cx - 1, cy - 12, cx + 2, cy - 9, 225);

        } else if (presetId === 'riverside_towers') {
            // Cụm cao ốc Bình Thạnh (Vinhomes / Landmark 81) & Khu đô thị Thủ Thiêm ven sông Sài Gòn
            const vinhomes = latLonToGrid(10.795, 106.721);
            const thuThiem = latLonToGrid(10.778, 106.718);
            const thaoDien = latLonToGrid(10.804, 106.736);

            // Landmark 81 & Vinhomes Central Park cluster
            fillBuildingRect(vinhomes.x - 3, vinhomes.y - 2, vinhomes.x, vinhomes.y + 4, 230);
            fillBuildingRect(vinhomes.x - 7, vinhomes.y + 1, vinhomes.x - 5, vinhomes.y + 6, 175);

            // Thu Thiem Empire / Riverfront high-rise blocks (creates Venturi channel across Saigon River)
            fillBuildingRect(thuThiem.x + 1, thuThiem.y - 4, thuThiem.x + 4, thuThiem.y + 2, 195);
            fillBuildingRect(thuThiem.x + 6, thuThiem.y - 2, thuThiem.x + 9, thuThiem.y + 4, 170);

            // Thao Dien Masteri towers
            fillBuildingRect(thaoDien.x - 2, thaoDien.y - 2, thaoDien.x + 2, thaoDien.y + 1, 180);
        }

        sanitizeEntitiesAfterBuildingEdit();
        warmupCFD(18);
        if (!silent) {
            if (window.StemLogger) {
                window.StemLogger.logEvent('preset_load', 'building_preset', prevCells, presetId, {
                    building_cells: countBuildingCells()
                });
            }
            showToast('🏙️ Đã dựng cụm tòa nhà đô thị và cập nhật trường dòng chảy CFD u(x,y)!');
        }
    }

    // ============================================================================
    // 5. LIGHTWEIGHT 2D INCOMPRESSIBLE CFD SOLVER (NAVIER-STOKES / STABLE FLUIDS)
    //    Solves ∂u/∂t + (u·∇)u = −∇p + ν∇²u + f_vort + f_canopy,  ∇·u = 0
    //    with u = 0 inside/on buildings (∂B_b) & SOR Gauss-Seidel Poisson projection
    // ============================================================================
    function resetFlowToAmbient() {
        const rad = (params.windAngle * Math.PI) / 180;
        const uInfX = params.windSpeed * Math.cos(rad);
        const uInfY = params.windSpeed * Math.sin(rad);

        for (let k = 0; k < N_CELLS; k++) {
            if (obstacleMask[k] === 1) {
                uX[k] = 0.0;
                uY[k] = 0.0;
            } else {
                uX[k] = uInfX;
                uY[k] = uInfY;
            }
            pressure[k] = 0.0;
        }
        updateStaggeredFaceVelocities();
    }

    function applyCFDBoundaryConditions(velX, velY, uInfX, uInfY) {
        // Outer domain boundaries: inflow Dirichlet = u_∞, outflow relaxed zero-gradient
        for (let i = 0; i < NX; i++) {
            const bot = i;
            const top = (NY - 1) * NX + i;
            velX[bot] = uInfY >= 0 ? uInfX : (0.75 * velX[NX + i] + 0.25 * uInfX);
            velY[bot] = uInfY >= 0 ? uInfY : (0.75 * velY[NX + i] + 0.25 * uInfY);

            velX[top] = uInfY <= 0 ? uInfX : (0.75 * velX[(NY - 2) * NX + i] + 0.25 * uInfX);
            velY[top] = uInfY <= 0 ? uInfY : (0.75 * velY[(NY - 2) * NX + i] + 0.25 * uInfY);
        }
        for (let j = 0; j < NY; j++) {
            const left = j * NX;
            const right = j * NX + (NX - 1);
            velX[left] = uInfX >= 0 ? uInfX : (0.75 * velX[left + 1] + 0.25 * uInfX);
            velY[left] = uInfX >= 0 ? uInfY : (0.75 * velY[left + 1] + 0.25 * uInfY);

            velX[right] = uInfX <= 0 ? uInfX : (0.75 * velX[right - 1] + 0.25 * uInfX);
            velY[right] = uInfX <= 0 ? uInfY : (0.75 * velY[right - 1] + 0.25 * uInfY);
        }

        // Solid building interior & wall no-slip / no-penetration: u = 0
        for (let k = 0; k < N_CELLS; k++) {
            if (obstacleMask[k] === 1) {
                velX[k] = 0.0;
                velY[k] = 0.0;
            }
        }
    }

    function sampleVelocityBilinear(fx, fy, outVec) {
        const cx = Math.min(NX - 1.001, Math.max(0.0, fx));
        const cy = Math.min(NY - 1.001, Math.max(0.0, fy));
        const i0 = Math.floor(cx);
        const j0 = Math.floor(cy);
        const tx = cx - i0;
        const ty = cy - j0;

        const idx00 = j0 * NX + i0;
        const idx10 = idx00 + 1;
        const idx01 = idx00 + NX;
        const idx11 = idx01 + 1;

        const w00 = (1 - tx) * (1 - ty);
        const w10 = tx * (1 - ty);
        const w01 = (1 - tx) * ty;
        const w11 = tx * ty;

        outVec[0] = w00 * uX[idx00] + w10 * uX[idx10] + w01 * uX[idx01] + w11 * uX[idx11];
        outVec[1] = w00 * uY[idx00] + w10 * uY[idx10] + w01 * uY[idx01] + w11 * uY[idx11];
    }

    function advectAndDiffuseVelocity(dtCFD, uInfX, uInfY) {
        // 1. Compute scalar curl ω = ∂u_y/∂x − ∂u_x/∂y for wake vorticity confinement
        for (let j = 1; j < NY - 1; j++) {
            const row = j * NX;
            for (let i = 1; i < NX - 1; i++) {
                const idx = row + i;
                if (obstacleMask[idx] === 1) {
                    vorticity[idx] = 0.0;
                } else {
                    const dvdx = 0.5 * (uY[idx + 1] - uY[idx - 1]);
                    const dudy = 0.5 * (uX[idx + NX] - uX[idx - NX]);
                    vorticity[idx] = dvdx - dudy;
                }
            }
        }

        const visc = 0.14;         // Eddy viscosity stabilizing shear layers
        const canopyRelax = 0.11;  // Gentle upper-canopy momentum transfer toward u_∞
        const vortEps = 0.36;      // Preserves leeward wake recirculation eddies behind towers

        for (let j = 1; j < NY - 1; j++) {
            const row = j * NX;
            for (let i = 1; i < NX - 1; i++) {
                const idx = row + i;
                if (obstacleMask[idx] === 1) {
                    uX_star[idx] = 0.0;
                    uY_star[idx] = 0.0;
                    continue;
                }

                // Semi-Lagrangian backtrace along streamlines
                let bx = i - dtCFD * uX[idx];
                let by = j - dtCFD * uY[idx];
                const bi = Math.min(NX - 1, Math.max(0, Math.round(bx)));
                const bj = Math.min(NY - 1, Math.max(0, Math.round(by)));
                if (obstacleMask[bj * NX + bi] === 1) {
                    bx = i;
                    by = j;
                }
                sampleVelocityBilinear(bx, by, sampleVelScratch);
                let vx = sampleVelScratch[0];
                let vy = sampleVelScratch[1];

                // Viscous Laplacian (adjacent obstacle cells have u=0 -> wall shear stress!)
                const lapX = (uX[idx + 1] + uX[idx - 1] + uX[idx + NX] + uX[idx - NX] - 4.0 * uX[idx]);
                const lapY = (uY[idx + 1] + uY[idx - 1] + uY[idx + NX] + uY[idx - NX] - 4.0 * uY[idx]);

                // Vorticity confinement force f_vc = ε (N × ω)
                const gradW_x = 0.5 * (Math.abs(vorticity[idx + 1]) - Math.abs(vorticity[idx - 1]));
                const gradW_y = 0.5 * (Math.abs(vorticity[idx + NX]) - Math.abs(vorticity[idx - NX]));
                const magGrad = Math.hypot(gradW_x, gradW_y) + 1e-5;
                const nx = gradW_x / magGrad;
                const ny = gradW_y / magGrad;
                const wVal = vorticity[idx];
                const fvcX = vortEps * (ny * wVal);
                const fvcY = vortEps * (-nx * wVal);

                vx += dtCFD * (visc * lapX + canopyRelax * (uInfX - vx) + fvcX);
                vy += dtCFD * (visc * lapY + canopyRelax * (uInfY - vy) + fvcY);

                // Clamp extreme numerical spikes
                const spd = Math.hypot(vx, vy);
                const maxAllowed = Math.max(3.5, params.windSpeed * 2.8);
                if (spd > maxAllowed) {
                    const scale = maxAllowed / spd;
                    vx *= scale;
                    vy *= scale;
                }

                uX_star[idx] = vx;
                uY_star[idx] = vy;
            }
        }

        applyCFDBoundaryConditions(uX_star, uY_star, uInfX, uInfY);
    }

    function updateStaggeredFaceVelocities() {
        // Zero all boundary/wall faces first, compute Rhie-Chow consistent face fluxes on air-air faces
        for (let j = 0; j < NY; j++) {
            const row = j * NX;
            const fRow = j * (NX + 1);
            uFaceX[fRow] = uX[row];
            uFaceX[fRow + NX] = uX[row + NX - 1];
            for (let i = 1; i < NX; i++) {
                const left = row + (i - 1);
                const right = row + i;
                if (obstacleMask[left] === 1 || obstacleMask[right] === 1) {
                    uFaceX[fRow + i] = 0.0;
                } else {
                    uFaceX[fRow + i] = 0.5 * (uX_star[left] + uX_star[right]) - (pressure[right] - pressure[left]);
                }
            }
        }

        for (let i = 0; i < NX; i++) {
            uFaceY[i] = uY[i];
            uFaceY[NY * NX + i] = uY[(NY - 1) * NX + i];
            for (let j = 1; j < NY; j++) {
                const south = (j - 1) * NX + i;
                const north = j * NX + i;
                if (obstacleMask[south] === 1 || obstacleMask[north] === 1) {
                    uFaceY[j * NX + i] = 0.0;
                } else {
                    uFaceY[j * NX + i] = 0.5 * (uY_star[south] + uY_star[north]) - (pressure[north] - pressure[south]);
                }
            }
        }
    }

    function projectIncompressibleFlow(iterations, uInfX, uInfY) {
        // 1. Compute discrete face-flux divergence on air cells (wall face normal flux = 0)
        for (let j = 1; j < NY - 1; j++) {
            const row = j * NX;
            for (let i = 1; i < NX - 1; i++) {
                const idx = row + i;
                if (obstacleMask[idx] === 1) {
                    divergence[idx] = 0.0;
                    pressure[idx] = 0.0;
                    continue;
                }
                const ue = obstacleMask[idx + 1] === 1 ? 0.0 : 0.5 * (uX_star[idx] + uX_star[idx + 1]);
                const uw = obstacleMask[idx - 1] === 1 ? 0.0 : 0.5 * (uX_star[idx - 1] + uX_star[idx]);
                const vn = obstacleMask[idx + NX] === 1 ? 0.0 : 0.5 * (uY_star[idx] + uY_star[idx + NX]);
                const vs = obstacleMask[idx - NX] === 1 ? 0.0 : 0.5 * (uY_star[idx - NX] + uY_star[idx]);

                divergence[idx] = (ue - uw) + (vn - vs);
            }
        }

        // 2. Gauss-Seidel SOR Pressure-Poisson Solver: ∑_{nb ∈ air} (p_nb − p_ij) = div_ij
        //    Automatically satisfies ∂p/∂n = 0 on all solid building boundaries ∂B_b
        const omegaSOR = 1.68;
        for (let iter = 0; iter < iterations; iter++) {
            for (let j = 1; j < NY - 1; j++) {
                const row = j * NX;
                for (let i = 1; i < NX - 1; i++) {
                    const idx = row + i;
                    if (obstacleMask[idx] === 1) continue;

                    let sumP = 0.0;
                    let airNeighbors = 0;

                    if (obstacleMask[idx + 1] === 0) { sumP += pressure[idx + 1]; airNeighbors++; }
                    if (obstacleMask[idx - 1] === 0) { sumP += pressure[idx - 1]; airNeighbors++; }
                    if (obstacleMask[idx + NX] === 0) { sumP += pressure[idx + NX]; airNeighbors++; }
                    if (obstacleMask[idx - NX] === 0) { sumP += pressure[idx - NX]; airNeighbors++; }

                    if (airNeighbors > 0) {
                        const pTarget = (sumP - divergence[idx]) / airNeighbors;
                        pressure[idx] += omegaSOR * (pTarget - pressure[idx]);
                    }
                }
            }
            // Far-field outer boundary pressure anchor (p = 0 on outer frame)
            for (let i = 0; i < NX; i++) {
                pressure[i] = 0.0;
                pressure[(NY - 1) * NX + i] = 0.0;
            }
            for (let j = 0; j < NY; j++) {
                pressure[j * NX] = 0.0;
                pressure[j * NX + (NX - 1)] = 0.0;
            }
        }

        // 3. Project cell-centered velocities u = u* − ∇p and exact divergence-free staggered face fluxes
        let maxSpd = params.windSpeed;
        for (let j = 1; j < NY - 1; j++) {
            const row = j * NX;
            for (let i = 1; i < NX - 1; i++) {
                const idx = row + i;
                if (obstacleMask[idx] === 1) {
                    uX[idx] = 0.0;
                    uY[idx] = 0.0;
                    continue;
                }
                const pC = pressure[idx];
                const pE = obstacleMask[idx + 1] === 1 ? pC : pressure[idx + 1];
                const pW = obstacleMask[idx - 1] === 1 ? pC : pressure[idx - 1];
                const pN = obstacleMask[idx + NX] === 1 ? pC : pressure[idx + NX];
                const pS = obstacleMask[idx - NX] === 1 ? pC : pressure[idx - NX];

                const vx = uX_star[idx] - 0.5 * (pE - pW);
                const vy = uY_star[idx] - 0.5 * (pN - pS);
                uX[idx] = vx;
                uY[idx] = vy;

                const s = Math.hypot(vx, vy);
                if (s > maxSpd) maxSpd = s;
            }
        }

        applyCFDBoundaryConditions(uX, uY, uInfX, uInfY);
        updateStaggeredFaceVelocities();
        currentUMax = maxSpd;
    }

    function stepCFD(dtCFD, iterations) {
        const rad = (params.windAngle * Math.PI) / 180;
        const uInfX = params.windSpeed * Math.cos(rad);
        const uInfY = params.windSpeed * Math.sin(rad);

        if (params.windSpeed < 0.02) {
            uX.fill(0.0);
            uY.fill(0.0);
            uFaceX.fill(0.0);
            uFaceY.fill(0.0);
            currentUMax = 0.0;
            return;
        }

        advectAndDiffuseVelocity(dtCFD, uInfX, uInfY);
        projectIncompressibleFlow(iterations || 24, uInfX, uInfY);
    }

    function warmupCFD(steps) {
        resetFlowToAmbient();
        const n = steps || 14;
        for (let k = 0; k < n; k++) {
            stepCFD(0.22, 26);
        }
    }

    // ============================================================================
    // 6. HETEROGENEOUS DIFFUSIVITY FIELD K(x,y,t) (CORNER SHEAR + VEHICLE VIT)
    // ============================================================================
    function buildDiffusivityField() {
        const kBg = params.K;
        let kMax = kBg;

        // 1. Base eddy diffusivity + mechanical corner/wall shear enhancement around buildings
        for (let j = 0; j < NY; j++) {
            const row = j * NX;
            for (let i = 0; i < NX; i++) {
                const idx = row + i;
                if (obstacleMask[idx] === 1) {
                    KField[idx] = 0.0;
                    continue;
                }
                let kCell = kBg;
                if (i >= 1 && i < NX - 1 && j >= 1 && j < NY - 1) {
                    const orthoWalls =
                        obstacleMask[idx + 1] + obstacleMask[idx - 1] +
                        obstacleMask[idx + NX] + obstacleMask[idx - NX];
                    const diagWalls =
                        obstacleMask[idx + NX + 1] + obstacleMask[idx + NX - 1] +
                        obstacleMask[idx - NX + 1] + obstacleMask[idx - NX - 1];

                    if (orthoWalls > 0 || diagWalls > 0) {
                        // Mechanical turbulence intensified at building corners and shear layers
                        const shearBoost = 0.09 * Math.abs(vorticity[idx]);
                        const cornerBoost = (orthoWalls === 0 && diagWalls > 0) ? 0.32 * kBg : 0.16 * kBg;
                        kCell += cornerBoost + shearBoost;
                    }
                }
                KField[idx] = kCell;
                if (kCell > kMax) kMax = kCell;
            }
        }

        // 2. Vehicle-Induced Turbulence (VIT): K_VIT(x,t) around and behind moving vehicles
        for (let s = 0; s < sources.length; s++) {
            const src = sources[s];
            if (src.type !== 'mobile' || src.paused || !src.vitEnabled) continue;

            const vMag = Math.hypot(src.vx, src.vy);
            if (vMag < 0.02) continue;

            // Wake center shifted 0.85 cells behind vehicle motion vector
            const dirX = src.vx / vMag;
            const dirY = src.vy / vMag;
            const wakeX = src.x - dirX * 0.85;
            const wakeY = src.y - dirY * 0.85;
            const cx = Math.round(wakeX);
            const cy = Math.round(wakeY);
            const rad = 3;
            const vitAmp = 0.22 * vMag;

            for (let dy = -rad; dy <= rad; dy++) {
                const ny = cy + dy;
                if (ny < 1 || ny >= NY - 1) continue;
                for (let dx = -rad; dx <= rad; dx++) {
                    const nx = cx + dx;
                    if (nx < 1 || nx >= NX - 1) continue;
                    const idx = ny * NX + nx;
                    if (obstacleMask[idx] === 1) continue;

                    const d2 = (nx - wakeX) * (nx - wakeX) + (ny - wakeY) * (ny - wakeY);
                    const kVit = vitAmp * Math.exp(-d2 / 3.2);
                    const newK = KField[idx] + kVit;
                    KField[idx] = newK;
                    if (newK > kMax) kMax = newK;
                }
            }
        }

        return kMax;
    }

    // ============================================================================
    // 7. MOBILE SOURCE KINEMATICS, ROAD RESUSPENSION & ANTI-ALIASING INJECTION
    // ============================================================================
    function computeEffectiveMobileEmission(src) {
        if (src.type !== 'mobile') return src.power;
        const vMag = src.paused ? 0.0 : Math.hypot(src.vx, src.vy);
        if (src.resuspEnabled) {
            return src.power * (1.0 + mobileConfig.betaResusp * vMag);
        }
        return src.power;
    }

    function advanceMobileSourceSubstep(src, dtSub) {
        src.prevX = src.x;
        src.prevY = src.y;

        if (src.paused || src.speed <= 0.01) {
            src.vx = 0.0;
            src.vy = 0.0;
            return;
        }

        if (src.motionMode === 'random') {
            // Stochastic SDE Random Walk with automatic building & border reflection
            src.heading += 1.65 * Math.sqrt(dtSub) * randNormal();
            let candX = src.x + Math.cos(src.heading) * src.speed * dtSub;
            let candY = src.y + Math.sin(src.heading) * src.speed * dtSub;

            if (
                candX < 2.5 || candX > NX - 3.5 ||
                candY < 2.5 || candY > NY - 3.5 ||
                isObstacleCell(Math.round(candX), Math.round(candY))
            ) {
                // Probe 8 candidate directions to steer smoothly around buildings
                let foundAir = false;
                for (let k = 1; k <= 8; k++) {
                    const testHeading = src.heading + (k * Math.PI) / 4;
                    const tx = src.x + Math.cos(testHeading) * src.speed * dtSub;
                    const ty = src.y + Math.sin(testHeading) * src.speed * dtSub;
                    if (
                        tx >= 2.5 && tx <= NX - 3.5 &&
                        ty >= 2.5 && ty <= NY - 3.5 &&
                        !isObstacleCell(Math.round(tx), Math.round(ty))
                    ) {
                        src.heading = testHeading;
                        candX = tx;
                        candY = ty;
                        foundAir = true;
                        break;
                    }
                }
                if (!foundAir) {
                    src.vx = 0.0;
                    src.vy = 0.0;
                    return;
                }
            }

            src.vx = (candX - src.x) / dtSub;
            src.vy = (candY - src.y) / dtSub;
            src.x = candX;
            src.y = candY;
            return;
        }

        // Polyline Waypoints / Closed Loop Navigation
        const wps = src.waypoints;
        if (!wps || wps.length < 2) {
            src.vx = 0.0;
            src.vy = 0.0;
            return;
        }

        const isLoop = src.routeBehavior === 'loop' || src.motionMode === 'loop';
        const totalWps = wps.length;
        const maxSeg = isLoop ? totalWps : totalWps - 1;

        let targetIdx;
        if (isLoop) {
            targetIdx = (src.segIndex + 1) % totalWps;
        } else {
            targetIdx = src.dir > 0 ? src.segIndex + 1 : src.segIndex;
        }

        const targetPt = wps[targetIdx];
        const dx = targetPt.x - src.x;
        const dy = targetPt.y - src.y;
        const distToTarget = Math.hypot(dx, dy);
        const stepDist = src.speed * dtSub;

        let nextX, nextY;
        if (distToTarget <= stepDist + 1e-4) {
            nextX = targetPt.x;
            nextY = targetPt.y;
            if (isLoop) {
                src.segIndex = (src.segIndex + 1) % maxSeg;
            } else {
                if (src.dir > 0) {
                    if (src.segIndex + 1 >= totalWps - 1) {
                        src.dir = -1;
                        src.segIndex = totalWps - 2;
                    } else {
                        src.segIndex++;
                    }
                } else {
                    if (src.segIndex <= 0) {
                        src.dir = 1;
                        src.segIndex = 0;
                    } else {
                        src.segIndex--;
                    }
                }
            }
        } else {
            nextX = src.x + (dx / distToTarget) * stepDist;
            nextY = src.y + (dy / distToTarget) * stepDist;
        }

        // Collision guard if a building was drawn directly across an active vehicle route
        if (isObstacleCell(Math.round(nextX), Math.round(nextY))) {
            // Try perpendicular 1-cell sidestep around obstacle; otherwise reverse direction
            const perpX = -dy / (distToTarget + 1e-5);
            const perpY = dx / (distToTarget + 1e-5);
            const side1X = nextX + perpX * 1.4;
            const side1Y = nextY + perpY * 1.4;
            const side2X = nextX - perpX * 1.4;
            const side2Y = nextY - perpY * 1.4;

            if (isInsideDomain(Math.round(side1X), Math.round(side1Y)) && !isObstacleCell(Math.round(side1X), Math.round(side1Y))) {
                nextX = side1X;
                nextY = side1Y;
            } else if (isInsideDomain(Math.round(side2X), Math.round(side2Y)) && !isObstacleCell(Math.round(side2X), Math.round(side2Y))) {
                nextX = side2X;
                nextY = side2Y;
            } else {
                src.dir *= -1;
                src.vx = 0.0;
                src.vy = 0.0;
                return;
            }
        }

        src.vx = (nextX - src.x) / dtSub;
        src.vy = (nextY - src.y) / dtSub;
        if (Math.hypot(src.vx, src.vy) > 0.01) {
            src.heading = Math.atan2(src.vy, src.vx);
        }
        src.x = nextX;
        src.y = nextY;
    }

    function injectGaussianKernelAtPoint(px, py, massAmount) {
        const sx = Math.round(px);
        const sy = Math.round(py);
        let count = 0;
        let weightSum = 0.0;

        for (let dy = -2; dy <= 2; dy++) {
            const ny = sy + dy;
            if (ny < 1 || ny >= NY - 1) continue;
            for (let dx = -2; dx <= 2; dx++) {
                const nx = sx + dx;
                if (nx < 1 || nx >= NX - 1) continue;
                const idx = ny * NX + nx;
                if (obstacleMask[idx] === 1) continue; // Never inject inside solid building walls

                const dist2 = (nx - px) * (nx - px) + (ny - py) * (ny - py);
                const w = Math.exp(-dist2 / 1.55);
                kernelIndicesScratch[count] = idx;
                kernelWeightsScratch[count] = w;
                weightSum += w;
                count++;
            }
        }

        if (weightSum > 1e-6) {
            // Normalize against reference free-space Gaussian integral (~4.92) so mass is conserved near walls
            const normScale = Math.min(1.8, 4.92 / weightSum);
            for (let k = 0; k < count; k++) {
                const cIdx = kernelIndicesScratch[k];
                const nextVal = C[cIdx] + massAmount * kernelWeightsScratch[k] * normScale;
                C[cIdx] = nextVal > MAX_CONCENTRATION ? MAX_CONCENTRATION : nextVal;
            }
        }
    }

    function injectSourceSegmentAntiAliased(x0, y0, x1, y1, effectiveQ, dtSub) {
        const segDist = Math.hypot(x1 - x0, y1 - y0);
        // Sub-sample every 0.35 * DX so fast vehicles never leave dotted spatial aliasing gaps
        const nSamples = Math.max(1, Math.ceil(segDist / (0.35 * DX)));
        const subMass = (effectiveQ * dtSub) / nSamples;

        for (let m = 1; m <= nSamples; m++) {
            const alpha = m / nSamples;
            const ix = x0 + alpha * (x1 - x0);
            const iy = y0 + alpha * (y1 - y0);
            injectGaussianKernelAtPoint(ix, iy, subMass);
        }
    }

    // ============================================================================
    // 8. ADAPTIVE CFL & FINITE-VOLUME CONSERVATIVE SPDE SOLVER (NEUMANN / ROBIN)
    // ============================================================================
    function computeAdaptiveCFL(macroDt, kMax) {
        let maxAbsUV = 0.0;
        for (let k = 0; k < N_CELLS; k++) {
            if (obstacleMask[k] === 0) {
                const s = Math.abs(uX[k]) + Math.abs(uY[k]);
                if (s > maxAbsUV) maxAbsUV = s;
            }
        }

        let maxMobileV = 0.0;
        for (let s = 0; s < sources.length; s++) {
            const src = sources[s];
            if (src.type === 'mobile' && !src.paused && src.speed > maxMobileV) {
                maxMobileV = src.speed;
            }
        }

        const wallTerm = params.wallBC === 'robin' ? (4.0 * params.vWall) / DX : 0.0;
        const totalRate =
            (4.0 * kMax) / (DX * DX) +
            maxAbsUV / DX +
            params.lambda +
            wallTerm +
            maxMobileV / DX;

        const SAFE_CFL = 0.18;
        const nSub = Math.min(80, Math.max(1, Math.ceil((macroDt * totalRate) / SAFE_CFL)));
        return { nSub, dtSub: macroDt / nSub };
    }

    function stepFiniteVolumeSPDESubstep(dtSub, sqrtDtSub, bgTarget) {
        const lambda = params.lambda;
        const sigma = params.sigma;
        const isRobin = params.wallBC === 'robin';
        const vWall = params.vWall;
        const invDx = 1.0 / DX;

        for (let j = 1; j < NY - 1; j++) {
            const row = j * NX;
            const fRowX = j * (NX + 1);

            for (let i = 1; i < NX - 1; i++) {
                const idx = row + i;
                if (obstacleMask[idx] === 1) {
                    C_next[idx] = 0.0;
                    continue;
                }

                const cP = C[idx];
                const kP = KField[idx];
                let netOutFlux = 0.0;

                // 1. EAST FACE (P -> E)
                const idxE = idx + 1;
                if (obstacleMask[idxE] === 1) {
                    if (isRobin) netOutFlux += vWall * cP;
                } else {
                    const uEast = uFaceX[fRowX + i + 1];
                    const advE = uEast >= 0.0 ? uEast * cP : uEast * C[idxE];
                    const kE = 0.5 * (kP + KField[idxE]);
                    const diffE = -kE * (C[idxE] - cP) * invDx;
                    netOutFlux += advE + diffE;
                }

                // 2. WEST FACE (P -> W, outward normal = −x)
                const idxW = idx - 1;
                if (obstacleMask[idxW] === 1) {
                    if (isRobin) netOutFlux += vWall * cP;
                } else {
                    const uWestOut = -uFaceX[fRowX + i];
                    const advW = uWestOut >= 0.0 ? uWestOut * cP : uWestOut * C[idxW];
                    const kW = 0.5 * (kP + KField[idxW]);
                    const diffW = -kW * (C[idxW] - cP) * invDx;
                    netOutFlux += advW + diffW;
                }

                // 3. NORTH FACE (P -> N)
                const idxN = idx + NX;
                if (obstacleMask[idxN] === 1) {
                    if (isRobin) netOutFlux += vWall * cP;
                } else {
                    const vNorth = uFaceY[(j + 1) * NX + i];
                    const advN = vNorth >= 0.0 ? vNorth * cP : vNorth * C[idxN];
                    const kN = 0.5 * (kP + KField[idxN]);
                    const diffN = -kN * (C[idxN] - cP) * invDx;
                    netOutFlux += advN + diffN;
                }

                // 4. SOUTH FACE (P -> S, outward normal = −y)
                const idxS = idx - NX;
                if (obstacleMask[idxS] === 1) {
                    if (isRobin) netOutFlux += vWall * cP;
                } else {
                    const vSouthOut = -uFaceY[j * NX + i];
                    const advS = vSouthOut >= 0.0 ? vSouthOut * cP : vSouthOut * C[idxS];
                    const kS = 0.5 * (kP + KField[idxS]);
                    const diffS = -kS * (C[idxS] - cP) * invDx;
                    netOutFlux += advS + diffS;
                }

                // Conservative Finite-Volume update + atmospheric washout
                let cNew = cP + dtSub * (-netOutFlux * invDx - lambda * (cP - bgTarget));

                // Multiplicative stochastic urban turbulence σ(C)dW
                if (sigma > 0.0001 && cNew > 1.0) {
                    const dW = sqrtDtSub * randNormal();
                    const excess = Math.max(0.0, cNew - bgTarget * 0.6);
                    const noiseAmp = sigma * (0.28 * excess + 1.5 * Math.sqrt(cNew));
                    cNew += noiseAmp * dW;
                }

                if (!Number.isFinite(cNew) || cNew < 0.0) cNew = 0.0;
                else if (cNew > MAX_CONCENTRATION) cNew = MAX_CONCENTRATION;

                C_next[idx] = cNew;
            }
        }

        // Open outer domain boundaries (relaxed outflow toward urban background)
        for (let i = 0; i < NX; i++) {
            const bot = i;
            const top = (NY - 1) * NX + i;
            C_next[bot] = obstacleMask[bot] ? 0.0 : bgTarget + (C_next[NX + i] - bgTarget) * 0.9;
            C_next[top] = obstacleMask[top] ? 0.0 : bgTarget + (C_next[(NY - 2) * NX + i] - bgTarget) * 0.9;
        }
        for (let j = 0; j < NY; j++) {
            const left = j * NX;
            const right = j * NX + (NX - 1);
            C_next[left] = obstacleMask[left] ? 0.0 : bgTarget + (C_next[left + 1] - bgTarget) * 0.9;
            C_next[right] = obstacleMask[right] ? 0.0 : bgTarget + (C_next[right - 1] - bgTarget) * 0.9;
        }

        const swap = C;
        C = C_next;
        C_next = swap;
    }

    function stepSPDE(macroDt) {
        // 1. Update 2D incompressible CFD velocity field u(x,y) around buildings
        stepCFD(0.16, 22);

        // 2. Build heterogeneous diffusivity K(x,y,t) = K_bg + K_corner + K_VIT
        const kMax = buildDiffusivityField();

        // 3. Adaptive CFL sub-stepping bound
        const cfl = computeAdaptiveCFL(macroDt, kMax);
        const nSub = cfl.nSub;
        const dtSub = cfl.dtSub;
        const sqrtDtSub = Math.sqrt(dtSub);
        const bgTarget = params.lambda >= 0.15 ? 8.0 : AMBIENT_BG_HCMC;

        const cflBadge = document.getElementById('cflStatusBadge');
        if (cflBadge) {
            cflBadge.textContent = `CFL Ổn định (N_sub = ${nSub}, Δt = ${dtSub.toFixed(3)}s)`;
        }
        const uMaxEl = document.getElementById('valUMaxReadout');
        if (uMaxEl) {
            uMaxEl.textContent = `|u_max| = ${currentUMax.toFixed(1)} m/s`;
        }

        // 4. Execute sub-steps: advance mobile sources + anti-aliased line emission + FV flux balance
        for (let step = 0; step < nSub; step++) {
            for (let s = 0; s < sources.length; s++) {
                const src = sources[s];
                if (src.type === 'mobile') {
                    advanceMobileSourceSubstep(src, dtSub);
                    const qEff = computeEffectiveMobileEmission(src);
                    injectSourceSegmentAntiAliased(src.prevX, src.prevY, src.x, src.y, qEff, dtSub);
                } else {
                    injectGaussianKernelAtPoint(src.x, src.y, src.power * dtSub);
                }
            }

            stepFiniteVolumeSPDESubstep(dtSub, sqrtDtSub, bgTarget);
        }

        simTime += macroDt;
    }

    // ============================================================================
    // 9. SOURCE FACTORY, HCMC TRAFFIC ROUTES & 5 REALISTIC SCENARIOS
    // ============================================================================
    function createStaticSource(gx, gy, power, label) {
        const safe = findNearestAirCell(gx, gy, 12);
        return {
            id: sourceIdCounter++,
            type: 'static',
            x: safe.x,
            y: safe.y,
            power: power || params.S0,
            label: label || `Ống khói #${sourceIdCounter - 1}`
        };
    }

    function createMobileSource(opts) {
        const wps = (opts.waypoints || []).map(pt => findNearestAirCell(pt.x, pt.y, 10));
        const startPt = wps.length > 0 ? wps[0] : findNearestAirCell(opts.x || 44, opts.y || 44, 10);
        let initHeading = opts.heading !== undefined ? opts.heading : Math.random() * Math.PI * 2;
        if (wps.length >= 2) {
            initHeading = Math.atan2(wps[1].y - wps[0].y, wps[1].x - wps[0].x);
        }

        return {
            id: sourceIdCounter++,
            type: 'mobile',
            vehicleKind: opts.vehicleKind || 'truck', // 'truck' | 'motorbike' | 'ship'
            motionMode: opts.motionMode || 'waypoints',
            routeBehavior: opts.routeBehavior || mobileConfig.routeBehavior,
            waypoints: wps,
            segIndex: 0,
            dir: 1,
            x: startPt.x,
            y: startPt.y,
            prevX: startPt.x,
            prevY: startPt.y,
            vx: 0,
            vy: 0,
            heading: initHeading,
            speed: opts.speed !== undefined ? opts.speed : mobileConfig.speed,
            power: opts.power !== undefined ? opts.power : params.S0 * 0.85,
            vitEnabled: opts.vitEnabled !== undefined ? opts.vitEnabled : mobileConfig.vitEnabled,
            resuspEnabled: opts.resuspEnabled !== undefined ? opts.resuspEnabled : mobileConfig.resuspEnabled,
            paused: false,
            label: opts.label || `Xe di động #${sourceIdCounter - 1}`
        };
    }

    function spawnPresetMobileRoute(routeKey, silent) {
        let newSrc = null;
        if (routeKey === 'hanoi_hw') {
            const pts = [
                [10.865, 106.795], [10.842, 106.772], [10.812, 106.752],
                [10.799, 106.723], [10.801, 106.711]
            ].map(ll => latLonToGrid(ll[0], ll[1]));
            newSrc = createMobileSource({
                vehicleKind: 'truck',
                motionMode: 'waypoints',
                routeBehavior: 'pingpong',
                waypoints: pts,
                speed: 3.0,
                power: params.S0 * 0.92,
                label: 'Đoàn xe tải XL Hà Nội – Hàng Xanh'
            });
        } else if (routeKey === 'vovankiet') {
            const pts = [
                [10.738, 106.612], [10.750, 106.658], [10.765, 106.695],
                [10.772, 106.708], [10.778, 106.726]
            ].map(ll => latLonToGrid(ll[0], ll[1]));
            newSrc = createMobileSource({
                vehicleKind: 'motorbike',
                motionMode: 'waypoints',
                routeBehavior: 'pingpong',
                waypoints: pts,
                speed: 2.8,
                power: params.S0 * 0.85,
                label: 'Dòng xe Đại lộ Võ Văn Kiệt'
            });
        } else if (routeKey === 'saigon_ship') {
            const pts = [
                [10.675, 106.760], [10.715, 106.765], [10.745, 106.784],
                [10.752, 106.766], [10.746, 106.742], [10.762, 106.710]
            ].map(ll => latLonToGrid(ll[0], ll[1]));
            newSrc = createMobileSource({
                vehicleKind: 'ship',
                motionMode: 'waypoints',
                routeBehavior: 'pingpong',
                waypoints: pts,
                speed: 2.0,
                power: params.S0 * 1.1,
                resuspEnabled: false,
                label: 'Tàu hàng Sông Sài Gòn – Cát Lái'
            });
        }

        if (newSrc) {
            sources.push(newSrc);
            updateSourceCountUI();
            if (!silent) {
                if (window.StemLogger) {
                    window.StemLogger.logEvent('source_add', 'mobile_route_preset', null, routeKey, {
                        label: newSrc.label,
                        speed: newSrc.speed
                    });
                }
                showToast(`🚀 Đã thả nguồn di động: ${newSrc.label}`);
            }
        }
    }

    function resetAirConcentrationField(val) {
        const bg = val !== undefined ? val : AMBIENT_BG_HCMC;
        for (let k = 0; k < N_CELLS; k++) {
            if (obstacleMask[k] === 1) {
                C[k] = 0.0;
                C_next[k] = 0.0;
            } else {
                C[k] = bg;
                C_next[k] = bg;
            }
        }
    }

    function loadPreset(presetKey, isInitialLoad) {
        const prevPreset = activePresetKey;
        activePresetKey = presetKey;
        sources = [];
        draftWaypoints = [];
        clearAllBuildings(true);

        const presetNameEl = document.getElementById('activePresetName');
        document.querySelectorAll('.preset-btn').forEach(btn => {
            btn.classList.toggle('active', btn.getAttribute('data-preset') === presetKey);
        });

        if (presetKey === 'industrial') {
            params.K = 0.28;
            params.windSpeed = 2.3;
            params.windAngle = 135;
            params.lambda = 0.025;
            params.sigma = 0.24;
            params.S0 = 175;
            params.wallBC = 'neumann';

            loadBuildingPreset('riverside_towers', true);
            resetAirConcentrationField(AMBIENT_BG_HCMC);

            const catLai = latLonToGrid(10.758, 106.786);
            const hiepPhuoc = latLonToGrid(10.688, 106.742);
            const kcnTanBinh = latLonToGrid(10.818, 106.625);

            sources.push(
                createStaticSource(catLai.x, catLai.y, 190, 'Ống khói Cảng Cát Lái'),
                createStaticSource(hiepPhuoc.x, hiepPhuoc.y, 175, 'KCN Hiệp Phước (Nhà Bè)'),
                createStaticSource(kcnTanBinh.x, kcnTanBinh.y, 155, 'KCN Tân Bình')
            );
            spawnPresetMobileRoute('saigon_ship', true);

            const stQ1 = findNearestAirCell(latLonToGrid(10.782, 106.706).x, latLonToGrid(10.782, 106.706).y, 12);
            station.x = stQ1.x;
            station.y = stQ1.y;
            if (presetNameEl) presetNameEl.textContent = 'Cảng Cát Lái & Tàu sông';

        } else if (presetKey === 'traffic') {
            params.K = 0.16;
            params.windSpeed = 1.0;
            params.windAngle = 125;
            params.lambda = 0.015;
            params.sigma = 0.30;
            params.S0 = 155;
            params.wallBC = 'neumann';

            loadBuildingPreset('q1_canyon', true);
            resetAirConcentrationField(AMBIENT_BG_HCMC);

            spawnPresetMobileRoute('hanoi_hw', true);
            spawnPresetMobileRoute('vovankiet', true);

            const tsnPts = [
                [10.814, 106.654], [10.800, 106.662], [10.784, 106.682], [10.774, 106.695]
            ].map(ll => latLonToGrid(ll[0], ll[1]));
            sources.push(
                createMobileSource({
                    vehicleKind: 'motorbike',
                    motionMode: 'waypoints',
                    routeBehavior: 'pingpong',
                    waypoints: tsnPts,
                    speed: 2.4,
                    power: 145,
                    label: 'Trục Nguyễn Văn Trỗi – Nam Kỳ Khởi Nghĩa'
                }),
                createStaticSource(latLonToGrid(10.844, 106.615).x, latLonToGrid(10.844, 106.615).y, 140, 'Bến xe An Sương')
            );

            const stCanyon = findNearestAirCell(latLonToGrid(10.774, 106.699).x, latLonToGrid(10.774, 106.699).y, 10);
            station.x = stCanyon.x;
            station.y = stCanyon.y;
            if (presetNameEl) presetNameEl.textContent = 'Cao điểm & Nghịch nhiệt';

        } else if (presetKey === 'canyon_q1') {
            // Dedicated Scenario 5: District 1 High-Rise Street Canyon (Venturi & Leeward Vortex Trap)
            params.K = 0.18;
            params.windSpeed = 3.2;
            params.windAngle = 175; // East-to-West wind hitting perpendicular Q1 skyscraper rows & squeezing through gap!
            params.lambda = 0.018;
            params.sigma = 0.22;
            params.S0 = 180;
            params.wallBC = 'neumann';

            loadBuildingPreset('q1_canyon', true);
            resetAirConcentrationField(AMBIENT_BG_HCMC);
            showWindVectors = true;
            const vecChk = document.getElementById('toggleWindVectors');
            if (vecChk) vecChk.checked = true;

            const q1 = latLonToGrid(10.774, 106.700);
            // Corridor vehicles cruising north-south right inside the street canyon between the two tower rows!
            const canyonRoute = [
                { x: q1.x - 1, y: q1.y - 8 },
                { x: q1.x - 1, y: q1.y },
                { x: q1.x - 1, y: q1.y + 8 }
            ];
            const upwindBusRoute = [
                { x: q1.x + 8, y: q1.y - 6 },
                { x: q1.x + 8, y: q1.y + 6 }
            ];
            sources.push(
                createMobileSource({
                    vehicleKind: 'motorbike',
                    motionMode: 'waypoints',
                    routeBehavior: 'pingpong',
                    waypoints: canyonRoute,
                    speed: 2.5,
                    power: 175,
                    label: 'Xe cộ trong Hẻm phố Quận 1'
                }),
                createMobileSource({
                    vehicleKind: 'truck',
                    motionMode: 'waypoints',
                    routeBehavior: 'pingpong',
                    waypoints: upwindBusRoute,
                    speed: 2.2,
                    power: 165,
                    label: 'Tuyến xe buýt Tôn Đức Thắng (Đón gió)'
                })
            );

            const stWake = findNearestAirCell(q1.x, q1.y + 3, 8);
            station.x = stWake.x;
            station.y = stWake.y;
            if (presetNameEl) presetNameEl.textContent = 'Hẻm phố cao ốc Quận 1';

        } else if (presetKey === 'straw') {
            params.K = 0.42;
            params.windSpeed = 2.8;
            params.windAngle = 140;
            params.lambda = 0.020;
            params.sigma = 0.30;
            params.S0 = 180;
            params.wallBC = 'neumann';

            resetAirConcentrationField(AMBIENT_BG_HCMC);
            const biomassNodes = [
                { lat: 10.695, lon: 106.775, name: 'Đốt sinh khối Nhơn Trạch/Đông Nam' },
                { lat: 10.720, lon: 106.795, name: 'Đồng cỏ vùng ven phía Đông' },
                { lat: 10.680, lon: 106.665, name: 'Đồng rơm Nam Bình Chánh' },
                { lat: 10.715, lon: 106.610, name: 'Bãi đốt ngoại thành Tây Nam' }
            ];
            biomassNodes.forEach(node => {
                const g = latLonToGrid(node.lat, node.lon);
                sources.push(createStaticSource(g.x, g.y, 180, node.name));
            });
            const stQ7 = latLonToGrid(10.745, 106.715);
            station.x = stQ7.x;
            station.y = stQ7.y;
            if (presetNameEl) presetNameEl.textContent = 'Đốt sinh khối vùng ven';

        } else if (presetKey === 'rain') {
            params.K = 0.38;
            params.windSpeed = 3.0;
            params.windAngle = 45;
            params.lambda = 0.280;
            params.sigma = 0.18;
            params.S0 = 165;
            params.wallBC = 'robin';
            params.vWall = 0.35;

            loadBuildingPreset('riverside_towers', true);
            resetAirConcentrationField(10.0);

            const rainNodes = [
                { lat: 10.758, lon: 106.786, name: 'Cảng Cát Lái' },
                { lat: 10.768, lon: 106.598, name: 'KCN Bình Tân' }
            ];
            rainNodes.forEach(node => {
                const g = latLonToGrid(node.lat, node.lon);
                sources.push(createStaticSource(g.x, g.y, 165, node.name));
            });
            spawnPresetMobileRoute('vovankiet', true);

            const stCenter = findNearestAirCell(latLonToGrid(10.782, 106.700).x, latLonToGrid(10.782, 106.700).y, 10);
            station.x = stCenter.x;
            station.y = stCenter.y;
            if (presetNameEl) presetNameEl.textContent = 'Mưa rào chiều TP.HCM';
        }

        warmupCFD(18);
        syncSlidersFromParams();
        updateWallBCUI();
        updateSourceCountUI();
        updateStationBadgeUI();
        updateWaypointDraftUI();

        for (let w = 0; w < 24; w++) {
            stepSPDE(0.08);
        }

        if (!isInitialLoad && window.StemLogger) {
            window.StemLogger.logEvent('preset_load', 'hcm_scenario', prevPreset, presetKey, {
                source_count: sources.length,
                building_cells: countBuildingCells()
            });
        }
    }

    // ============================================================================
    // 10. 2D RENDERER (GIS + HEATMAP + 2.5D BUILDINGS + CFD VECTORS + VEHICLES)
    // ============================================================================
    // Base map in the OpenStreetMap style, from data/hcm-osm.json (© OpenStreetMap contributors, ODbL).
    // It is drawn with the same linear lat/lon mapping as the simulation grid, then cached as a bitmap.
    const baseMapCanvas = document.createElement('canvas');

    const MAP_COLORS = {
        dark: {
            land: '#384254', park: '#2e4d55', airport: '#39496b', runway: '#556182', water: '#243a7e',
            street: '#566075', minor: '#626d84', secondary: '#6d7990', casing: '#2f394b', primary: '#7d8aa2', major: '#8b98b0',
            halo: '#273044', name: '#eef1f6', subName: '#d3d9e4', credit: '#aab4c6',
            marketInk: '#f3dc86', airportInk: '#8fbaff', wind: 'rgba(241, 245, 249, 0.55)', windHead: 'rgba(255,255,255,0.82)', arrow: '#22f3ff', arrowFast: '#ff5fd2', arrowEdge: 'rgba(8, 14, 30, 0.85)'
        },
        light: {
            land: '#f2efe8', park: '#cfe6c4', airport: '#dde1ec', runway: '#c2c8d8', water: '#a9cdf0',
            street: '#d9d5cc', minor: '#ffffff', secondary: '#ffffff', casing: '#cfc9bd', primary: '#ffffff', major: '#fbe3a0',
            halo: '#ffffff', name: '#26303f', subName: '#4d586a', credit: '#6b7384',
            marketInk: '#7a5a10', airportInk: '#2456a6', wind: 'rgba(51, 65, 85, 0.5)', windHead: 'rgba(30,41,59,0.8)', arrow: '#0a2fb8', arrowFast: '#c0117f', arrowEdge: '#ffffff'
        }
    };

    function mapColors() {
        return MAP_COLORS[document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light'];
    }

    function paintBaseMap(ctx, width, height) {
        const c = mapColors();
        const unit = width / 1000;
        const trace = (coords) => {
            for (let k = 0; k < coords.length; k += 2) {
                const px = ((coords[k] - LON_MIN) / (LON_MAX - LON_MIN)) * width;
                const py = ((LAT_MAX - coords[k + 1]) / (LAT_MAX - LAT_MIN)) * height;
                if (k === 0) ctx.moveTo(px, py);
                else ctx.lineTo(px, py);
            }
        };
        const fill = (rings, color) => {
            ctx.beginPath();
            rings.forEach(trace);
            ctx.fillStyle = color;
            ctx.fill('evenodd');
        };
        const stroke = (lines, color, lineWidth) => {
            ctx.beginPath();
            lines.forEach(trace);
            ctx.strokeStyle = color;
            ctx.lineWidth = lineWidth * unit;
            ctx.stroke();
        };

        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.fillStyle = c.land;
        ctx.fillRect(0, 0, width, height);
        osm.park.forEach(ring => fill([ring], c.park));
        fill([osm.airport[0]], c.airport);
        stroke(osm.runway, c.runway, 5);
        osm.water.forEach(rings => fill(rings, c.water));
        stroke(osm.river, c.water, 3.5);
        stroke(osm.canal, c.water, 2.2);

        // Small streets are stored as 1e-4 degree steps: first point, then differences.
        ctx.beginPath();
        for (const steps of osmStreets) {
            let lon = 0, lat = 0;
            for (let k = 0; k < steps.length; k += 2) {
                lon += steps[k];
                lat += steps[k + 1];
                const px = ((lon / 1e4 - LON_MIN) / (LON_MAX - LON_MIN)) * width;
                const py = ((LAT_MAX - lat / 1e4) / (LAT_MAX - LAT_MIN)) * height;
                if (k === 0) ctx.moveTo(px, py);
                else ctx.lineTo(px, py);
            }
        }
        ctx.strokeStyle = c.street;
        ctx.lineWidth = 0.55 * unit;
        ctx.stroke();

        stroke(osm.minor, c.minor, 0.9);
        stroke(osm.secondary, c.secondary, 1.4);
        stroke(osm.primary, c.casing, 3.2);
        stroke(osm.primary, c.primary, 2);
        stroke(osm.major, c.casing, 4);
        stroke(osm.major, c.major, 2.6);
    }

    function drawBaseMap2D(width, height) {
        const { width: pixelWidth, height: pixelHeight } = simCtx.canvas;
        const theme = document.documentElement.dataset.theme;
        if (baseMapCanvas.width !== pixelWidth || baseMapCanvas.height !== pixelHeight || baseMapCanvas.dataset.theme !== theme) {
            baseMapCanvas.dataset.theme = theme;
            baseMapCanvas.width = pixelWidth;
            baseMapCanvas.height = pixelHeight;
            paintBaseMap(baseMapCanvas.getContext('2d'), pixelWidth, pixelHeight);
        }
        simCtx.drawImage(baseMapCanvas, 0, 0, width, height);
    }

    const HCM_PLACES = [
        { name: 'Chợ Bến Thành', lat: 10.7725, lon: 106.6981, color: '#b08a35', ink: 'marketInk', dx: -1, dy: 15 },
        { name: 'Sân bay Tân Sơn Nhất', lat: 10.8188, lon: 106.6520, color: '#3d6fc4', ink: 'airportInk', dx: 1, dy: -12 }
    ];

    function drawPlaces2D(width, height) {
        simCtx.save();
        simCtx.font = '600 11px Nunito, sans-serif';
        simCtx.textBaseline = 'middle';
        simCtx.lineJoin = 'round';
        HCM_PLACES.forEach(place => {
            const x = ((place.lon - LON_MIN) / (LON_MAX - LON_MIN)) * width;
            const y = ((LAT_MAX - place.lat) / (LAT_MAX - LAT_MIN)) * height + place.dy;
            simCtx.beginPath();
            simCtx.arc(x, y, 6.5, 0, Math.PI * 2);
            simCtx.fillStyle = place.color;
            simCtx.fill();
            simCtx.textAlign = place.dx > 0 ? 'left' : 'right';
            simCtx.strokeStyle = mapColors().halo;
            simCtx.lineWidth = 3.5;
            simCtx.strokeText(place.name, x + place.dx * 11, y);
            simCtx.fillStyle = mapColors()[place.ink];
            simCtx.fillText(place.name, x + place.dx * 11, y);
        });
        simCtx.restore();
    }

    function drawHcmLabels2D(width, height) {
        if (showHcmLabels) {
            simCtx.save();
            for (let i = 0; i < HCM_LANDMARKS.length; i++) {
                const lm = HCM_LANDMARKS[i];
                const lx = (lm.gx / (NX - 1)) * width;
                // Lift the name clear of a fixed source marker sitting on the same spot.
                const covered = sources.some(src => src.type === 'static' && Math.hypot(src.x - lm.gx, src.y - lm.gy) < 5);
                const ly = ((NY - 1 - lm.gy) / (NY - 1)) * height - (covered ? 22 : 0);

                simCtx.font = lm.major ? '700 15px Nunito, sans-serif' : '700 12.5px Nunito, sans-serif';
                simCtx.textAlign = 'center';
                simCtx.lineJoin = 'round';
                simCtx.textBaseline = 'middle';
                simCtx.strokeStyle = mapColors().halo;
                simCtx.lineWidth = 3.5;
                simCtx.strokeText(lm.name, lx, ly);
                simCtx.fillStyle = lm.major ? mapColors().name : mapColors().subName;
                simCtx.fillText(lm.name, lx, ly);
            }
            simCtx.restore();
        }
    
        if (showHcmLabels) drawPlaces2D(width, height);

        simCtx.save();
        simCtx.font = '10px Nunito, sans-serif';
        simCtx.textAlign = 'right';
        simCtx.textBaseline = 'middle';
        simCtx.lineJoin = 'round';
        simCtx.strokeStyle = mapColors().halo;
        simCtx.lineWidth = 3;
        simCtx.strokeText('© OpenStreetMap contributors', width - 10, 50);
        simCtx.fillStyle = mapColors().credit;
        simCtx.fillText('© OpenStreetMap contributors', width - 10, 50);
        simCtx.restore();
    }

    function drawBuildings2D(width, height) {
        const cellW = width / NX;
        const cellH = height / NY;
        const isRobin = params.wallBC === 'robin';

        simCtx.save();

        // 1. 2.5D Drop Shadow & Extruded Roof Body
        for (let j = 0; j < NY; j++) {
            const row = j * NX;
            const py = (NY - 1 - j) * cellH;
            for (let i = 0; i < NX; i++) {
                const idx = row + i;
                if (obstacleMask[idx] === 0) continue;
                const px = i * cellW;

                // 2.5D South-East shadow
                simCtx.fillStyle = 'rgba(8, 12, 22, 0.5)';
                simCtx.fillRect(px + 2.5, py + 2.5, Math.ceil(cellW), Math.ceil(cellH));

                // Architectural roof fill (emerald-slate tint when Robin green wall is active)
                simCtx.fillStyle = isRobin ? '#33605a' : '#8791a8';
                simCtx.fillRect(px, py, Math.ceil(cellW), Math.ceil(cellH));

                // Subtle diagonal roof hatch
                if ((i + j) % 2 === 0) {
                    simCtx.fillStyle = isRobin ? 'rgba(255, 255, 255, 0.16)' : 'rgba(255, 255, 255, 0.22)';
                    simCtx.fillRect(px + 1, py + 1, Math.max(1.5, cellW * 0.45), Math.max(1.5, cellH * 0.45));
                }
            }
        }

        // 2. Crisp Perimeter Facade Edges (Highlights ∂B_b wall boundary condition)
        simCtx.strokeStyle = isRobin ? '#4ade80' : '#c3cbdc';
        simCtx.lineWidth = isRobin ? 1.8 : 1.3;
        simCtx.beginPath();
        for (let j = 1; j < NY - 1; j++) {
            const row = j * NX;
            const py = (NY - 1 - j) * cellH;
            for (let i = 1; i < NX - 1; i++) {
                const idx = row + i;
                if (obstacleMask[idx] === 0) continue;
                const px = i * cellW;

                // Top edge on canvas corresponds to North neighbor (j + 1)
                if (obstacleMask[idx + NX] === 0) {
                    simCtx.moveTo(px, py);
                    simCtx.lineTo(px + cellW, py);
                }
                // Bottom edge corresponds to South neighbor (j - 1)
                if (obstacleMask[idx - NX] === 0) {
                    simCtx.moveTo(px, py + cellH);
                    simCtx.lineTo(px + cellW, py + cellH);
                }
                // Left edge corresponds to West neighbor (i - 1)
                if (obstacleMask[idx - 1] === 0) {
                    simCtx.moveTo(px, py);
                    simCtx.lineTo(px, py + cellH);
                }
                // Right edge corresponds to East neighbor (i + 1)
                if (obstacleMask[idx + 1] === 0) {
                    simCtx.moveTo(px + cellW, py);
                    simCtx.lineTo(px + cellW, py + cellH);
                }
            }
        }
        simCtx.stroke();

        simCtx.restore();
    }

    // One arrow as a path: shaft from the tail to the tip, then the two barbs.
    function traceArrow(path, tailX, tailY, tipX, tipY, head) {
        const angle = Math.atan2(tipY - tailY, tipX - tailX);
        path.moveTo(tailX, tailY);
        path.lineTo(tipX, tipY);
        path.moveTo(tipX - head * Math.cos(angle - 0.55), tipY - head * Math.sin(angle - 0.55));
        path.lineTo(tipX, tipY);
        path.lineTo(tipX - head * Math.cos(angle + 0.55), tipY - head * Math.sin(angle + 0.55));
    }

    // A wide contrasting edge first, then the colour, so arrows read over roads and dust alike.
    function strokeArrows(path, color, lineWidth) {
        simCtx.save();
        simCtx.lineCap = 'round';
        simCtx.lineJoin = 'round';
        simCtx.strokeStyle = mapColors().arrowEdge;
        simCtx.lineWidth = lineWidth + 2.4;
        simCtx.stroke(path);
        simCtx.strokeStyle = color;
        simCtx.lineWidth = lineWidth;
        simCtx.stroke(path);
        simCtx.restore();
    }

    function drawWindVectorField2D(width, height) {
        simCtx.save();
        const stepGrid = 4;
        const baseRef = Math.max(1.2, params.windSpeed);
        const normal = new Path2D();
        const fast = new Path2D();

        for (let j = 2; j < NY - 2; j += stepGrid) {
            const row = j * NX;
            const py = ((NY - 1 - j) / (NY - 1)) * height;
            for (let i = 2; i < NX - 2; i += stepGrid) {
                const idx = row + i;
                if (obstacleMask[idx] === 1) continue;

                const vx = uX[idx];
                const vy = uY[idx];
                const spd = Math.hypot(vx, vy);
                if (spd < 0.04) continue;

                const px = (i / (NX - 1)) * width;
                const ratio = spd / baseRef;
                const arrowLen = Math.min(24, Math.max(10, 14 * ratio));
                const dirX = vx / spd;
                const dirY = -vy / spd; // Canvas Y inverted

                // Wind squeezed between buildings gets the second colour.
                traceArrow(ratio > 1.22 ? fast : normal, px - dirX * 3, py - dirY * 3, px + dirX * arrowLen, py + dirY * arrowLen, 7);
            }
        }
        strokeArrows(normal, mapColors().arrow, 2.4);
        strokeArrows(fast, mapColors().arrowFast, 2.8);
        simCtx.restore();
    }

    function drawTrajectoriesAndSources2D(width, height) {
        const pulse = 0.5 + 0.5 * Math.sin(performance.now() * 0.006);

        // 1. Draw Mobile Trajectories (Dashed Paths + Direction Chevrons)
        for (let s = 0; s < sources.length; s++) {
            const src = sources[s];
            if (src.type !== 'mobile' || !src.waypoints || src.waypoints.length < 2) continue;

            const wps = src.waypoints;
            const isLoop = src.routeBehavior === 'loop' || src.motionMode === 'loop';

            simCtx.save();
            simCtx.strokeStyle = src.paused ? 'rgba(148, 163, 184, 0.45)' : 'rgba(34, 211, 238, 0.65)';
            simCtx.lineWidth = 1.8;
            simCtx.setLineDash([5, 4]);
            simCtx.beginPath();
            for (let k = 0; k < wps.length; k++) {
                const wx = (wps[k].x / (NX - 1)) * width;
                const wy = ((NY - 1 - wps[k].y) / (NY - 1)) * height;
                if (k === 0) simCtx.moveTo(wx, wy);
                else simCtx.lineTo(wx, wy);
            }
            if (isLoop && wps.length >= 2) {
                simCtx.lineTo((wps[0].x / (NX - 1)) * width, ((NY - 1 - wps[0].y) / (NY - 1)) * height);
            }
            simCtx.stroke();
            simCtx.setLineDash([]);

            // Draw midpoint directional arrow on each route segment
            const segCount = isLoop ? wps.length : wps.length - 1;
            simCtx.fillStyle = 'rgba(34, 211, 238, 0.85)';
            for (let k = 0; k < segCount; k++) {
                const a = wps[k];
                const b = wps[(k + 1) % wps.length];
                const mx = ((a.x + b.x) * 0.5 / (NX - 1)) * width;
                const my = ((NY - 1 - (a.y + b.y) * 0.5) / (NY - 1)) * height;
                const ang = Math.atan2(-(b.y - a.y) * height, (b.x - a.x) * width);
                simCtx.beginPath();
                simCtx.moveTo(mx + Math.cos(ang) * 5, my + Math.sin(ang) * 5);
                simCtx.lineTo(mx - Math.cos(ang - 0.6) * 4.5, my - Math.sin(ang - 0.6) * 4.5);
                simCtx.lineTo(mx - Math.cos(ang + 0.6) * 4.5, my - Math.sin(ang + 0.6) * 4.5);
                simCtx.closePath();
                simCtx.fill();
            }
            simCtx.restore();
        }

        // 2. Draw Active Draft Polyline (when user is clicking waypoints in mobile_source mode)
        if (interactionMode === 'mobile_source' && draftWaypoints.length > 0) {
            simCtx.save();
            simCtx.strokeStyle = '#22d3ee';
            simCtx.lineWidth = 2.2;
            simCtx.setLineDash([6, 4]);
            simCtx.beginPath();
            for (let k = 0; k < draftWaypoints.length; k++) {
                const wx = (draftWaypoints[k].x / (NX - 1)) * width;
                const wy = ((NY - 1 - draftWaypoints[k].y) / (NY - 1)) * height;
                if (k === 0) simCtx.moveTo(wx, wy);
                else simCtx.lineTo(wx, wy);
            }
            if (pointerState.hasHover) {
                const hx = (pointerState.currGridX / (NX - 1)) * width;
                const hy = ((NY - 1 - pointerState.currGridY) / (NY - 1)) * height;
                simCtx.lineTo(hx, hy);
            }
            if (mobileConfig.trajType === 'loop' && draftWaypoints.length >= 2) {
                simCtx.lineTo((draftWaypoints[0].x / (NX - 1)) * width, ((NY - 1 - draftWaypoints[0].y) / (NY - 1)) * height);
            }
            simCtx.stroke();
            simCtx.setLineDash([]);

            for (let k = 0; k < draftWaypoints.length; k++) {
                const wx = (draftWaypoints[k].x / (NX - 1)) * width;
                const wy = ((NY - 1 - draftWaypoints[k].y) / (NY - 1)) * height;
                simCtx.beginPath();
                simCtx.arc(wx, wy, 5, 0, Math.PI * 2);
                simCtx.fillStyle = k === 0 ? '#facc15' : '#22d3ee';
                simCtx.fill();
                simCtx.strokeStyle = '#0f172a';
                simCtx.lineWidth = 1.5;
                simCtx.stroke();
            }
            simCtx.restore();
        }

        // 3. Draw Source Icons (Chimney Amber vs Rotated Vehicle Cyan/Violet)
        for (let s = 0; s < sources.length; s++) {
            const src = sources[s];
            const sx = (src.x / (NX - 1)) * width;
            const sy = ((NY - 1 - src.y) / (NY - 1)) * height;

            if (src.type === 'mobile') {
                const canvasAngle = Math.atan2(-Math.sin(src.heading) * height, Math.cos(src.heading) * width);

                // VIT turbulent wake halo behind vehicle
                if (src.vitEnabled && !src.paused) {
                    const tailX = sx - Math.cos(canvasAngle) * 11;
                    const tailY = sy - Math.sin(canvasAngle) * 11;
                    simCtx.beginPath();
                    simCtx.arc(tailX, tailY, 8 + pulse * 5, 0, Math.PI * 2);
                    simCtx.strokeStyle = 'rgba(34, 211, 238, 0.48)';
                    simCtx.lineWidth = 1.6;
                    simCtx.stroke();
                }

                // Rotated aerodynamic vehicle / ship capsule pointing along v_m(t)
                simCtx.save();
                simCtx.translate(sx, sy);
                simCtx.rotate(canvasAngle);

                simCtx.beginPath();
                simCtx.moveTo(10, 0);
                simCtx.lineTo(-7, -6);
                simCtx.lineTo(-4, 0);
                simCtx.lineTo(-7, 6);
                simCtx.closePath();
                simCtx.fillStyle = src.paused ? '#94a3b8' : (src.vehicleKind === 'ship' ? '#a855f7' : '#06b6d4');
                simCtx.fill();
                simCtx.lineWidth = 1.8;
                simCtx.strokeStyle = '#f8fafc';
                simCtx.stroke();
                simCtx.restore();

                simCtx.font = '700 10px Nunito, sans-serif';
                simCtx.strokeStyle = 'rgba(2, 6, 23, 0.9)';
                simCtx.lineWidth = 3;
                simCtx.strokeText(src.label, sx + 11, sy + 3);
                simCtx.fillStyle = src.vehicleKind === 'ship' ? '#e9d5ff' : '#a5f3fc';
                simCtx.fillText(src.label, sx + 11, sy + 3);
            } else {
                // Stationary Chimney Source
                simCtx.beginPath();
                simCtx.arc(sx, sy, 9 + pulse * 5, 0, Math.PI * 2);
                simCtx.strokeStyle = 'rgba(245, 158, 11, 0.85)';
                simCtx.lineWidth = 2.0;
                simCtx.stroke();

                simCtx.beginPath();
                simCtx.arc(sx, sy, 6.5, 0, Math.PI * 2);
                simCtx.fillStyle = '#f59e0b';
                simCtx.fill();
                simCtx.lineWidth = 2;
                simCtx.strokeStyle = '#0f172a';
                simCtx.stroke();

                simCtx.font = '700 10px Nunito, sans-serif';
                simCtx.strokeStyle = 'rgba(2, 6, 23, 0.9)';
                simCtx.lineWidth = 3;
                simCtx.strokeText(src.label, sx + 10, sy + 4);
                simCtx.fillStyle = '#fde68a';
                simCtx.fillText(src.label, sx + 10, sy + 4);
            }
        }

        // 4. Interactive Building Tool Preview Overlay (Rectangle drag or Brush/Eraser cursor)
        if (interactionMode === 'building' && viewMode === '2D') {
            const cellW = width / NX;
            const cellH = height / NY;
            simCtx.save();
            if (buildingTool === 'rect' && pointerState.rectActive) {
                const minX = Math.min(pointerState.startGridX, pointerState.currGridX);
                const maxX = Math.max(pointerState.startGridX, pointerState.currGridX);
                const minY = Math.min(pointerState.startGridY, pointerState.currGridY);
                const maxY = Math.max(pointerState.startGridY, pointerState.currGridY);
                const rx = minX * cellW;
                const ry = (NY - 1 - maxY) * cellH;
                const rw = (maxX - minX + 1) * cellW;
                const rh = (maxY - minY + 1) * cellH;

                simCtx.fillStyle = 'rgba(45, 212, 191, 0.25)';
                simCtx.strokeStyle = '#2dd4bf';
                simCtx.lineWidth = 2;
                simCtx.setLineDash([4, 3]);
                simCtx.fillRect(rx, ry, rw, rh);
                simCtx.strokeRect(rx, ry, rw, rh);
            } else if ((buildingTool === 'brush' || buildingTool === 'erase') && pointerState.hasHover) {
                const r = 1;
                const rx = (pointerState.currGridX - r) * cellW;
                const ry = (NY - 1 - (pointerState.currGridY + r)) * cellH;
                const rw = (2 * r + 1) * cellW;
                const rh = (2 * r + 1) * cellH;
                simCtx.strokeStyle = buildingTool === 'erase' ? '#fb7185' : '#2dd4bf';
                simCtx.lineWidth = 1.8;
                simCtx.strokeRect(rx, ry, rw, rh);
            }
            simCtx.restore();
        }
    }

    function render2D(width, height) {
        const leafletEl = document.getElementById('hcmLeafletMap');
        if (leafletEl) leafletEl.style.display = 'block';

        simCtx.clearRect(0, 0, width, height);

        // 1. Concentration Heatmap ImageData (transparent inside buildings so 2.5D roofs draw cleanly)
        const data = heatmapImgData.data;
        for (let j = 0; j < NY; j++) {
            const canvasY = NY - 1 - j;
            const row = j * NX;
            for (let i = 0; i < NX; i++) {
                const idx = row + i;
                const pIdx = (canvasY * NX + i) * 4;
                if (obstacleMask[idx] === 1) {
                    data[pIdx] = 0;
                    data[pIdx + 1] = 0;
                    data[pIdx + 2] = 0;
                    data[pIdx + 3] = 0;
                    continue;
                }
                const cVal = C[idx];
                const norm = Math.min(1, Math.max(0, cVal / 300.0));
                const lutIdx = Math.floor(norm * (COLOR_LUT_SIZE - 1)) * 4;
                data[pIdx]     = colorLUT[lutIdx];
                data[pIdx + 1] = colorLUT[lutIdx + 1];
                data[pIdx + 2] = colorLUT[lutIdx + 2];
                // Background-level air (about 15 µg/m³) stays clear so the map shows through.
                data[pIdx + 3] = colorLUT[lutIdx + 3] * Math.min(1, Math.max(0, (cVal - 15) / 20));
            }
        }
        offCtx.putImageData(heatmapImgData, 0, 0);

        simCtx.save();
        drawBaseMap2D(width, height);
        simCtx.imageSmoothingEnabled = true;
        simCtx.imageSmoothingQuality = 'high';
        // Keep streets readable through the pollution layer.
        simCtx.globalAlpha = 0.82;
        simCtx.drawImage(offscreenCanvas, 0, 0, width, height);
        simCtx.globalAlpha = 1;

        // 3. Optional AQI Threshold Contours
        if (showContours) {
            drawContourCells(width, height, 50, 'rgba(250, 204, 21, 0.42)');
            drawContourCells(width, height, 150, 'rgba(244, 63, 94, 0.65)');
        }

        // 4. 2.5D Urban Buildings
        drawBuildings2D(width, height);

        // 5. Optional CFD Wind Vector Arrows u(x,y)
        if (showWindVectors) {
            drawWindVectorField2D(width, height);
        }

        // 6. Tracer Wind Particles advected by ACTUAL CFD Flow Field u(x,y)!
        if (showParticles) {
            simCtx.strokeStyle = params.lambda >= 0.15 ? 'rgba(125, 211, 252, 0.78)' : mapColors().wind;
            simCtx.lineWidth = params.lambda >= 0.15 ? 1.8 : 1.4;

            for (let p = 0; p < particles.length; p++) {
                const pt = particles[p];
                sampleVelocityBilinear(pt.x, pt.y, sampleVelScratch);
                const localUx = sampleVelScratch[0];
                const localUy = sampleVelScratch[1];
                const spd = Math.hypot(localUx, localUy);

                const px = (pt.x / (NX - 1)) * width;
                const py = ((NY - 1 - pt.y) / (NY - 1)) * height;

                if (spd > 0.03 && !isObstacleCell(Math.round(pt.x), Math.round(pt.y))) {
                    const tailScale = Math.min(18, Math.max(4, spd * 4.8));
                    const tx = px - (localUx / spd) * tailScale;
                    const ty = py + (localUy / spd) * tailScale;

                    simCtx.beginPath();
                    simCtx.moveTo(tx, ty);
                    simCtx.lineTo(px, py);
                    simCtx.stroke();

                    simCtx.fillStyle = mapColors().windHead;
                    simCtx.fillRect(px - 1, py - 1, 2, 2);
                }

                if (isRunning) {
                    const jitter = params.sigma * 0.18;
                    let nx = pt.x + localUx * 0.22 + (Math.random() - 0.5) * jitter;
                    let ny = pt.y + localUy * 0.22 + (Math.random() - 0.5) * jitter;
                    pt.age += 1;

                    if (nx < 1) nx += NX - 3;
                    if (nx >= NX - 1) nx -= NX - 3;
                    if (ny < 1) ny += NY - 3;
                    if (ny >= NY - 1) ny -= NY - 3;

                    // Respawn particles that hit obstacles or stagnate
                    if (pt.age > 115 || isObstacleCell(Math.round(nx), Math.round(ny))) {
                        pt.x = Math.random() * (NX - 4) + 2;
                        pt.y = Math.random() * (NY - 4) + 2;
                        pt.age = 0;
                    } else {
                        pt.x = nx;
                        pt.y = ny;
                    }
                }
            }
        }

        // Draw map names above roads, heat, buildings and wind particles.
        drawHcmLabels2D(width, height);

        // 7. Trajectories, Draft Polyline, Building Tool Previews & Sources
        drawTrajectoriesAndSources2D(width, height);

        // 8. Monitoring Station Marker
        const stX = (station.x / (NX - 1)) * width;
        const stY = ((NY - 1 - station.y) / (NY - 1)) * height;

        simCtx.beginPath();
        simCtx.arc(stX, stY, 13, 0, Math.PI * 2);
        simCtx.strokeStyle = '#38bdf8';
        simCtx.lineWidth = 2.2;
        simCtx.setLineDash([4, 3]);
        simCtx.stroke();
        simCtx.setLineDash([]);

        simCtx.beginPath();
        simCtx.arc(stX, stY, 6, 0, Math.PI * 2);
        simCtx.fillStyle = '#0ea5e9';
        simCtx.fill();
        simCtx.strokeStyle = '#ffffff';
        simCtx.lineWidth = 2;
        simCtx.stroke();

        const stVal = sampleConcentration(station.x, station.y);
        const nearLm = findNearestLandmark(station.x, station.y);
        const badgeText = `Trạm ${nearLm.name}: ${stVal.toFixed(1)} µg/m³`;
        simCtx.font = '700 11px Nunito, sans-serif';
        const textW = simCtx.measureText(badgeText).width;
        const boxX = Math.min(width - textW - 20, Math.max(8, stX - textW / 2 - 6));
        const boxY = Math.max(46, stY - 30);

        simCtx.fillStyle = 'rgba(15, 23, 42, 0.92)';
        simCtx.strokeStyle = '#38bdf8';
        simCtx.lineWidth = 1.4;
        simCtx.beginPath();
        simCtx.roundRect(boxX, boxY, textW + 14, 21, 6);
        simCtx.fill();
        simCtx.stroke();

        simCtx.fillStyle = '#e0f2fe';
        simCtx.fillText(badgeText, boxX + 7, boxY + 14);

        simCtx.restore();
    }

    function drawContourCells(width, height, threshold, strokeColor) {
        simCtx.save();
        simCtx.fillStyle = strokeColor;
        const cellW = width / NX;
        const cellH = height / NY;
        for (let j = 1; j < NY - 1; j++) {
            const row = j * NX;
            for (let i = 1; i < NX - 1; i++) {
                if (obstacleMask[row + i] === 1) continue;
                const c = C[row + i];
                if (c >= threshold) {
                    if (
                        C[row + i - 1] < threshold ||
                        C[row + i + 1] < threshold ||
                        C[(j - 1) * NX + i] < threshold ||
                        C[(j + 1) * NX + i] < threshold
                    ) {
                        const cx = i * cellW;
                        const cy = (NY - 1 - j) * cellH;
                        simCtx.fillRect(cx, cy, Math.ceil(cellW), Math.ceil(cellH));
                    }
                }
            }
        }
        simCtx.restore();
    }

    // ============================================================================
    // 11. ZERO-ALLOCATION 3D SURFACE PLUME + EXTRUDED SKYSCRAPER RENDERER
    // ============================================================================
    const projScratchA = { x: 0, y: 0, depth: 0 };
    const projScratchB = { x: 0, y: 0, depth: 0 };
    const projScratchC = { x: 0, y: 0, depth: 0 };
    const projScratchD = { x: 0, y: 0, depth: 0 };
    const projTopA = { x: 0, y: 0, depth: 0 };
    const projTopB = { x: 0, y: 0, depth: 0 };
    const projTopC = { x: 0, y: 0, depth: 0 };
    const projTopD = { x: 0, y: 0, depth: 0 };

    function project3DInto(gx, gy, gz, width, height, out) {
        const nx = (gx / (NX - 1)) * 2.0 - 1.0;
        const ny = (gy / (NY - 1)) * 2.0 - 1.0;
        const nz = (gz / 260.0) * 0.95;

        const cosY = Math.cos(camera3D.yaw);
        const sinY = Math.sin(camera3D.yaw);
        const rx = nx * cosY - ny * sinY;
        const ry = nx * sinY + ny * cosY;

        const cosP = Math.cos(camera3D.pitch);
        const sinP = Math.sin(camera3D.pitch);
        const cy = ry * cosP - nz * sinP;
        const cz = ry * sinP + nz * cosP;

        const fov = 2.6;
        const dist = 3.2;
        const scale = Math.min(width, height) * 0.42 * (fov / (dist + cy * 0.65));

        out.x = width * 0.5 + rx * scale;
        out.y = height * 0.57 - cz * scale;
        out.depth = cy;
    }

    function unproject3DFloor(screenX, screenY, width, height) {
        let bestI = station.x;
        let bestJ = station.y;
        let minDist2 = Infinity;

        for (let j = 2; j < NY - 2; j += 2) {
            for (let i = 2; i < NX - 2; i += 2) {
                project3DInto(i, j, 0, width, height, projScratchA);
                const dx = projScratchA.x - screenX;
                const dy = projScratchA.y - screenY;
                const d2 = dx * dx + dy * dy;
                if (d2 < minDist2) {
                    minDist2 = d2;
                    bestI = i;
                    bestJ = j;
                }
            }
        }
        return { x: bestI, y: bestJ };
    }

    function drawQuadPath(p0, p1, p2, p3) {
        simCtx.beginPath();
        simCtx.moveTo(p0.x, p0.y);
        simCtx.lineTo(p1.x, p1.y);
        simCtx.lineTo(p2.x, p2.y);
        simCtx.lineTo(p3.x, p3.y);
        simCtx.closePath();
    }

    function drawExtrudedBuilding3D(i, j, bHeight, width, height, isRobin) {
        const s = STRIDE_3D;
        project3DInto(i, j, 0, width, height, projScratchA);
        project3DInto(i + s, j, 0, width, height, projScratchB);
        project3DInto(i + s, j + s, 0, width, height, projScratchC);
        project3DInto(i, j + s, 0, width, height, projScratchD);

        project3DInto(i, j, bHeight, width, height, projTopA);
        project3DInto(i + s, j, bHeight, width, height, projTopB);
        project3DInto(i + s, j + s, bHeight, width, height, projTopC);
        project3DInto(i, j + s, bHeight, width, height, projTopD);

        const wallDark = isRobin ? 'rgba(15, 58, 52, 0.96)' : 'rgba(15, 23, 42, 0.96)';
        const wallLit = isRobin ? 'rgba(20, 83, 73, 0.96)' : 'rgba(30, 41, 59, 0.96)';
        const roofCol = isRobin ? 'rgba(45, 212, 191, 0.88)' : 'rgba(71, 85, 105, 0.95)';
        const edgeCol = isRobin ? 'rgba(110, 231, 183, 0.65)' : 'rgba(148, 163, 184, 0.55)';

        simCtx.lineWidth = 0.8;
        simCtx.strokeStyle = edgeCol;

        // Draw back-to-front vertical walls based on camera yaw
        const cosY = Math.cos(camera3D.yaw);
        const sinY = Math.sin(camera3D.yaw);

        // South vs North face
        if (cosY >= 0) {
            drawQuadPath(projScratchA, projScratchB, projTopB, projTopA);
            simCtx.fillStyle = wallLit;
            simCtx.fill();
            simCtx.stroke();
        } else {
            drawQuadPath(projScratchD, projScratchC, projTopC, projTopD);
            simCtx.fillStyle = wallLit;
            simCtx.fill();
            simCtx.stroke();
        }

        // West vs East face
        if (sinY <= 0) {
            drawQuadPath(projScratchA, projScratchD, projTopD, projTopA);
            simCtx.fillStyle = wallDark;
            simCtx.fill();
            simCtx.stroke();
        } else {
            drawQuadPath(projScratchB, projScratchC, projTopC, projTopB);
            simCtx.fillStyle = wallDark;
            simCtx.fill();
            simCtx.stroke();
        }

        // Front-most remaining walls
        if (cosY < 0) {
            drawQuadPath(projScratchA, projScratchB, projTopB, projTopA);
            simCtx.fillStyle = wallLit;
            simCtx.fill();
            simCtx.stroke();
        } else {
            drawQuadPath(projScratchD, projScratchC, projTopC, projTopD);
            simCtx.fillStyle = wallLit;
            simCtx.fill();
            simCtx.stroke();
        }

        if (sinY > 0) {
            drawQuadPath(projScratchA, projScratchD, projTopD, projTopA);
            simCtx.fillStyle = wallDark;
            simCtx.fill();
            simCtx.stroke();
        } else {
            drawQuadPath(projScratchB, projScratchC, projTopC, projTopB);
            simCtx.fillStyle = wallDark;
            simCtx.fill();
            simCtx.stroke();
        }

        // Roof cap
        drawQuadPath(projTopA, projTopB, projTopC, projTopD);
        simCtx.fillStyle = roofCol;
        simCtx.fill();
        simCtx.stroke();
    }

    function sampleAirVertexHeight(i, j) {
        const idx = j * NX + i;
        if (obstacleMask[idx] === 0) return C[idx];
        // Sample adjacent air cell so plume skirt hugs building walls smoothly without dropping to 0
        let sum = 0.0, cnt = 0;
        if (i > 0 && obstacleMask[idx - 1] === 0) { sum += C[idx - 1]; cnt++; }
        if (i < NX - 1 && obstacleMask[idx + 1] === 0) { sum += C[idx + 1]; cnt++; }
        if (j > 0 && obstacleMask[idx - NX] === 0) { sum += C[idx - NX]; cnt++; }
        if (j < NY - 1 && obstacleMask[idx + NX] === 0) { sum += C[idx + NX]; cnt++; }
        return cnt > 0 ? sum / cnt : AMBIENT_BG_HCMC;
    }

    function render3D(width, height) {
        const leafletEl = document.getElementById('hcmLeafletMap');
        if (leafletEl) leafletEl.style.display = 'none';

        simCtx.save();
        const grad = simCtx.createLinearGradient(0, 0, 0, height);
        grad.addColorStop(0, '#070b14');
        grad.addColorStop(1, '#0f172a');
        simCtx.fillStyle = grad;
        simCtx.fillRect(0, 0, width, height);

        const s = STRIDE_3D;
        const isRobin = params.wallBC === 'robin';
        let itemCount = 0;

        for (let gy = 0; gy < GY_3D; gy++) {
            const j = gy * s;
            for (let gx = 0; gx < GX_3D; gx++) {
                const i = gx * s;

                // Check if coarse 2x2 block contains a building
                const m00 = obstacleMask[j * NX + i];
                const m10 = obstacleMask[j * NX + i + 1];
                const m01 = obstacleMask[(j + 1) * NX + i];
                const m11 = obstacleMask[(j + 1) * NX + i + 1];
                const hasBldg = (m00 | m10 | m01 | m11) === 1;

                const c00 = sampleAirVertexHeight(i, j);
                const c10 = sampleAirVertexHeight(i + s, j);
                const c11 = sampleAirVertexHeight(i + s, j + s);
                const c01 = sampleAirVertexHeight(i, j + s);
                const avgC = (c00 + c10 + c11 + c01) * 0.25;

                project3DInto(i + 1, j + 1, avgC * 0.5, width, height, projScratchA);

                // Add surface plume quad
                item3DType[itemCount] = 0;
                item3DI[itemCount] = i;
                item3DJ[itemCount] = j;
                item3DDepth[itemCount] = projScratchA.depth;
                item3DVal[itemCount] = avgC;
                sortOrder3D[itemCount] = itemCount;
                itemCount++;

                // Add extruded 3D skyscraper prism if present
                if (hasBldg) {
                    const bH = Math.max(
                        obstacleHeight[j * NX + i],
                        obstacleHeight[j * NX + i + 1],
                        obstacleHeight[(j + 1) * NX + i],
                        obstacleHeight[(j + 1) * NX + i + 1],
                        160
                    );
                    project3DInto(i + 1, j + 1, bH * 0.45, width, height, projScratchB);
                    item3DType[itemCount] = 1;
                    item3DI[itemCount] = i;
                    item3DJ[itemCount] = j;
                    item3DDepth[itemCount] = projScratchB.depth - 0.008;
                    item3DVal[itemCount] = bH;
                    sortOrder3D[itemCount] = itemCount;
                    itemCount++;
                }
            }
        }

        // In-place insertion/timsort on active prefix via pre-allocated index array (back-to-front Painter's Algorithm)
        // Unused tail slots get -Infinity so they stay at the end without slicing/allocating!
        for (let k = itemCount; k < MAX_3D_ITEMS; k++) {
            item3DDepth[k] = -1e9;
            sortOrder3D[k] = k;
        }
        sortOrder3D.sort((a, b) => item3DDepth[b] - item3DDepth[a]);

        for (let n = 0; n < itemCount; n++) {
            const idx = sortOrder3D[n];
            const i = item3DI[idx];
            const j = item3DJ[idx];

            if (item3DType[idx] === 1) {
                drawExtrudedBuilding3D(i, j, item3DVal[idx], width, height, isRobin);
            } else {
                const c00 = sampleAirVertexHeight(i, j);
                const c10 = sampleAirVertexHeight(i + s, j);
                const c11 = sampleAirVertexHeight(i + s, j + s);
                const c01 = sampleAirVertexHeight(i, j + s);

                project3DInto(i, j, c00, width, height, projScratchA);
                project3DInto(i + s, j, c10, width, height, projScratchB);
                project3DInto(i + s, j + s, c11, width, height, projScratchC);
                project3DInto(i, j + s, c01, width, height, projScratchD);

                const avgC = item3DVal[idx];
                const rgb = getColorRGB(avgC);

                drawQuadPath(projScratchA, projScratchB, projScratchC, projScratchD);
                simCtx.fillStyle = `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, 0.84)`;
                simCtx.fill();

                simCtx.strokeStyle = avgC > 25 ? 'rgba(255, 255, 255, 0.15)' : 'rgba(51, 65, 85, 0.34)';
                simCtx.lineWidth = 0.65;
                simCtx.stroke();
            }
        }

        // 3D Saigon River Ribbon
        simCtx.beginPath();
        for (let k = 0; k < SAIGON_RIVER_LATLON.length; k++) {
            const pt = SAIGON_RIVER_LATLON[k];
            const cSurf = sampleConcentration(pt.x, pt.y);
            project3DInto(pt.fx, pt.fy, cSurf + 3, width, height, projScratchA);
            if (k === 0) simCtx.moveTo(projScratchA.x, projScratchA.y);
            else simCtx.lineTo(projScratchA.x, projScratchA.y);
        }
        simCtx.strokeStyle = 'rgba(56, 189, 248, 0.85)';
        simCtx.lineWidth = 3.0;
        simCtx.stroke();

        // 3D District Labels
        if (showHcmLabels) {
            simCtx.font = '700 10px Nunito, sans-serif';
            simCtx.textAlign = 'center';
            for (let i = 0; i < HCM_LANDMARKS.length; i++) {
                const lm = HCM_LANDMARKS[i];
                if (!lm.major) continue;
                const cSurf = sampleConcentration(lm.gx, lm.gy);
                project3DInto(lm.gx, lm.gy, cSurf + 10, width, height, projScratchA);
                simCtx.fillStyle = 'rgba(248, 250, 252, 0.88)';
                simCtx.fillText(lm.name, projScratchA.x, projScratchA.y);
            }
        }

        // 3D Source Beacons (Stationary = Amber, Mobile = Cyan/Violet moving smoothly!)
        for (let m = 0; m < sources.length; m++) {
            const src = sources[m];
            const cTop = Math.max(sampleConcentration(src.x, src.y), 90);
            project3DInto(src.x, src.y, 0, width, height, projScratchA);
            project3DInto(src.x, src.y, cTop + 42, width, height, projScratchB);

            const isMob = src.type === 'mobile';
            simCtx.beginPath();
            simCtx.moveTo(projScratchA.x, projScratchA.y);
            simCtx.lineTo(projScratchB.x, projScratchB.y);
            simCtx.strokeStyle = isMob ? '#22d3ee' : '#f59e0b';
            simCtx.lineWidth = 2.2;
            simCtx.stroke();

            simCtx.beginPath();
            simCtx.arc(projScratchB.x, projScratchB.y, 5.2, 0, Math.PI * 2);
            simCtx.fillStyle = isMob ? '#67e8f9' : '#fbbf24';
            simCtx.fill();
            simCtx.strokeStyle = '#0f172a';
            simCtx.lineWidth = 1.5;
            simCtx.stroke();
        }

        // 3D Monitoring Station Beacon
        const stC = sampleConcentration(station.x, station.y);
        project3DInto(station.x, station.y, stC, width, height, projScratchA);
        project3DInto(station.x, station.y, stC + 78, width, height, projScratchB);

        simCtx.beginPath();
        simCtx.moveTo(projScratchA.x, projScratchA.y);
        simCtx.lineTo(projScratchB.x, projScratchB.y);
        simCtx.strokeStyle = '#38bdf8';
        simCtx.lineWidth = 2.2;
        simCtx.stroke();

        simCtx.beginPath();
        simCtx.arc(projScratchB.x, projScratchB.y, 6, 0, Math.PI * 2);
        simCtx.fillStyle = '#0ea5e9';
        simCtx.fill();
        simCtx.strokeStyle = '#ffffff';
        simCtx.lineWidth = 1.8;
        simCtx.stroke();

        const nearLm = findNearestLandmark(station.x, station.y);
        simCtx.font = '700 11px Nunito, sans-serif';
        simCtx.fillStyle = '#7dd3fc';
        simCtx.fillText(`Trạm ${nearLm.name}: ${stC.toFixed(1)} µg/m³`, projScratchB.x - 55, projScratchB.y - 10);

        simCtx.restore();
    }

    // ============================================================================
    // 12. REAL-TIME LINE CHART & COMPASS RENDERERS
    // ============================================================================
    function sampleConcentration(gx, gy) {
        const ix = Math.min(NX - 1, Math.max(0, Math.round(gx)));
        const iy = Math.min(NY - 1, Math.max(0, Math.round(gy)));
        if (obstacleMask[iy * NX + ix] === 1) return 0.0;
        return C[iy * NX + ix];
    }

    function renderCompass() {
        const pal = typeof getStemPlotColors === 'function'
            ? getStemPlotColors()
            : { border: '#dfe3eb', muted: '#6c7587', accent: '#1d4ed8' };
        const w = compassCanvas.width;
        const h = compassCanvas.height;
        const cx = w / 2;
        const cy = h / 2;
        const r = w / 2 - 6;

        compassCtx.clearRect(0, 0, w, h);

        compassCtx.beginPath();
        compassCtx.arc(cx, cy, r, 0, Math.PI * 2);
        compassCtx.strokeStyle = pal.muted;
        compassCtx.lineWidth = 1.2;
        compassCtx.stroke();

        compassCtx.font = '600 9px Nunito, sans-serif';
        compassCtx.fillStyle = pal.muted;
        compassCtx.textAlign = 'center';
        compassCtx.textBaseline = 'middle';
        compassCtx.fillText('B', cx, 8);
        compassCtx.fillText('N', cx, h - 7);
        compassCtx.fillText('Đ', w - 7, cy);
        compassCtx.fillText('T', 7, cy);

        const rad = (params.windAngle * Math.PI) / 180;
        const ax = cx + Math.cos(rad) * (r - 8);
        const ay = cy - Math.sin(rad) * (r - 8);
        const bx = cx - Math.cos(rad) * (r - 12);
        const by = cy + Math.sin(rad) * (r - 12);

        compassCtx.beginPath();
        compassCtx.moveTo(bx, by);
        compassCtx.lineTo(ax, ay);
        compassCtx.strokeStyle = pal.accent;
        compassCtx.lineWidth = 2.2;
        compassCtx.stroke();

        const headLen = 7;
        compassCtx.beginPath();
        compassCtx.moveTo(ax, ay);
        compassCtx.lineTo(ax - headLen * Math.cos(rad - 0.45), ay + headLen * Math.sin(rad - 0.45));
        compassCtx.lineTo(ax - headLen * Math.cos(rad + 0.45), ay + headLen * Math.sin(rad + 0.45));
        compassCtx.closePath();
        compassCtx.fillStyle = pal.accent;
        compassCtx.fill();
    }

    function renderLineChart() {
        const pal = typeof getStemPlotColors === 'function'
            ? getStemPlotColors()
            : { grid: '#e3e7ef', muted: '#6c7587', accent: '#1d4ed8' };
        const rect = chartCanvas.getBoundingClientRect();
        if (chartCanvas.width !== Math.floor(rect.width) || chartCanvas.height !== Math.floor(rect.height)) {
            chartCanvas.width = Math.floor(rect.width);
            chartCanvas.height = Math.floor(rect.height);
        }
        const w = chartCanvas.width;
        const h = chartCanvas.height;
        chartCtx.clearRect(0, 0, w, h);

        if (historyInstant.length < 2) return;

        let maxY = 100;
        for (let i = 0; i < historyInstant.length; i++) {
            if (historyInstant[i] > maxY) maxY = historyInstant[i];
        }
        maxY = Math.ceil((maxY * 1.15) / 25) * 25;

        const padL = 36, padR = 12, padT = 12, padB = 20;
        const plotW = w - padL - padR;
        const plotH = h - padT - padB;

        chartCtx.strokeStyle = pal.grid;
        chartCtx.lineWidth = 1;
        chartCtx.font = '10px ' + getComputedStyle(chartCanvas).fontFamily;
        chartCtx.fillStyle = pal.muted;
        chartCtx.textAlign = 'right';

        for (let g = 0; g <= 3; g++) {
            const yVal = (maxY / 3) * g;
            const yPos = padT + plotH - (g / 3) * plotH;
            chartCtx.beginPath();
            chartCtx.moveTo(padL, yPos);
            chartCtx.lineTo(w - padR, yPos);
            chartCtx.stroke();
            chartCtx.fillText(Math.round(yVal), padL - 5, yPos + 3);
        }

        chartCtx.beginPath();
        for (let i = 0; i < historyInstant.length; i++) {
            const x = padL + (i / (MAX_HISTORY - 1)) * plotW;
            const y = padT + plotH - Math.min(1, historyInstant[i] / maxY) * plotH;
            if (i === 0) chartCtx.moveTo(x, y);
            else chartCtx.lineTo(x, y);
        }
        const lastX = padL + ((historyInstant.length - 1) / (MAX_HISTORY - 1)) * plotW;
        chartCtx.lineTo(lastX, padT + plotH);
        chartCtx.lineTo(padL, padT + plotH);
        chartCtx.closePath();

        const areaGrad = chartCtx.createLinearGradient(0, padT, 0, padT + plotH);
        areaGrad.addColorStop(0, pal.accent);
        areaGrad.addColorStop(1, 'transparent');
        chartCtx.save();
        chartCtx.globalAlpha = 0.18;
        chartCtx.fillStyle = areaGrad;
        chartCtx.fill();
        chartCtx.restore();

        chartCtx.beginPath();
        for (let i = 0; i < historySmooth.length; i++) {
            const x = padL + (i / (MAX_HISTORY - 1)) * plotW;
            const y = padT + plotH - Math.min(1, historySmooth[i] / maxY) * plotH;
            if (i === 0) chartCtx.moveTo(x, y);
            else chartCtx.lineTo(x, y);
        }
        chartCtx.strokeStyle = pal.muted;
        chartCtx.lineWidth = 1.6;
        chartCtx.setLineDash([4, 3]);
        chartCtx.stroke();
        chartCtx.setLineDash([]);

        chartCtx.beginPath();
        for (let i = 0; i < historyInstant.length; i++) {
            const x = padL + (i / (MAX_HISTORY - 1)) * plotW;
            const y = padT + plotH - Math.min(1, historyInstant[i] / maxY) * plotH;
            if (i === 0) chartCtx.moveTo(x, y);
            else chartCtx.lineTo(x, y);
        }
        chartCtx.strokeStyle = pal.accent;
        chartCtx.lineWidth = 2.0;
        chartCtx.stroke();
    }

    // ============================================================================
    // 13. UI STATE SYNC, 4-MODE CONTROLLER & SOURCE PILL LIST
    // ============================================================================
    function getVietnameseCompassName(deg) {
        const dirs = ['Đông', 'Đông-Bắc', 'Bắc', 'Tây-Bắc', 'Tây', 'Tây-Nam', 'Nam', 'Đông-Nam'];
        const idx = Math.round(((deg % 360) / 45)) % 8;
        return `${dirs[idx]} (${Math.round(deg)}°)`;
    }

    function syncSlidersFromParams() {
        document.getElementById('sliderK').value = params.K;
        const eddyReal = Math.round(params.K * 100);
        document.getElementById('valK').textContent = `${eddyReal} m²/s`;

        document.getElementById('sliderU').value = params.windSpeed;
        document.getElementById('valU').textContent = `${params.windSpeed.toFixed(1)} m/s`;

        document.getElementById('sliderTheta').value = params.windAngle;
        document.getElementById('valTheta').textContent = `${Math.round(params.windAngle)}°`;
        document.getElementById('valWindDirText').textContent = getVietnameseCompassName(params.windAngle);

        document.getElementById('sliderLambda').value = params.lambda;
        const lamState = params.lambda >= 0.15 ? 'Mưa rửa bụi' : (params.lambda >= 0.07 ? 'Ẩm nhẹ' : 'Khô ráo');
        document.getElementById('valLambda').textContent = lamState;

        document.getElementById('sliderSigma').value = params.sigma;
        document.getElementById('valSigma').textContent = params.sigma.toFixed(2);

        document.getElementById('sliderS0').value = params.S0;
        document.getElementById('valS0').textContent = `${Math.round(params.S0)} µg/m³·s`;

        document.getElementById('sliderVWall').value = params.vWall;
        renderCompass();
    }

    function updateWallBCUI() {
        const isRobin = params.wallBC === 'robin';
        document.querySelectorAll('.wallbc-btn').forEach(btn => {
            btn.classList.toggle('active', btn.getAttribute('data-wallbc') === params.wallBC);
        });
        const robinBox = document.getElementById('robinSliderBox');
        const valEl = document.getElementById('valVWall');
        const headerBadge = document.getElementById('headerBcBadge');

        if (robinBox) robinBox.style.opacity = isRobin ? '1' : '0.5';
        if (valEl) {
            valEl.textContent = isRobin ? `${params.vWall.toFixed(2)} (Đang bật)` : 'Đang tắt';
        }
        if (headerBadge) {
            headerBadge.textContent = isRobin ? 'Tường cây xanh' : 'Tường bê tông';
        }
    }

    function updateBuildingBadgeUI() {
        const badge = document.getElementById('buildingCountBadge');
        if (badge) {
            badge.textContent = `${countBuildingCells()} ô nhà`;
        }
    }

    function updateWaypointDraftUI() {
        const badge = document.getElementById('waypointDraftBadge');
        const row = document.getElementById('polylineActionRow');
        if (badge) {
            badge.textContent = mobileConfig.trajType === 'random'
                ? 'Click 1 điểm để thả'
                : `${draftWaypoints.length} điểm dừng`;
        }
        if (row) {
            row.style.display = mobileConfig.trajType === 'random' ? 'none' : 'flex';
        }
    }

    window.removeSourceAtIndex = function (idx) {
        if (idx >= 0 && idx < sources.length) {
            const removed = sources.splice(idx, 1)[0];
            updateSourceCountUI();
            if (window.StemLogger) {
                window.StemLogger.logEvent('source_remove', removed.type + '_source', removed.label, null, {
                    remaining_sources: sources.length
                });
            }
            showToast(`🗑️ Đã xóa nguồn: ${removed.label}`);
        }
    };

    window.toggleMobileSourcePause = function (idx) {
        if (idx >= 0 && idx < sources.length && sources[idx].type === 'mobile') {
            const src = sources[idx];
            const prev = src.paused;
            src.paused = !src.paused;
            updateSourceCountUI();
            if (window.StemLogger) {
                window.StemLogger.logEvent('param_change', 'mobile_source_paused', prev, src.paused, {
                    label: src.label
                });
            }
            showToast(src.paused ? `⏸ Đã tạm dừng: ${src.label}` : `▶ Tiếp tục di chuyển: ${src.label}`);
        }
    };

    function updateSourceCountUI() {
        const badge = document.getElementById('sourceCountBadge');
        if (badge) {
            badge.textContent = `${sources.length} nguồn`;
        }
        const listEl = document.getElementById('activeSourcesList');
        if (!listEl) return;

        if (sources.length === 0) {
            listEl.innerHTML = `<span style="font-size:11.5px;color:var(--text-muted);">Chưa có nguồn thải. Chọn "Nguồn cố định" hoặc "Xe / Tàu chạy" để thêm.</span>`;
            return;
        }

        listEl.innerHTML = sources.map((s, idx) => {
            if (s.type === 'mobile') {
                const pauseTxt = s.paused ? 'Chạy' : 'Dừng';
                const spdTxt = s.paused ? 'đã dừng' : `${s.speed.toFixed(1)} ô/s`;
                return `
                    <span class="source-pill">
                        <span title="${s.label}">${s.label}</span>
                        <span class="source-pill-meta">(${spdTxt})</span>
                        <button type="button" onclick="window.toggleMobileSourcePause(${idx})" title="Dừng hoặc tiếp tục">${pauseTxt}</button>
                        <button type="button" onclick="window.removeSourceAtIndex(${idx})" title="Xóa nguồn này">×</button>
                    </span>
                `;
            }
            return `
                <span class="source-pill">
                    <span title="${s.label}">${s.label}</span>
                    <button type="button" onclick="window.removeSourceAtIndex(${idx})" title="Xóa nguồn này">×</button>
                </span>
            `;
        }).join('');
    }

    function updateStationBadgeUI() {
        const nearLm = findNearestLandmark(station.x, station.y);
        const ll = gridToLatLon(station.x, station.y);
        const badge = document.getElementById('stationCoordsBadge');
        if (badge) {
            badge.textContent = `${nearLm.name} (${ll.lat.toFixed(2)}°N, ${ll.lon.toFixed(2)}°E)`;
        }
    }

    function setInteractionMode(newMode) {
        interactionMode = newMode;
        if (newMode !== 'mobile_source') {
            draftWaypoints = [];
        }

        const activeCls = `active-${newMode}`;
        document.querySelectorAll('.mode-select-btn, .toolbar-mode-btn').forEach(btn => {
            btn.classList.remove('active-station', 'active-static_source', 'active-mobile_source', 'active-building');
            if (btn.getAttribute('data-mode') === newMode) {
                btn.classList.add(activeCls);
            }
        });

        const mobPanel = document.getElementById('mobileSourceSubPanel');
        const bldgPanel = document.getElementById('buildingSubPanel');
        const hint = document.getElementById('interactionHintText');
        const bannerDot = document.getElementById('bannerIndicatorDot');
        const bannerText = document.getElementById('bannerModeText');

        mobPanel.classList.toggle('hidden', newMode !== 'mobile_source');
        bldgPanel.classList.toggle('hidden', newMode !== 'building');

        if (newMode === 'station') {
            hint.textContent = 'Nhấp lên vùng thoáng trên bản đồ TP.HCM để dời Trạm đo AQI (hoặc kéo chuột để xoay khi ở chế độ 3D).';
            bannerDot.className = 'overlay-dot';
            bannerText.textContent = viewMode === '3D'
                ? 'Chế độ 3D • Kéo chuột để xoay góc nhìn hoặc nhấp chọn vị trí Trạm đo'
                : 'Trạm đo AQI: Nhấp vào quận/huyện bất kỳ trên bản đồ để đo bụi mịn PM2.5';
            simCanvas.style.cursor = viewMode === '3D' ? 'grab' : 'crosshair';
        } else if (newMode === 'static_source') {
            hint.textContent = 'Nhấp vào một vị trí trên bản đồ để đặt thêm ống khói nhà máy hoặc điểm phát thải cố định.';
            bannerDot.className = 'overlay-dot';
            bannerText.textContent = 'Nguồn cố định: Nhấp lên bản đồ để đặt điểm phát thải mới';
            simCanvas.style.cursor = 'copy';
        } else if (newMode === 'mobile_source') {
            const modeDesc = mobileConfig.trajType === 'random'
                ? 'Nhấp 1 điểm trên bản đồ để thả xe chạy ngẫu nhiên quanh các tuyến đường.'
                : 'Nhấp lần lượt các điểm để vẽ lộ trình xe chạy, sau đó bấm "Hoàn tất tuyến" (hoặc Enter / nhấp đúp).';
            hint.textContent = modeDesc;
            bannerDot.className = 'overlay-dot';
            bannerText.textContent = mobileConfig.trajType === 'random'
                ? 'Xe / Tàu đi ngẫu nhiên: Nhấp 1 điểm trên bản đồ để thả phương tiện'
                : 'Vẽ lộ trình xe / tàu: Nhấp chọn các điểm trên bản đồ rồi nhấn Enter để chạy';
            simCanvas.style.cursor = 'crosshair';
            updateWaypointDraftUI();
        } else if (newMode === 'building') {
            const toolText = buildingTool === 'rect'
                ? 'Kéo thả hình chữ nhật trên bản đồ 2D để dựng khối cao ốc chắn gió.'
                : (buildingTool === 'brush' ? 'Nhấn giữ và quét chuột để vẽ cụm nhà đô thị.' : 'Nhấn giữ và quét chuột để tẩy xóa tòa nhà, mở lại hành lang gió.');
            hint.textContent = toolText;
            bannerDot.className = 'overlay-dot';
            bannerText.textContent = `Vẽ tòa nhà (${buildingTool === 'rect' ? 'Khối chữ nhật' : (buildingTool === 'brush' ? 'Cọ vẽ nhà' : 'Tẩy xóa')}): Luồng gió quanh nhà tự cập nhật`;
            simCanvas.style.cursor = 'cell';
        }
    }

    function finalizeDraftMobileRoute() {
        if (draftWaypoints.length < 2) {
            showToast('⚠️ Hãy click ít nhất 2 điểm trên bản đồ để tạo tuyến đường cho nguồn di động!');
            return;
        }
        const firstLm = findNearestLandmark(draftWaypoints[0].x, draftWaypoints[0].y);
        const lastLm = findNearestLandmark(draftWaypoints[draftWaypoints.length - 1].x, draftWaypoints[draftWaypoints.length - 1].y);
        const isLoop = mobileConfig.trajType === 'loop' || mobileConfig.routeBehavior === 'loop';
        const routeLabel = isLoop
            ? `Vòng xe ${firstLm.name} (${draftWaypoints.length} điểm)`
            : `Tuyến xe ${firstLm.name} → ${lastLm.name}`;

        const newMob = createMobileSource({
            vehicleKind: 'truck',
            motionMode: mobileConfig.trajType,
            routeBehavior: mobileConfig.trajType === 'loop' ? 'loop' : mobileConfig.routeBehavior,
            waypoints: draftWaypoints.slice(),
            speed: mobileConfig.speed,
            power: params.S0 * 0.9,
            vitEnabled: mobileConfig.vitEnabled,
            resuspEnabled: mobileConfig.resuspEnabled,
            label: routeLabel
        });

        sources.push(newMob);
        draftWaypoints = [];
        updateWaypointDraftUI();
        updateSourceCountUI();
        if (window.StemLogger) {
            window.StemLogger.logEvent('source_add', 'mobile_custom_route', null, routeLabel, {
                motion_mode: newMob.motionMode,
                waypoints_count: newMob.waypoints.length,
                speed: newMob.speed
            });
        }
        showToast(`🚚 Đã hoàn tất tuyến và thả nguồn di động: ${routeLabel}`);
    }

    // ============================================================================
    // 14. DOM EVENT BINDINGS & CLEAN POINTER / TOUCH / KEYBOARD SEPARATION
    // ============================================================================
    document.querySelectorAll('.mode-select-btn, .toolbar-mode-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            setInteractionMode(btn.getAttribute('data-mode'));
        });
    });

    document.querySelectorAll('.traj-type-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            mobileConfig.trajType = btn.getAttribute('data-traj');
            draftWaypoints = [];
            document.querySelectorAll('.traj-type-btn').forEach(b => {
                b.classList.toggle('active', b === btn);
            });
            setInteractionMode('mobile_source');
        });
    });

    document.getElementById('finishRouteBtn').addEventListener('click', finalizeDraftMobileRoute);
    document.getElementById('cancelRouteBtn').addEventListener('click', () => {
        draftWaypoints = [];
        updateWaypointDraftUI();
        showToast('✖ Đã hủy tuyến đường đang vẽ.');
    });

    window.addEventListener('keydown', (e) => {
        if (interactionMode === 'mobile_source' && draftWaypoints.length > 0) {
            if (e.key === 'Enter') {
                e.preventDefault();
                finalizeDraftMobileRoute();
            } else if (e.key === 'Escape') {
                e.preventDefault();
                draftWaypoints = [];
                updateWaypointDraftUI();
                showToast('✖ Đã hủy tuyến đường đang vẽ.');
            }
        }
    });

    document.getElementById('sliderMobileSpeed').addEventListener('input', (e) => {
        mobileConfig.speed = parseFloat(e.target.value);
        const kmh = Math.round(mobileConfig.speed * 16);
        document.getElementById('valMobileSpeed').textContent = `${mobileConfig.speed.toFixed(1)} ô/s (~${kmh} km/h)`;
        sources.forEach(s => {
            if (s.type === 'mobile') s.speed = mobileConfig.speed;
        });
        updateSourceCountUI();
    });

    document.getElementById('selectRouteBehavior').addEventListener('change', (e) => {
        const prev = mobileConfig.routeBehavior;
        mobileConfig.routeBehavior = e.target.value;
        sources.forEach(s => {
            if (s.type === 'mobile' && s.motionMode !== 'random' && s.motionMode !== 'loop') {
                s.routeBehavior = mobileConfig.routeBehavior;
            }
        });
        if (window.StemLogger && prev !== mobileConfig.routeBehavior) {
            window.StemLogger.logEvent('param_change', 'mobile_route_behavior', prev, mobileConfig.routeBehavior);
        }
    });

    document.getElementById('chkMobileVIT').addEventListener('change', (e) => {
        const prev = mobileConfig.vitEnabled;
        mobileConfig.vitEnabled = e.target.checked;
        sources.forEach(s => {
            if (s.type === 'mobile') s.vitEnabled = mobileConfig.vitEnabled;
        });
        if (window.StemLogger && prev !== mobileConfig.vitEnabled) {
            window.StemLogger.logEvent('param_change', 'mobile_vit_enabled', prev, mobileConfig.vitEnabled);
        }
    });

    document.getElementById('chkMobileResusp').addEventListener('change', (e) => {
        const prev = mobileConfig.resuspEnabled;
        mobileConfig.resuspEnabled = e.target.checked;
        sources.forEach(s => {
            if (s.type === 'mobile') s.resuspEnabled = mobileConfig.resuspEnabled;
        });
        if (window.StemLogger && prev !== mobileConfig.resuspEnabled) {
            window.StemLogger.logEvent('param_change', 'mobile_resusp_enabled', prev, mobileConfig.resuspEnabled);
        }
    });

    document.querySelectorAll('.mobile-route-preset-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            spawnPresetMobileRoute(btn.getAttribute('data-route-preset'), false);
        });
    });

    // Building sub-tools & Wall BCs
    document.querySelectorAll('.btool-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            buildingTool = btn.getAttribute('data-btool');
            document.querySelectorAll('.btool-btn').forEach(b => {
                b.classList.toggle('active', b === btn);
            });
            setInteractionMode('building');
        });
    });

    document.querySelectorAll('.wallbc-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const prev = params.wallBC;
            params.wallBC = btn.getAttribute('data-wallbc');
            updateWallBCUI();
            if (window.StemLogger && prev !== params.wallBC) {
                window.StemLogger.logEvent('param_change', 'wall_bc', prev, params.wallBC);
            }
            showToast(params.wallBC === 'robin'
                ? `🌿 Đã bật Tường cây xanh hấp thụ (Robin: v_d = ${params.vWall.toFixed(2)})`
                : '🧱 Đã bật Tường bê tông không thấm (Neumann: ∂C/∂n = 0)');
        });
    });

    document.getElementById('sliderVWall').addEventListener('input', (e) => {
        params.vWall = parseFloat(e.target.value);
        if (params.wallBC !== 'robin') {
            params.wallBC = 'robin';
        }
        updateWallBCUI();
    });

    document.getElementById('clearBuildingsBtn').addEventListener('click', () => {
        clearAllBuildings(false);
    });

    document.querySelectorAll('.building-preset-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            loadBuildingPreset(btn.getAttribute('data-bpreset'), false);
        });
    });

    // Clear & Pause controls
    document.getElementById('clearSourcesBtn').addEventListener('click', () => {
        const prevCount = sources.length;
        sources = [];
        draftWaypoints = [];
        updateWaypointDraftUI();
        updateSourceCountUI();
        if (window.StemLogger && prevCount > 0) {
            window.StemLogger.logEvent('source_remove', 'clear_all_sources', prevCount, 0);
        }
        showToast('🗑️ Đã xóa toàn bộ nguồn tĩnh và nguồn di động trên bản đồ.');
    });

    document.getElementById('clearAirBtn').addEventListener('click', () => {
        resetAirConcentrationField(AMBIENT_BG_HCMC);
        historyInstant.length = 0;
        historySmooth.length = 0;
        if (!quizSubmitted && Object.keys(userQuizAnswers).length === 0) {
            shuffleDustQuizQuestions();
            renderDustQuiz();
            if (window.StemLogger) window.StemLogger.syncQuizStructure(dustQuizQuestions);
        }
        if (window.StemLogger) {
            window.StemLogger.logEvent('sim_reset', 'clean_air_field', 'polluted', AMBIENT_BG_HCMC);
        }
        showToast('🌬️ Đã làm sạch bầu khí quyển TP.HCM về mức nền tự nhiên (giữ nguyên tòa nhà & nguồn).');
    });

    document.getElementById('pauseResumeBtn').addEventListener('click', () => {
        const prev = isRunning;
        isRunning = !isRunning;
        const txt = document.getElementById('pauseResumeText');
        const btn = document.getElementById('pauseResumeBtn');
        if (isRunning) {
            txt.textContent = 'Tạm dừng';
            btn.classList.remove('active');
        } else {
            txt.textContent = 'Tiếp tục';
            btn.classList.add('active');
        }
        if (window.StemLogger) {
            window.StemLogger.logEvent(isRunning ? 'sim_run' : 'sim_pause', 'dust_spde', prev, isRunning);
        }
    });

    document.querySelectorAll('.preset-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            loadPreset(btn.getAttribute('data-preset'));
        });
    });

    // Atmospheric Sliders
    document.getElementById('sliderK').addEventListener('input', (e) => {
        params.K = parseFloat(e.target.value);
        syncSlidersFromParams();
    });
    document.getElementById('sliderU').addEventListener('input', (e) => {
        params.windSpeed = parseFloat(e.target.value);
        syncSlidersFromParams();
        stepCFD(0.22, 18);
    });
    document.getElementById('sliderTheta').addEventListener('input', (e) => {
        params.windAngle = parseFloat(e.target.value);
        syncSlidersFromParams();
        stepCFD(0.22, 18);
    });
    document.getElementById('sliderLambda').addEventListener('input', (e) => {
        params.lambda = parseFloat(e.target.value);
        syncSlidersFromParams();
    });
    document.getElementById('sliderSigma').addEventListener('input', (e) => {
        params.sigma = parseFloat(e.target.value);
        syncSlidersFromParams();
    });
    document.getElementById('sliderS0').addEventListener('input', (e) => {
        params.S0 = parseFloat(e.target.value);
        syncSlidersFromParams();
        sources.forEach(s => {
            s.power = s.type === 'mobile' ? params.S0 * 0.9 : params.S0;
        });
    });

    // Interactive Compass
    function updateWindFromCompassEvent(e) {
        const rect = compassCanvas.getBoundingClientRect();
        const cx = rect.width / 2;
        const cy = rect.height / 2;
        const dx = (e.clientX - rect.left) - cx;
        const dy = cy - (e.clientY - rect.top);
        let deg = (Math.atan2(dy, dx) * 180) / Math.PI;
        if (deg < 0) deg += 360;
        params.windAngle = Math.round(deg);
        syncSlidersFromParams();
        stepCFD(0.22, 18);
    }
    let isDraggingCompass = false;
    compassCanvas.addEventListener('pointerdown', (e) => {
        if (window.StemLogger) {
            window.StemLogger.beginGesture('wind_compass', params.windAngle);
        }
        isDraggingCompass = true;
        updateWindFromCompassEvent(e);
    });
    window.addEventListener('pointermove', (e) => {
        if (isDraggingCompass) updateWindFromCompassEvent(e);
    });
    window.addEventListener('pointerup', () => {
        if (isDraggingCompass) {
            isDraggingCompass = false;
            if (window.StemLogger) {
                window.StemLogger.endGesture('wind_compass', {
                    type: 'param_change',
                    target: 'wind_angle_compass',
                    newVal: params.windAngle
                });
            }
        }
    });

    // 2D / 3D Switcher & Visual Toggles
    const view2DBtn = document.getElementById('view2DBtn');
    const view3DBtn = document.getElementById('view3DBtn');
    const resetCamBtn = document.getElementById('resetCamera3DBtn');

    view2DBtn.addEventListener('click', () => {
        if (viewMode === '2D') return;
        const prev = viewMode;
        viewMode = '2D';
        view2DBtn.className = 'ds-tab active';
        view3DBtn.className = 'ds-tab';
        resetCamBtn.classList.add('hidden');
        setInteractionMode(interactionMode);
        if (hcmMap) setTimeout(() => hcmMap.invalidateSize(), 50);
        if (window.StemLogger) {
            window.StemLogger.logEvent('view_switch', 'map_dimension', prev, '2D');
        }
    });

    view3DBtn.addEventListener('click', () => {
        if (viewMode === '3D') return;
        const prev = viewMode;
        viewMode = '3D';
        view3DBtn.className = 'ds-tab active';
        view2DBtn.className = 'ds-tab';
        resetCamBtn.classList.remove('hidden');
        setInteractionMode(interactionMode);
        if (window.StemLogger) {
            window.StemLogger.logEvent('view_switch', 'map_dimension', prev, '3D');
        }
    });

    resetCamBtn.addEventListener('click', () => {
        camera3D.yaw = -0.62;
        camera3D.pitch = 0.64;
    });

    document.getElementById('toggleWindVectors').addEventListener('change', (e) => {
        const prev = showWindVectors;
        showWindVectors = e.target.checked;
        if (window.StemLogger) window.StemLogger.logEvent('layer_toggle', 'wind_vectors', prev, showWindVectors);
    });
    document.getElementById('toggleHcmLabels').addEventListener('change', (e) => {
        const prev = showHcmLabels;
        showHcmLabels = e.target.checked;
        if (window.StemLogger) window.StemLogger.logEvent('layer_toggle', 'hcm_labels', prev, showHcmLabels);
    });
    document.getElementById('toggleParticles').addEventListener('change', (e) => {
        const prev = showParticles;
        showParticles = e.target.checked;
        if (window.StemLogger) window.StemLogger.logEvent('layer_toggle', 'wind_particles', prev, showParticles);
    });
    document.getElementById('toggleContours').addEventListener('change', (e) => {
        const prev = showContours;
        showContours = e.target.checked;
        if (window.StemLogger) window.StemLogger.logEvent('layer_toggle', 'aqi_contours', prev, showContours);
    });

    // Canvas Coordinate Conversion (Handles both 2D Map & 3D Floor Unprojection)
    function clientEventToGrid(e) {
        const rect = simCanvas.getBoundingClientRect();
        const px = e.clientX - rect.left;
        const py = e.clientY - rect.top;
        let gx, gy;

        if (viewMode === '2D') {
            gx = Math.round((px / rect.width) * (NX - 1));
            gy = Math.round(((rect.height - py) / rect.height) * (NY - 1));
        } else {
            const floorPt = unproject3DFloor(px, py, rect.width, rect.height);
            gx = floorPt.x;
            gy = floorPt.y;
        }
        gx = Math.min(NX - 3, Math.max(2, gx));
        gy = Math.min(NY - 3, Math.max(2, gy));
        return { px, py, gx, gy };
    }

    simCanvas.addEventListener('pointerdown', (e) => {
        if (e.button !== undefined && e.button !== 0) return;
        simCanvas.setPointerCapture(e.pointerId);

        const pt = clientEventToGrid(e);
        pointerState.isDown = true;
        pointerState.startX = pt.px;
        pointerState.startY = pt.py;
        pointerState.currX = pt.px;
        pointerState.currY = pt.py;
        pointerState.startGridX = pt.gx;
        pointerState.startGridY = pt.gy;
        pointerState.currGridX = pt.gx;
        pointerState.currGridY = pt.gy;
        pointerState.dragDistance = 0;
        pointerState.brushModified = false;
        pointerState.bldgCellsBefore = interactionMode === 'building' ? countBuildingCells() : 0;

        // Building Tools in 2D (or non-orbit)
        if (interactionMode === 'building' && viewMode === '2D') {
            if (buildingTool === 'rect') {
                pointerState.rectActive = true;
            } else if (buildingTool === 'brush') {
                if (applyBuildingBrush(pt.gx, pt.gy, 1, false)) {
                    pointerState.brushModified = true;
                }
            } else if (buildingTool === 'erase') {
                if (applyBuildingBrush(pt.gx, pt.gy, 1, true)) {
                    pointerState.brushModified = true;
                }
            }
        }
    });

    simCanvas.addEventListener('pointermove', (e) => {
        const pt = clientEventToGrid(e);
        pointerState.hasHover = true;

        if (!pointerState.isDown) {
            pointerState.currGridX = pt.gx;
            pointerState.currGridY = pt.gy;
            return;
        }

        const dx = pt.px - pointerState.currX;
        const dy = pt.py - pointerState.currY;
        pointerState.dragDistance += Math.hypot(dx, dy);
        pointerState.currX = pt.px;
        pointerState.currY = pt.py;
        pointerState.currGridX = pt.gx;
        pointerState.currGridY = pt.gy;

        if (viewMode === '3D') {
            // In 3D mode, dragging always orbits the 3D camera smoothly
            camera3D.yaw += dx * 0.008;
            camera3D.pitch = Math.min(1.25, Math.max(0.22, camera3D.pitch + dy * 0.006));
            return;
        }

        if (interactionMode === 'building') {
            if (buildingTool === 'brush') {
                if (applyBuildingBrush(pt.gx, pt.gy, 1, false)) {
                    pointerState.brushModified = true;
                    stepCFD(0.18, 10);
                }
            } else if (buildingTool === 'erase') {
                if (applyBuildingBrush(pt.gx, pt.gy, 1, true)) {
                    pointerState.brushModified = true;
                    stepCFD(0.18, 10);
                }
            }
        }
    });

    simCanvas.addEventListener('pointerleave', () => {
        pointerState.hasHover = false;
    });

    simCanvas.addEventListener('pointerup', (e) => {
        if (!pointerState.isDown) return;
        pointerState.isDown = false;

        const pt = clientEventToGrid(e);
        const wasClick = pointerState.dragDistance < 6;

        // 1. Handle Building Mode Finalization
        if (interactionMode === 'building') {
            if (viewMode === '2D' && buildingTool === 'rect' && pointerState.rectActive) {
                pointerState.rectActive = false;
                fillBuildingRect(pointerState.startGridX, pointerState.startGridY, pt.gx, pt.gy, 175);
                sanitizeEntitiesAfterBuildingEdit();
                warmupCFD(14);
                const afterCells = countBuildingCells();
                if (window.StemLogger && afterCells !== pointerState.bldgCellsBefore) {
                    window.StemLogger.logEvent('map_edit', 'building_rect', pointerState.bldgCellsBefore, afterCells, {
                        delta_cells: afterCells - pointerState.bldgCellsBefore,
                        rect: [pointerState.startGridX, pointerState.startGridY, pt.gx, pt.gy]
                    });
                }
                showToast('🏢 Đã dựng khối tòa nhà và tính lại trường dòng chảy CFD u(x,y)!');
                return;
            }
            if (pointerState.brushModified) {
                sanitizeEntitiesAfterBuildingEdit();
                warmupCFD(12);
                pointerState.brushModified = false;
                const afterCells = countBuildingCells();
                if (window.StemLogger && afterCells !== pointerState.bldgCellsBefore) {
                    window.StemLogger.logEvent('map_edit', 'building_' + buildingTool, pointerState.bldgCellsBefore, afterCells, {
                        delta_cells: afterCells - pointerState.bldgCellsBefore,
                        tool: buildingTool
                    });
                }
                return;
            }
            if (viewMode === '3D' && wasClick) {
                if (buildingTool === 'erase') {
                    applyBuildingBrush(pt.gx, pt.gy, 1, true);
                } else {
                    fillBuildingRect(pt.gx - 1, pt.gy - 1, pt.gx + 1, pt.gy + 1, 185);
                }
                sanitizeEntitiesAfterBuildingEdit();
                warmupCFD(12);
                const afterCells = countBuildingCells();
                if (window.StemLogger && afterCells !== pointerState.bldgCellsBefore) {
                    window.StemLogger.logEvent('map_edit', 'building_3d_' + buildingTool, pointerState.bldgCellsBefore, afterCells, {
                        delta_cells: afterCells - pointerState.bldgCellsBefore
                    });
                }
                return;
            }
            return;
        }

        // For Station / Static Source / Mobile Source, ignore camera drag gestures
        if (!wasClick) return;

        const gx = pt.gx;
        const gy = pt.gy;
        const nearLm = findNearestLandmark(gx, gy);

        // 2. Mode: AQI Monitoring Station
        if (interactionMode === 'station') {
            if (isObstacleCell(gx, gy)) {
                showToast('⚠️ Không thể đặt Trạm đo AQI bên trong khối tòa nhà! Hãy click vào vùng thoáng khí.');
                return;
            }
            const prevSt = { x: station.x, y: station.y };
            station.x = gx;
            station.y = gy;
            updateStationBadgeUI();
            if (window.StemLogger && (prevSt.x !== gx || prevSt.y !== gy)) {
                window.StemLogger.logEvent('station_move', 'aqi_station', prevSt, {
                    x: gx,
                    y: gy,
                    landmark: nearLm.name
                });
            }
            showToast(`📡 Đã dời Trạm quan trắc AQI tới khu vực ${nearLm.name}`);
            return;
        }

        // 3. Mode: Stationary Source
        if (interactionMode === 'static_source') {
            if (isObstacleCell(gx, gy)) {
                showToast('⚠️ Không thể đặt ống khói bên trong khối tòa nhà! Hãy chọn ô không khí.');
                return;
            }
            const newLabel = `Ống khói #${sourceIdCounter} (${nearLm.name})`;
            const src = createStaticSource(gx, gy, params.S0, newLabel);
            sources.push(src);
            injectGaussianKernelAtPoint(src.x, src.y, params.S0 * 0.45);
            updateSourceCountUI();
            if (window.StemLogger) {
                window.StemLogger.logEvent('source_add', 'static_source', null, newLabel, {
                    x: gx,
                    y: gy,
                    power: src.power
                });
            }
            showToast(`🏭 Đã đặt ${newLabel} (${params.S0} µg/m³·s)`);
            return;
        }

        // 4. Mode: Mobile Source
        if (interactionMode === 'mobile_source') {
            if (isObstacleCell(gx, gy)) {
                showToast('⚠️ Điểm quỹ đạo nằm trong tòa nhà! Hãy chọn vị trí trên đường/không khí.');
                return;
            }
            if (mobileConfig.trajType === 'random') {
                const label = `Xe SDE #${sourceIdCounter} (${nearLm.name})`;
                const sdeSrc = createMobileSource({
                    vehicleKind: 'motorbike',
                    motionMode: 'random',
                    x: gx,
                    y: gy,
                    speed: mobileConfig.speed,
                    power: params.S0 * 0.88,
                    vitEnabled: mobileConfig.vitEnabled,
                    resuspEnabled: mobileConfig.resuspEnabled,
                    label
                });
                sources.push(sdeSrc);
                updateSourceCountUI();
                if (window.StemLogger) {
                    window.StemLogger.logEvent('source_add', 'mobile_sde_source', null, label, {
                        x: gx,
                        y: gy,
                        speed: sdeSrc.speed
                    });
                }
                showToast(`🎲 Đã thả nguồn chuyển động ngẫu nhiên: ${label}`);
            } else {
                // Avoid duplicate consecutive waypoint on double-click second event
                const lastWp = draftWaypoints[draftWaypoints.length - 1];
                if (!lastWp || lastWp.x !== gx || lastWp.y !== gy) {
                    draftWaypoints.push({ x: gx, y: gy });
                    updateWaypointDraftUI();
                }
            }
        }
    });

    simCanvas.addEventListener('dblclick', (e) => {
        if (interactionMode === 'mobile_source' && mobileConfig.trajType !== 'random' && draftWaypoints.length >= 2) {
            e.preventDefault();
            finalizeDraftMobileRoute();
        }
    });

    // ============================================================================
    // 15. MAIN 60 FPS SIMULATION & ANALYTICS LOOP (ZERO ALLOCATIONS IN LOOP)
    // ============================================================================
    let frameCounter = 0;

    function updateAnalyticsUI() {
        let maxC = 0.0;
        let sumC = 0.0;
        let airCount = 0;

        for (let k = 0; k < N_CELLS; k++) {
            if (obstacleMask[k] === 0) {
                const val = C[k];
                if (val > maxC) maxC = val;
                sumC += val;
                airCount++;
            }
        }
        const meanC = airCount > 0 ? sumC / airCount : 0.0;
        lastDomainMaxC = maxC;
        lastDomainMeanC = meanC;

        document.getElementById('domainMaxVal').textContent = `${maxC.toFixed(1)} µg/m³`;
        document.getElementById('domainMeanVal').textContent = `${meanC.toFixed(1)} µg/m³`;

        const stVal = sampleConcentration(station.x, station.y);
        lastStationVal = stVal;
        smoothedStationVal = historySmooth.length === 0
            ? stVal
            : 0.88 * smoothedStationVal + 0.12 * stVal;

        historyInstant.push(stVal);
        historySmooth.push(smoothedStationVal);
        if (historyInstant.length > MAX_HISTORY) {
            historyInstant.shift();
            historySmooth.shift();
        }

        document.getElementById('stationPmValue').textContent = stVal.toFixed(1);
        const noiseDiff = Math.abs(stVal - smoothedStationVal);
        document.getElementById('stationNoiseDelta').textContent = `±${noiseDiff.toFixed(1)} µg/m³`;

        const aqi = getAqiInfo(stVal);
        const aqiBadge = document.getElementById('stationAqiBadge');
        aqiBadge.textContent = aqi.label;
        aqiBadge.className = `aqi-status ${aqi.badgeClass}`;
        document.getElementById('stationHealthAdvice').textContent = aqi.advice;

        const meterMarker = document.getElementById('aqiMeterMarker');
        if (meterMarker) {
            let pct = 0;
            if (stVal <= 25) pct = (stVal / 25) * 14;
            else if (stVal <= 50) pct = 14 + ((stVal - 25) / 25) * 14;
            else if (stVal <= 100) pct = 28 + ((stVal - 50) / 50) * 18;
            else if (stVal <= 150) pct = 46 + ((stVal - 100) / 50) * 18;
            else if (stVal <= 250) pct = 64 + ((stVal - 150) / 100) * 18;
            else pct = 82 + Math.min(18, ((stVal - 250) / 150) * 18);
            meterMarker.style.left = `${Math.max(2, Math.min(98, pct)).toFixed(1)}%`;
        }

        renderHotspots();
        renderLineChart();
    }

    function renderHotspots() {
        const list = document.getElementById('hotspotList');
        if (!list) return;
        const top = HCM_LANDMARKS.map(lm => {
            const g = latLonToGrid(lm.lat, lm.lon);
            return { name: lm.name, value: sampleConcentration(g.x, g.y) };
        }).sort((a, b) => b.value - a.value).slice(0, 3);
        list.innerHTML = top.map(p =>
            `<li><span>${p.name}</span><b class="${getAqiInfo(p.value).badgeClass}">${p.value.toFixed(1)}</b></li>`
        ).join('');
    }

    function animate() {
        if (isRunning && currentDustTab === 'sim' && window.StemLogger) {
            window.StemLogger.tickFrame();
        }
        const rect = simCanvas.getBoundingClientRect();
        if (rect.width > 0 && rect.height > 0) {
            // Layout size for drawing, device pixels for the bitmap, so the map stays sharp.
            const cssWidth = Math.floor(rect.width);
            const cssHeight = Math.floor(rect.height);
            const ratio = Math.min(2, window.devicePixelRatio || 1);
            const targetW = Math.round(cssWidth * ratio);
            const targetH = Math.round(cssHeight * ratio);
            if (simCanvas.width !== targetW || simCanvas.height !== targetH) {
                simCanvas.width = targetW;
                simCanvas.height = targetH;
                if (hcmMap) {
                    hcmMap.invalidateSize();
                    hcmMap.fitBounds([[LAT_MIN, LON_MIN], [LAT_MAX, LON_MAX]], { animate: false, padding: [0, 0] });
                }
            }

            if (isRunning) {
                stepSPDE(0.08);
                frameCounter++;
                if (frameCounter % 2 === 0) {
                    updateAnalyticsUI();
                }
            }

            simCtx.setTransform(ratio, 0, 0, ratio, 0, 0);
            if (viewMode === '2D') {
                render2D(cssWidth, cssHeight);
            } else {
                render3D(cssWidth, cssHeight);
            }
        }

        requestAnimationFrame(animate);
    }

    window.toggleDustSidebar = function () {
        const grid = document.getElementById('dustGrid');
        const btn = document.getElementById('btnToggleDustSidebar');
        if (!grid) return;
        const collapsed = grid.classList.toggle('sidebar-collapsed');
        if (btn) btn.classList.toggle('active', collapsed);
        setTimeout(() => {
            if (hcmMap) {
                hcmMap.invalidateSize();
                hcmMap.fitBounds([[LAT_MIN, LON_MIN], [LAT_MAX, LON_MAX]], { animate: false, padding: [0, 0] });
            }
            renderLineChart();
        }, 60);
    };

    window.addEventListener('stem-theme-change', () => {
        renderCompass();
        renderLineChart();
    });

    window.onload = function () {
        initLeafletMap();
        shuffleDustQuizQuestions();
        renderDustQuiz();
        setInteractionMode('station');
        updateWallBCUI();
        loadPreset('industrial', true);
        updateAnalyticsUI();

        if (window.StemLogger) {
            window.StemLogger.init({
                simId: 'dust',
                independentVars: [
                    'K',
                    'wind_speed',
                    'wind_angle',
                    'lambda',
                    'sigma',
                    'S0',
                    'wall_bc',
                    'v_wall',
                    'mobile_speed',
                    'mobile_vit',
                    'mobile_resusp'
                ],
                quizTotal: dustQuizQuestions.length,
                isSimActive: () => currentDustTab === 'sim' && isRunning,
                getParams: () => ({
                    scenario: activePresetKey,
                    K: Number(params.K.toFixed(3)),
                    wind_speed: Number(params.windSpeed.toFixed(2)),
                    wind_angle: Math.round(params.windAngle),
                    lambda: Number(params.lambda.toFixed(4)),
                    sigma: Number(params.sigma.toFixed(3)),
                    S0: Math.round(params.S0),
                    wall_bc: params.wallBC,
                    v_wall: Number(params.vWall.toFixed(3)),
                    mobile_speed: Number(mobileConfig.speed.toFixed(2)),
                    mobile_route_behavior: mobileConfig.routeBehavior,
                    mobile_vit: Boolean(mobileConfig.vitEnabled),
                    mobile_resusp: Boolean(mobileConfig.resuspEnabled),
                    source_count: sources.length,
                    building_cells: countBuildingCells(),
                    view_mode: viewMode
                }),
                getKpi: () => ({
                    is_running: Boolean(isRunning),
                    station_pm25: Number(lastStationVal.toFixed(2)),
                    station_smooth_pm25: Number(smoothedStationVal.toFixed(2)),
                    domain_max_pm25: Number(lastDomainMaxC.toFixed(2)),
                    domain_mean_pm25: Number(lastDomainMeanC.toFixed(2)),
                    u_max_ms: Number(currentUMax.toFixed(2)),
                    station_x: station.x,
                    station_y: station.y
                })
            });

            window.StemLogger.syncQuizStructure(dustQuizQuestions);

            window.StemLogger.bindRangeSlider('sliderU', {
                target: 'wind_speed',
                parse: (v) => Number(parseFloat(v).toFixed(1))
            });
            window.StemLogger.bindRangeSlider('sliderTheta', {
                target: 'wind_angle',
                parse: (v) => Math.round(parseFloat(v))
            });
            window.StemLogger.bindRangeSlider('sliderK', {
                target: 'eddy_diffusivity_K',
                parse: (v) => Number(parseFloat(v).toFixed(2))
            });
            window.StemLogger.bindRangeSlider('sliderLambda', {
                target: 'rain_deposition_lambda',
                parse: (v) => Number(parseFloat(v).toFixed(3))
            });
            window.StemLogger.bindRangeSlider('sliderS0', {
                target: 'emission_rate_S0',
                parse: (v) => Math.round(parseFloat(v))
            });
            window.StemLogger.bindRangeSlider('sliderSigma', {
                target: 'urban_turbulence_sigma',
                parse: (v) => Number(parseFloat(v).toFixed(2))
            });
            window.StemLogger.bindRangeSlider('sliderVWall', {
                target: 'green_wall_v_d',
                parse: (v) => Number(parseFloat(v).toFixed(2))
            });
            window.StemLogger.bindRangeSlider('sliderMobileSpeed', {
                target: 'mobile_source_speed',
                parse: (v) => Number(parseFloat(v).toFixed(1))
            });
        }

        animate();
    };
})();
