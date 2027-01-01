/* ============================================================================
 * Mô-đun Ghi Nhật Ký Thao Tác Nghiên Cứu STEM — Schema v1.5 (Vanilla JS)
 * Đối tượng toàn cục: window.StemLogger
 * - Đồng bộ mã ẩn danh 1 lần qua localStorage & postMessage (Portal <-> iframe)
 * - Tuân thủ đạo đức nghiên cứu BERA (2024): Chỉ lưu mã ẩn danh, không lưu PII
 * - Data Hygiene: Chống nhiễu slider (pointerdown/change + debounce 400ms),
 *   gom sự kiện vẽ cọ trên pointerup, trừ thời gian ẩn tab (visibilitychange),
 *   tự động tính VOTAT (changed_vars_since_last_run) và lưu nháp chống F5.
 * - Nộp Google Drive qua Google Apps Script (text/plain tránh CORS preflight)
 *   kèm thử lại 1 lần, timeout 12s và tự động tải .json dự phòng khi lỗi mạng.
 * ============================================================================ */

(function (global) {
  'use strict';

  const PROFILE_STORAGE_KEY = 'stem_research_profile_v1';
  const DRAFT_PREFIX = 'stem_research_log_';
  const AUTOSAVE_THROTTLE_MS = 2000;
  const SLIDER_KEY_DEBOUNCE_MS = 400;
  const STRATEGIC_PAUSE_MS = 3000;
  const CONTINUOUS_VOTAT_WINDOW_MS = 3000;

  const ALLOWED_CYCLES = ['pilot_1', 'main_2', 'practice'];
  const CODE_REGEX = /^[A-Za-z0-9_-]{2,24}$/;

  function getConfig() {
    const cfg = global.STEM_LOGGER_CONFIG || {};
    return {
      DRIVE_WEBHOOK_URL: String(cfg.DRIVE_WEBHOOK_URL || '').trim(),
      UPLOAD_TOKEN: String(cfg.UPLOAD_TOKEN || 'STEM_RESEARCH_2026'),
      UPLOAD_TIMEOUT_MS: Number(cfg.UPLOAD_TIMEOUT_MS) > 0 ? Number(cfg.UPLOAD_TIMEOUT_MS) : 12000,
      DEFAULT_CYCLE: ALLOWED_CYCLES.includes(cfg.DEFAULT_CYCLE) ? cfg.DEFAULT_CYCLE : 'pilot_1',
      DEFAULT_LESSON_NO: clampInt(cfg.DEFAULT_LESSON_NO, 1, 6, 1),
      AUTO_PROMPT_IDENTITY: cfg.AUTO_PROMPT_IDENTITY !== false,
      SCHEMA_VERSION: String(cfg.SCHEMA_VERSION || '1.5'),
      APP_VERSION: String(cfg.APP_VERSION || '1.5.0')
    };
  }

  function clampInt(val, min, max, fallback) {
    const n = parseInt(val, 10);
    if (!Number.isFinite(n)) return fallback;
    return Math.max(min, Math.min(max, n));
  }

  function pad2(n) {
    return n < 10 ? '0' + n : String(n);
  }

  function formatYMD(date) {
    return (
      date.getFullYear() +
      pad2(date.getMonth() + 1) +
      pad2(date.getDate())
    );
  }

  function formatYMD_HMS(date) {
    return (
      formatYMD(date) +
      '_' +
      pad2(date.getHours()) +
      pad2(date.getMinutes()) +
      pad2(date.getSeconds())
    );
  }

  function formatHMS(date) {
    return pad2(date.getHours()) + ':' + pad2(date.getMinutes()) + ':' + pad2(date.getSeconds());
  }

  function formatDurationShort(ms) {
    const totalSec = Math.max(0, Math.floor(ms / 1000));
    const m = Math.floor(totalSec / 60);
    const s = totalSec % 60;
    return pad2(m) + ':' + pad2(s);
  }

  function clonePlain(obj) {
    if (obj === null || obj === undefined) return obj;
    if (typeof obj !== 'object') return obj;
    try {
      return JSON.parse(JSON.stringify(obj));
    } catch (e) {
      return {};
    }
  }

  function valuesEqual(a, b) {
    if (a === b) return true;
    if (typeof a === 'number' && typeof b === 'number') {
      if (Number.isNaN(a) && Number.isNaN(b)) return true;
      return Math.abs(a - b) <= 1e-6;
    }
    return JSON.stringify(a) === JSON.stringify(b);
  }

  function detectDeviceType() {
    const ua = (typeof navigator !== 'undefined' && navigator.userAgent) ? navigator.userAgent : '';
    const w = global.innerWidth || 1280;
    const touchPoints = (typeof navigator !== 'undefined' && navigator.maxTouchPoints) ? navigator.maxTouchPoints : 0;

    if (/Mobi|Android.*Mobile|iPhone|iPod/i.test(ua) || w < 640) {
      return 'mobile';
    }
    if (
      /iPad|Tablet|PlayBook/i.test(ua) ||
      (/Android/i.test(ua) && !/Mobile/i.test(ua)) ||
      (/Macintosh/i.test(ua) && touchPoints > 1) ||
      (w >= 640 && w <= 1024 && touchPoints > 0)
    ) {
      return 'tablet';
    }
    return 'desktop';
  }

  function isEmbeddedInPortal() {
    try {
      return global.self !== global.top;
    } catch (e) {
      return true;
    }
  }

  function validateAnonymousCode(raw, label, allowEmpty) {
    const trimmed = String(raw || '').trim();
    if (!trimmed) {
      if (allowEmpty) return { ok: true, value: '' };
      return { ok: false, error: 'Vui lòng nhập ' + label + ' (ví dụ: HS07_V2).' };
    }
    if (trimmed.includes('@')) {
      return {
        ok: false,
        error: label + ' không được là địa chỉ email (tuân thủ ẩn danh BERA 2024).'
      };
    }
    if (/\s/.test(trimmed) || !CODE_REGEX.test(trimmed)) {
      return {
        ok: false,
        error: label + ' chỉ dùng chữ cái không dấu, số, gạch dưới (_) hoặc gạch ngang (-), dài 2–24 ký tự (ví dụ: HS07_V2, Nhom_03). Không nhập họ tên thật.'
      };
    }
    return { ok: true, value: trimmed };
  }

  // ==========================================================================
  // TRẠNG THÁI NỘI BỘ CỦA LOGGER
  // ==========================================================================
  let initialized = false;
  let portalOnlyMode = false;
  let simId = 'unknown';
  let independentVars = null;
  let getParamsFn = function () { return {}; };
  let getKpiFn = function () { return {}; };
  let isSimActiveFn = function () { return false; };
  let quizTotalQuestions = 5;

  let profile = {
    participant_id: '',
    group_id: '',
    lesson_no: 1,
    cycle: 'pilot_1'
  };

  let startedAtEpoch = Date.now();
  let startedAtIso = new Date(startedAtEpoch).toISOString();
  let seqCounter = 0;
  let lastEventTms = 0;
  let hiddenMsAtLastEvent = 0;

  // Theo dõi thời gian ẩn tab (visibilitychange)
  let accumulatedHiddenMs = 0;
  let currentHiddenStartEpoch = null;

  // Bộ đếm FPS siêu nhẹ (không cấp phát bộ nhớ trong rAF)
  let fpsFrames = 0;
  let fpsAccumMs = 0;
  let lastRafTs = 0;

  // Trạng thái VOTAT & Phiên thực nghiệm
  let hasRunSimOnce = false;
  let hasCommittedTrialOnce = false;
  let lastCommittedParams = {};
  let uncommittedParamEdit = false;
  let uncommittedSnapshot = null;
  let lastParamEditActiveMs = 0;
  let wasSimActiveDuringEdit = false;

  // Trạng thái gom thao tác kéo cọ / la bàn (pointerdown -> pointerup)
  const activeGestures = {};

  // Dữ liệu POE & Sự kiện
  let poeQuiz = {
    submitted: false,
    submitted_at_ms: null,
    submitted_before_first_sim_run: false,
    score: 0,
    total_questions: 5,
    reset_count: 0,
    answers: []
  };

  let events = [];

  let counters = {
    param_change_count: 0,
    votat_pairs: 0,
    multi_var_pairs: 0,
    repeat_same_param_runs: 0,
    strategic_pauses_ge_3s: 0,
    mc_batch_runs: 0,
    view_switches: 0,
    advanced_panel_opens: 0
  };

  // Quản lý lưu nháp localStorage có throttle & trạng thái upload
  let saveTimer = null;
  let lastSaveEpoch = 0;
  let isUploading = false;
  let lastUploadSuccessInfo = null;

  // Phần tử UI của Logger
  let pillBtnEl = null;
  let modalBackdropEl = null;
  let statusBannerEl = null;

  // ==========================================================================
  // QUẢN LÝ HỒ SƠ ẨN DANH & ĐỒNG BỘ PORTAL <-> IFRAME
  // ==========================================================================
  function loadStoredProfile() {
    const cfg = getConfig();
    profile = {
      participant_id: '',
      group_id: '',
      lesson_no: cfg.DEFAULT_LESSON_NO,
      cycle: cfg.DEFAULT_CYCLE
    };
    try {
      const raw = localStorage.getItem(PROFILE_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') {
          if (typeof parsed.participant_id === 'string' && CODE_REGEX.test(parsed.participant_id)) {
            profile.participant_id = parsed.participant_id;
          }
          if (typeof parsed.group_id === 'string' && CODE_REGEX.test(parsed.group_id)) {
            profile.group_id = parsed.group_id;
          }
          profile.lesson_no = clampInt(parsed.lesson_no, 1, 6, cfg.DEFAULT_LESSON_NO);
          if (ALLOWED_CYCLES.includes(parsed.cycle)) {
            profile.cycle = parsed.cycle;
          }
        }
      }
    } catch (e) {}
  }

  function persistProfile(broadcast) {
    try {
      localStorage.setItem(
        PROFILE_STORAGE_KEY,
        JSON.stringify({
          participant_id: profile.participant_id,
          group_id: profile.group_id,
          lesson_no: profile.lesson_no,
          cycle: profile.cycle,
          updated_at: Date.now()
        })
      );
    } catch (e) {}

    if (broadcast !== false) {
      broadcastProfileSync();
    }
    refreshLoggerUI();
  }

  function broadcastProfileSync() {
    const msg = {
      type: 'stem-research-profile-sync',
      profile: clonePlain(profile)
    };
    // Nếu đang ở trong iframe Studio -> báo lên cửa sổ cha (index.html)
    if (isEmbeddedInPortal() && global.parent) {
      try {
        global.parent.postMessage(msg, '*');
      } catch (e) {}
    }
    // Nếu đang ở cửa sổ cha (index.html) -> đồng bộ xuống iframe#simulation-frame
    const frame = typeof document !== 'undefined' ? document.getElementById('simulation-frame') : null;
    if (frame && frame.contentWindow) {
      try {
        frame.contentWindow.postMessage(msg, '*');
      } catch (e) {}
    }
  }

  function applyIncomingProfile(incoming) {
    if (!incoming || typeof incoming !== 'object') return;
    const cfg = getConfig();
    const nextPid = (typeof incoming.participant_id === 'string' && CODE_REGEX.test(incoming.participant_id))
      ? incoming.participant_id
      : profile.participant_id;
    const nextGid = (typeof incoming.group_id === 'string' && (incoming.group_id === '' || CODE_REGEX.test(incoming.group_id)))
      ? incoming.group_id
      : profile.group_id;
    const nextLesson = clampInt(incoming.lesson_no, 1, 6, profile.lesson_no || cfg.DEFAULT_LESSON_NO);
    const nextCycle = ALLOWED_CYCLES.includes(incoming.cycle) ? incoming.cycle : (profile.cycle || cfg.DEFAULT_CYCLE);

    const prevPid = profile.participant_id;
    profile = {
      participant_id: nextPid,
      group_id: nextGid,
      lesson_no: nextLesson,
      cycle: nextCycle
    };

    persistProfile(false);
    populateModalInputs();

    // Nếu đổi sang mã học sinh hoàn toàn khác khi đang ở trang mô phỏng (ví dụ HS mới ngồi vào máy)
    if (!portalOnlyMode && prevPid && nextPid && prevPid !== nextPid && events.length > 0) {
      resetSessionInternal();
    } else if (!portalOnlyMode) {
      saveDraft(true);
    }
  }

  function setupMessageBridge() {
    global.addEventListener('message', function (ev) {
      const data = ev && ev.data;
      if (!data || typeof data !== 'object') return;

      if (data.type === 'stem-research-profile-sync' && data.profile) {
        applyIncomingProfile(data.profile);
      } else if (data.type === 'stem-research-profile-request') {
        broadcastProfileSync();
      }
    });

    if (isEmbeddedInPortal() && global.parent) {
      try {
        global.parent.postMessage({ type: 'stem-research-profile-request' }, '*');
      } catch (e) {}
    }
  }

  // ==========================================================================
  // TÍNH TOÁN THỜI GIAN, VOTAT & SCHEMA 1.5
  // ==========================================================================
  function getEffectiveHiddenMs(nowEpoch) {
    let total = accumulatedHiddenMs;
    if (currentHiddenStartEpoch !== null) {
      total += Math.max(0, nowEpoch - currentHiddenStartEpoch);
    }
    return total;
  }

  function getActiveElapsedMs(nowEpoch) {
    const wall = Math.max(0, nowEpoch - startedAtEpoch);
    const hid = Math.min(wall, getEffectiveHiddenMs(nowEpoch));
    return Math.max(0, wall - hid);
  }

  function currentTms() {
    return Math.max(0, Date.now() - startedAtEpoch);
  }

  function buildSessionId() {
    const startedDate = new Date(startedAtEpoch);
    const ymd = formatYMD(startedDate);
    const pid = profile.participant_id || 'ANON';
    const gidClean = (profile.group_id || 'NoGroup').replace(/[^A-Za-z0-9]/g, '') || 'NoGroup';
    return ymd + '_B' + profile.lesson_no + '_' + gidClean + '_' + pid + '_' + simId;
  }

  function buildExportFilename(nowDate) {
    const pid = profile.participant_id || 'ANON';
    return (
      'log_' +
      pid +
      '_' +
      simId +
      '_B' +
      profile.lesson_no +
      '_' +
      formatYMD_HMS(nowDate || new Date()) +
      '.json'
    );
  }

  function safeReadParams() {
    try {
      return clonePlain(getParamsFn() || {});
    } catch (e) {
      return {};
    }
  }

  function safeReadKpi() {
    try {
      return clonePlain(getKpiFn() || {});
    } catch (e) {
      return {};
    }
  }

  function safeIsSimActive() {
    try {
      return Boolean(isSimActiveFn());
    } catch (e) {
      return false;
    }
  }

  function getTrackedVarKeys(paramsObj) {
    if (Array.isArray(independentVars) && independentVars.length > 0) {
      return independentVars;
    }
    return Object.keys(paramsObj || {});
  }

  function countChangedVars(currentParams, baselineParams) {
    if (!currentParams || !baselineParams) return 0;
    const keys = getTrackedVarKeys(currentParams);
    let diff = 0;
    for (let i = 0; i < keys.length; i++) {
      const k = keys[i];
      if (!(k in currentParams) && !(k in baselineParams)) continue;
      if (!valuesEqual(currentParams[k], baselineParams[k])) {
        diff++;
      }
    }
    return diff;
  }

  function commitVotatEpisode(paramsAtCommit, allowZeroRepeat) {
    const diff = countChangedVars(paramsAtCommit, lastCommittedParams);
    if (diff === 0) {
      if (allowZeroRepeat && hasCommittedTrialOnce) {
        counters.repeat_same_param_runs += 1;
      }
    } else if (diff === 1) {
      counters.votat_pairs += 1;
    } else if (diff >= 2) {
      counters.multi_var_pairs += 1;
    }
    hasCommittedTrialOnce = true;
    lastCommittedParams = clonePlain(paramsAtCommit);
    uncommittedParamEdit = false;
    uncommittedSnapshot = null;
  }

  function maybeFlushContinuousObservation(nowEpoch) {
    if (!uncommittedParamEdit || !uncommittedSnapshot) return;
    if (!wasSimActiveDuringEdit && !safeIsSimActive()) return;
    const activeNow = getActiveElapsedMs(nowEpoch);
    if (activeNow - lastParamEditActiveMs >= CONTINUOUS_VOTAT_WINDOW_MS) {
      commitVotatEpisode(uncommittedSnapshot, false);
    }
  }

  // ==========================================================================
  // GHI NHẬN SỰ KIỆN TƯƠNG TÁC & PHIẾU POE
  // ==========================================================================
  function logEvent(type, target, oldVal, newVal, extra) {
    if (!initialized || portalOnlyMode) return null;

    const nowEpoch = Date.now();
    const tMs = Math.max(0, nowEpoch - startedAtEpoch);
    const dtMs = seqCounter === 0 ? tMs : Math.max(0, tMs - lastEventTms);
    const effHidden = getEffectiveHiddenMs(nowEpoch);
    const hiddenDuringDt = Math.max(0, effHidden - hiddenMsAtLastEvent);
    const activeDtMs = Math.max(0, dtMs - hiddenDuringDt);

    // Khoảng dừng phản tư chiến lược >= 3s (loại trừ thời gian ẩn tab & bản thân sự kiện chuyển tab)
    if (
      seqCounter > 0 &&
      type !== 'tab_hidden' &&
      type !== 'tab_visible' &&
      activeDtMs >= STRATEGIC_PAUSE_MS
    ) {
      counters.strategic_pauses_ge_3s += 1;
    }

    lastEventTms = tMs;
    hiddenMsAtLastEvent = effHidden;

    // Nếu trước đó học sinh đã chỉnh tham số và quan sát mô phỏng đang chạy >= 3s -> chốt tập VOTAT trước
    if (type === 'param_change' || type === 'preset_load' || type === 'sim_reset') {
      maybeFlushContinuousObservation(nowEpoch);
    }

    const paramsSnap = safeReadParams();
    const kpiSnap = safeReadKpi();
    const changedVars = countChangedVars(paramsSnap, lastCommittedParams);

    if (type === 'sim_run') {
      hasRunSimOnce = true;
      commitVotatEpisode(paramsSnap, true);
    } else if (type === 'mc_batch_run') {
      hasRunSimOnce = true;
      counters.mc_batch_runs += 1;
      commitVotatEpisode(paramsSnap, true);
    } else if (
      type === 'param_change' ||
      type === 'preset_load' ||
      type === 'map_edit' ||
      type === 'source_add' ||
      type === 'source_remove' ||
      type === 'station_move'
    ) {
      if (type === 'param_change') {
        counters.param_change_count += 1;
        uncommittedParamEdit = true;
        uncommittedSnapshot = clonePlain(paramsSnap);
        lastParamEditActiveMs = getActiveElapsedMs(nowEpoch);
        wasSimActiveDuringEdit = safeIsSimActive();
      } else if (type === 'preset_load') {
        lastCommittedParams = clonePlain(paramsSnap);
        uncommittedParamEdit = false;
        uncommittedSnapshot = null;
      }
      hasRunSimOnce = true;
    } else if (type === 'sim_reset') {
      lastCommittedParams = clonePlain(paramsSnap);
      uncommittedParamEdit = false;
      uncommittedSnapshot = null;
    } else if (type === 'view_switch') {
      counters.view_switches += 1;
      if (newVal === 'micro') {
        hasRunSimOnce = true;
      }
      if (uncommittedParamEdit && safeIsSimActive()) {
        wasSimActiveDuringEdit = true;
      }
    } else if (type === 'advanced_panel_toggle') {
      if (newVal === true) {
        counters.advanced_panel_opens += 1;
      }
    }

    seqCounter += 1;
    const evObj = {
      seq: seqCounter,
      t_ms: Math.round(tMs),
      dt_ms: Math.round(dtMs),
      type: String(type),
      target: String(target || ''),
      old_val: oldVal === undefined ? null : oldVal,
      new_val: newVal === undefined ? null : newVal,
      changed_vars_since_last_run: changedVars,
      extra: extra && typeof extra === 'object' ? clonePlain(extra) : {},
      params: paramsSnap,
      kpi: kpiSnap
    };

    events.push(evObj);
    updatePillBadge();
    scheduleDraftSave(type === 'quiz_submit');
    return evObj;
  }

  function ensureAnswerEntry(qId, displayedOrder) {
    let entry = null;
    for (let i = 0; i < poeQuiz.answers.length; i++) {
      if (poeQuiz.answers[i].q_id === qId) {
        entry = poeQuiz.answers[i];
        break;
      }
    }
    if (!entry) {
      entry = {
        q_id: qId,
        displayed_options_order: Array.isArray(displayedOrder) ? displayedOrder.slice() : [0, 1, 2, 3],
        selected_original_idx: null,
        is_correct: false,
        note: '',
        first_select_ms: null,
        changed_count: 0
      };
      poeQuiz.answers.push(entry);
      poeQuiz.answers.sort(function (a, b) { return a.q_id - b.q_id; });
    } else if (Array.isArray(displayedOrder) && entry.selected_original_idx === null && !poeQuiz.submitted) {
      entry.displayed_options_order = displayedOrder.slice();
    }
    return entry;
  }

  function syncQuizStructure(questionsList) {
    if (!Array.isArray(questionsList)) return;
    poeQuiz.total_questions = questionsList.length || quizTotalQuestions;
    for (let i = 0; i < questionsList.length; i++) {
      const q = questionsList[i];
      if (!q || q.id === undefined) continue;
      const order = Array.isArray(q._optionOrder) ? q._optionOrder : [0, 1, 2, 3];
      ensureAnswerEntry(q.id, order);
    }
    scheduleDraftSave(false);
  }

  function recordQuizSelect(info) {
    if (!initialized || portalOnlyMode || !info) return;
    const qId = info.qId;
    const displayedIdx = info.displayedIdx;
    const order = Array.isArray(info.displayedOptionsOrder) ? info.displayedOptionsOrder : null;
    const entry = ensureAnswerEntry(qId, order);
    if (order) {
      entry.displayed_options_order = order.slice();
    }

    const origIdx = (info.originalIdx !== undefined && info.originalIdx !== null)
      ? info.originalIdx
      : (Array.isArray(entry.displayed_options_order) && displayedIdx >= 0 && displayedIdx < entry.displayed_options_order.length
        ? entry.displayed_options_order[displayedIdx]
        : displayedIdx);

    const prevOrig = entry.selected_original_idx;
    if (prevOrig === origIdx) return; // Bấm lại đúng phương án đang chọn -> không tạo nhiễu

    const nowTms = Math.round(currentTms());
    if (entry.first_select_ms === null) {
      entry.first_select_ms = nowTms;
      entry.changed_count = 0;
    } else {
      entry.changed_count += 1;
    }

    entry.selected_original_idx = origIdx;
    entry.is_correct = Boolean(info.isCorrect);

    logEvent('quiz_select', 'q_' + qId, prevOrig, origIdx, {
      q_id: qId,
      displayed_idx: displayedIdx,
      displayed_letter: ['A', 'B', 'C', 'D'][displayedIdx] || String(displayedIdx),
      is_correct: entry.is_correct,
      changed_count: entry.changed_count
    });
  }

  function recordQuizNote(qId, noteText) {
    if (!initialized || portalOnlyMode) return;
    const entry = ensureAnswerEntry(qId, null);
    entry.note = String(noteText || '').slice(0, 600);
    scheduleDraftSave(false);
  }

  function recordQuizSubmit(info) {
    if (!initialized || portalOnlyMode) return;
    const score = Number(info && info.score) || 0;
    const total = Number(info && info.totalQuestions) || poeQuiz.total_questions || 5;
    const prevSubmitted = poeQuiz.submitted;

    poeQuiz.submitted = true;
    poeQuiz.submitted_at_ms = Math.round(currentTms());
    if (!prevSubmitted) {
      poeQuiz.submitted_before_first_sim_run = !hasRunSimOnce;
    }
    poeQuiz.score = score;
    poeQuiz.total_questions = total;

    logEvent('quiz_submit', 'poe_quiz', prevSubmitted ? score : null, score, {
      score: score,
      total_questions: total,
      submitted_before_first_sim_run: poeQuiz.submitted_before_first_sim_run
    });
    saveDraft(true);
    refreshLoggerUI();
  }

  function recordQuizReset(newQuestionsList) {
    if (!initialized || portalOnlyMode) return;
    const prevScore = poeQuiz.submitted ? poeQuiz.score : null;
    poeQuiz.reset_count += 1;
    poeQuiz.submitted = false;
    poeQuiz.submitted_at_ms = null;
    poeQuiz.score = 0;
    poeQuiz.answers = [];

    if (Array.isArray(newQuestionsList)) {
      syncQuizStructure(newQuestionsList);
    }

    logEvent('quiz_reset', 'poe_quiz', prevScore, null, {
      reset_count: poeQuiz.reset_count
    });
    refreshLoggerUI();
  }

  // ==========================================================================
  // DATA HYGIENE HELPERS: SLIDERS, BRUSH GESTURES, DETAILS & VISIBILITY
  // ==========================================================================
  function bindRangeSlider(elOrId, opts) {
    const el = typeof elOrId === 'string' ? document.getElementById(elOrId) : elOrId;
    if (!el || el._stemLoggerBound) return;
    el._stemLoggerBound = true;

    const options = opts || {};
    const targetName = options.target || el.id || 'slider_param';
    const parseFn = typeof options.parse === 'function'
      ? options.parse
      : function (v) { return parseFloat(v); };
    const readVal = function () {
      return typeof options.getValue === 'function' ? options.getValue(el) : parseFn(el.value);
    };

    let gestureStartVal = null;
    let kbDebounceTimer = null;

    function flushKeyboardChange() {
      if (!kbDebounceTimer) return;
      clearTimeout(kbDebounceTimer);
      kbDebounceTimer = null;
      const newVal = readVal();
      const oldVal = gestureStartVal;
      gestureStartVal = null;
      if (oldVal !== null && !valuesEqual(oldVal, newVal)) {
        logEvent('param_change', targetName, oldVal, newVal, { input_method: 'keyboard' });
      }
    }

    function captureStart() {
      if (kbDebounceTimer) {
        flushKeyboardChange();
      }
      if (gestureStartVal === null) {
        gestureStartVal = readVal();
      }
    }

    el.addEventListener('pointerdown', captureStart);
    el.addEventListener('mousedown', captureStart);
    el.addEventListener('touchstart', captureStart, { passive: true });
    el.addEventListener('focus', function () {
      if (gestureStartVal === null) {
        gestureStartVal = readVal();
      }
    });

    // Chỉ ghi 1 sự kiện param_change khi nhả chuột (change), KHÔNG ghi trên input
    el.addEventListener('change', function () {
      if (kbDebounceTimer) return; // Đang gõ phím mũi tên -> đợi hết debounce 400ms
      const newVal = readVal();
      const oldVal = gestureStartVal !== null ? gestureStartVal : newVal;
      gestureStartVal = null;
      if (!valuesEqual(oldVal, newVal)) {
        logEvent('param_change', targetName, oldVal, newVal, { input_method: 'pointer' });
      }
    });

    // Nếu chỉnh thanh trượt bằng phím mũi tên -> gom bằng debounce 400 ms
    el.addEventListener('keydown', function (e) {
      const navKeys = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End', 'PageUp', 'PageDown'];
      if (!navKeys.includes(e.key)) return;
      if (gestureStartVal === null) {
        gestureStartVal = readVal();
      }
      if (kbDebounceTimer) clearTimeout(kbDebounceTimer);
      kbDebounceTimer = setTimeout(function () {
        kbDebounceTimer = null;
        const newVal = readVal();
        const oldVal = gestureStartVal;
        gestureStartVal = null;
        if (oldVal !== null && !valuesEqual(oldVal, newVal)) {
          logEvent('param_change', targetName, oldVal, newVal, { input_method: 'keyboard' });
        }
      }, SLIDER_KEY_DEBOUNCE_MS);
    });

    el.addEventListener('blur', function () {
      if (kbDebounceTimer) {
        flushKeyboardChange();
      } else {
        gestureStartVal = null;
      }
    });

    const clearStaleStart = function () {
      setTimeout(function () {
        if (!kbDebounceTimer) {
          gestureStartVal = null;
        }
      }, 0);
    };
    el.addEventListener('pointerup', clearStaleStart);
    el.addEventListener('mouseup', clearStaleStart);
    el.addEventListener('touchend', clearStaleStart, { passive: true });
  }

  function beginGesture(gestureKey, initialVal, extra) {
    activeGestures[gestureKey] = {
      oldVal: initialVal === undefined ? null : clonePlain(initialVal),
      startedTms: currentTms(),
      extra: extra ? clonePlain(extra) : {}
    };
  }

  function endGesture(gestureKey, commitInfo) {
    const g = activeGestures[gestureKey];
    delete activeGestures[gestureKey];
    if (!g || !commitInfo) return null;
    if (commitInfo.cancel) return null;

    const newVal = commitInfo.newVal === undefined ? null : commitInfo.newVal;
    if (commitInfo.skipIfUnchanged !== false && valuesEqual(g.oldVal, newVal)) {
      return null;
    }

    const mergedExtra = Object.assign(
      {},
      g.extra,
      commitInfo.extra || {},
      { gesture_duration_ms: Math.max(0, Math.round(currentTms() - g.startedTms)) }
    );
    return logEvent(
      commitInfo.type || 'map_edit',
      commitInfo.target || gestureKey,
      g.oldVal,
      newVal,
      mergedExtra
    );
  }

  function bindAdvancedDetails(root) {
    const scope = root || document;
    const list = scope.querySelectorAll('details.ds-advanced');
    list.forEach(function (det, idx) {
      if (det._stemLoggerBound) return;
      det._stemLoggerBound = true;
      const summaryEl = det.querySelector('summary');
      const label = (det.id || (summaryEl && summaryEl.textContent.trim()) || ('advanced_panel_' + (idx + 1)))
        .slice(0, 60);
      det.addEventListener('toggle', function () {
        const isOpen = Boolean(det.open);
        logEvent('advanced_panel_toggle', label, !isOpen, isOpen);
      });
    });
  }

  function setupVisibilityAndLifecycle() {
    document.addEventListener('visibilitychange', function () {
      if (portalOnlyMode) return;
      const now = Date.now();
      if (document.hidden) {
        if (currentHiddenStartEpoch === null) {
          currentHiddenStartEpoch = now;
        }
        logEvent('tab_hidden', 'document_visibility', 'visible', 'hidden');
        saveDraft(true);
      } else {
        let hiddenDelta = 0;
        if (currentHiddenStartEpoch !== null) {
          hiddenDelta = Math.max(0, now - currentHiddenStartEpoch);
          accumulatedHiddenMs += hiddenDelta;
          currentHiddenStartEpoch = null;
        }
        logEvent('tab_visible', 'document_visibility', 'hidden', 'visible', {
          hidden_duration_ms: Math.round(hiddenDelta)
        });
      }
    });

    global.addEventListener('pagehide', function () {
      if (!portalOnlyMode) {
        saveDraft(true);
      }
    });
  }

  // Gọi hàm này mỗi khung hình trong vòng lặp 3D/2D: chỉ cộng 2 số nguyên, 0 cấp phát mảng
  function tickFrame(dtSeconds) {
    const now = performance.now();
    let dtMs = 0;
    if (typeof dtSeconds === 'number' && dtSeconds > 0 && dtSeconds < 0.5) {
      dtMs = dtSeconds * 1000;
    } else if (lastRafTs > 0) {
      const diff = now - lastRafTs;
      if (diff > 0 && diff < 250) dtMs = diff;
    }
    lastRafTs = now;
    if (dtMs > 0 && !document.hidden) {
      fpsFrames += 1;
      fpsAccumMs += dtMs;
    }
  }

  // ==========================================================================
  // LƯU NHÁP LOCALSTORAGE (CHỐNG MẤT DỮ LIỆU KHI F5, THROTTLE 2 GIÂY)
  // ==========================================================================
  function getDraftStorageKey() {
    return DRAFT_PREFIX + simId;
  }

  function scheduleDraftSave(immediate) {
    if (portalOnlyMode || !initialized) return;
    if (immediate) {
      if (saveTimer) {
        clearTimeout(saveTimer);
        saveTimer = null;
      }
      saveDraft(true);
      return;
    }

    const elapsed = Date.now() - lastSaveEpoch;
    if (elapsed >= AUTOSAVE_THROTTLE_MS) {
      saveDraft(false);
    } else if (!saveTimer) {
      saveTimer = setTimeout(function () {
        saveTimer = null;
        saveDraft(false);
      }, AUTOSAVE_THROTTLE_MS - elapsed);
    }
  }

  function saveDraft(force) {
    if (portalOnlyMode || !initialized) return;
    const now = Date.now();
    if (!force && now - lastSaveEpoch < AUTOSAVE_THROTTLE_MS) return;
    lastSaveEpoch = now;

    try {
      const payload = buildLogPayload();
      const draftEnvelope = {
        _saved_at_epoch: now,
        _started_at_epoch: startedAtEpoch,
        _accumulated_hidden_ms: Math.round(getEffectiveHiddenMs(now)),
        _seq_counter: seqCounter,
        _last_event_tms: lastEventTms,
        _hidden_ms_at_last_event: hiddenMsAtLastEvent,
        _has_run_sim_once: hasRunSimOnce,
        _has_committed_trial_once: hasCommittedTrialOnce,
        _last_committed_params: lastCommittedParams,
        _counters: counters,
        _fps_frames: fpsFrames,
        _fps_accum_ms: fpsAccumMs,
        log: payload
      };
      localStorage.setItem(getDraftStorageKey(), JSON.stringify(draftEnvelope));
    } catch (e) {}
  }

  function tryRestoreDraft() {
    if (portalOnlyMode) return false;
    try {
      const raw = localStorage.getItem(getDraftStorageKey());
      if (!raw) return false;
      const draft = JSON.parse(raw);
      if (!draft || !draft.log || draft.log.schema_version !== getConfig().SCHEMA_VERSION) {
        return false;
      }
      const savedMeta = draft.log.meta || {};
      if (savedMeta.sim_id !== simId) return false;

      // Nếu đã nhập mã học sinh khác với bản nháp cũ -> không trộn dữ liệu của 2 học sinh
      const draftPid = savedMeta.participant_id || 'ANON';
      const activePid = profile.participant_id || 'ANON';
      if (draftPid !== 'ANON' && activePid !== 'ANON' && draftPid !== activePid) {
        return false;
      }

      // Nếu hồ sơ chưa có mã nhưng bản nháp đã có mã hợp lệ -> khôi phục luôn hồ sơ
      if (activePid === 'ANON' && draftPid !== 'ANON' && CODE_REGEX.test(draftPid)) {
        profile.participant_id = draftPid;
        if (savedMeta.group_id && CODE_REGEX.test(savedMeta.group_id)) {
          profile.group_id = savedMeta.group_id;
        }
        profile.lesson_no = clampInt(savedMeta.lesson_no, 1, 6, profile.lesson_no);
        if (ALLOWED_CYCLES.includes(savedMeta.cycle)) {
          profile.cycle = savedMeta.cycle;
        }
        persistProfile(true);
      }

      const now = Date.now();
      startedAtEpoch = Number(draft._started_at_epoch) || Date.parse(savedMeta.started_at) || now;
      startedAtIso = new Date(startedAtEpoch).toISOString();

      // Cộng khoảng thời gian trang đóng/reload vào hidden_ms để không tính nhầm thành active_ms
      const reloadGapMs = draft._saved_at_epoch ? Math.max(0, now - Number(draft._saved_at_epoch)) : 0;
      accumulatedHiddenMs = (Number(draft._accumulated_hidden_ms) || 0) + reloadGapMs;
      currentHiddenStartEpoch = document.hidden ? now : null;

      seqCounter = Number(draft._seq_counter) || (Array.isArray(draft.log.events) ? draft.log.events.length : 0);
      lastEventTms = Number(draft._last_event_tms) || 0;
      hiddenMsAtLastEvent = (Number(draft._hidden_ms_at_last_event) || 0) + reloadGapMs;
      hasRunSimOnce = Boolean(draft._has_run_sim_once);
      hasCommittedTrialOnce = Boolean(draft._has_committed_trial_once);
      lastCommittedParams = clonePlain(draft._last_committed_params || safeReadParams());

      if (draft._counters && typeof draft._counters === 'object') {
        Object.keys(counters).forEach(function (k) {
          counters[k] = Number(draft._counters[k]) || 0;
        });
      }

      fpsFrames = Number(draft._fps_frames) || 0;
      fpsAccumMs = Number(draft._fps_accum_ms) || 0;

      if (draft.log.poe_quiz && typeof draft.log.poe_quiz === 'object') {
        poeQuiz = clonePlain(draft.log.poe_quiz);
      }
      if (Array.isArray(draft.log.events)) {
        events = draft.log.events;
      }
      return true;
    } catch (e) {
      return false;
    }
  }

  function resetSessionInternal() {
    const now = Date.now();
    startedAtEpoch = now;
    startedAtIso = new Date(now).toISOString();
    seqCounter = 0;
    lastEventTms = 0;
    hiddenMsAtLastEvent = 0;
    accumulatedHiddenMs = 0;
    currentHiddenStartEpoch = document.hidden ? now : null;
    fpsFrames = 0;
    fpsAccumMs = 0;
    lastRafTs = 0;

    hasRunSimOnce = false;
    hasCommittedTrialOnce = false;
    lastCommittedParams = safeReadParams();
    uncommittedParamEdit = false;
    uncommittedSnapshot = null;
    lastParamEditActiveMs = 0;
    wasSimActiveDuringEdit = false;

    const preservedOrders = poeQuiz.answers.map(function (a) {
      return { q_id: a.q_id, order: a.displayed_options_order };
    });

    poeQuiz = {
      submitted: false,
      submitted_at_ms: null,
      submitted_before_first_sim_run: false,
      score: 0,
      total_questions: quizTotalQuestions,
      reset_count: 0,
      answers: preservedOrders.map(function (item) {
        return {
          q_id: item.q_id,
          displayed_options_order: Array.isArray(item.order) ? item.order.slice() : [0, 1, 2, 3],
          selected_original_idx: null,
          is_correct: false,
          note: '',
          first_select_ms: null,
          changed_count: 0
        };
      })
    };

    events = [];
    Object.keys(counters).forEach(function (k) {
      counters[k] = 0;
    });
    lastUploadSuccessInfo = null;

    try {
      localStorage.removeItem(getDraftStorageKey());
    } catch (e) {}
    saveDraft(true);
    refreshLoggerUI();
  }

  function startNewSession(skipConfirm) {
    if (!skipConfirm) {
      const ok = global.confirm(
        'Bắt đầu phiên ghi nhật ký mới cho bài mô phỏng này?\nDữ liệu thao tác nháp hiện tại sẽ được đặt lại về 0.'
      );
      if (!ok) return false;
    }
    resetSessionInternal();
    setModalStatus('neutral', 'Đã khởi tạo phiên ghi nhật ký mới.');
    return true;
  }

  // ==========================================================================
  // ĐÓNG GÓI JSON CHUẨN SCHEMA 1.5, NỘP GOOGLE DRIVE & TẢI .JSON DỰ PHÒNG
  // ==========================================================================
  function computeSummaryMetrics(nowEpoch) {
    const totalDuration = Math.max(0, Math.round(nowEpoch - startedAtEpoch));
    const totalHidden = Math.min(totalDuration, Math.round(getEffectiveHiddenMs(nowEpoch)));
    const totalActive = Math.max(0, totalDuration - totalHidden);

    // Tính gộp tập quan sát liên tục cuối cùng (nếu học sinh đã quan sát >= 3s mà chưa thao tác tiếp)
    let votatPairs = counters.votat_pairs;
    let multiVarPairs = counters.multi_var_pairs;
    if (
      uncommittedParamEdit &&
      uncommittedSnapshot &&
      (wasSimActiveDuringEdit || safeIsSimActive()) &&
      (getActiveElapsedMs(nowEpoch) - lastParamEditActiveMs >= CONTINUOUS_VOTAT_WINDOW_MS)
    ) {
      const pendingDiff = countChangedVars(uncommittedSnapshot, lastCommittedParams);
      if (pendingDiff === 1) votatPairs += 1;
      else if (pendingDiff >= 2) multiVarPairs += 1;
    }

    const totalControlledPairs = votatPairs + multiVarPairs;
    const votatRatio = totalControlledPairs > 0
      ? Number((votatPairs / totalControlledPairs).toFixed(4))
      : 0.0;

    const avgFps = fpsAccumMs >= 250
      ? Math.min(120, Math.round((fpsFrames * 1000) / fpsAccumMs))
      : 0;

    return {
      total_duration_ms: totalDuration,
      total_active_ms: totalActive,
      total_hidden_ms: totalHidden,
      event_count: events.length,
      param_change_count: counters.param_change_count,
      votat_pairs: votatPairs,
      multi_var_pairs: multiVarPairs,
      repeat_same_param_runs: counters.repeat_same_param_runs,
      votat_ratio: votatRatio,
      strategic_pauses_ge_3s: counters.strategic_pauses_ge_3s,
      mc_batch_runs: counters.mc_batch_runs,
      view_switches: counters.view_switches,
      advanced_panel_opens: counters.advanced_panel_opens,
      avg_fps: avgFps
    };
  }

  function buildLogPayload() {
    const cfg = getConfig();
    const nowEpoch = Date.now();
    const endedIso = new Date(nowEpoch).toISOString();
    const w = global.innerWidth || 1280;
    const h = global.innerHeight || 800;

    return {
      schema_version: cfg.SCHEMA_VERSION,
      meta: {
        session_id: buildSessionId(),
        participant_id: profile.participant_id || 'ANON',
        group_id: profile.group_id || 'NoGroup',
        cycle: profile.cycle || cfg.DEFAULT_CYCLE,
        lesson_no: clampInt(profile.lesson_no, 1, 6, cfg.DEFAULT_LESSON_NO),
        sim_id: simId,
        app_version: cfg.APP_VERSION,
        started_at: startedAtIso,
        ended_at: endedIso,
        device: {
          type: detectDeviceType(),
          viewport: w + 'x' + h,
          embedded_in_portal: isEmbeddedInPortal()
        }
      },
      poe_quiz: clonePlain(poeQuiz),
      events: clonePlain(events),
      summary_metrics: computeSummaryMetrics(nowEpoch)
    };
  }

  function downloadJson(customPayload, customFilename) {
    const now = new Date();
    const payload = customPayload || buildLogPayload();
    const filename = customFilename || buildExportFilename(now);
    const jsonStr = JSON.stringify(payload, null, 2);

    const blob = new Blob([jsonStr], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    setTimeout(function () {
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }, 200);

    return { filename: filename, payload: payload };
  }

  async function postOnceToDrive(webhookUrl, token, filename, payload, timeoutMs) {
    const controller = new AbortController();
    const timer = setTimeout(function () {
      controller.abort();
    }, timeoutMs);

    try {
      // BẮT BUỘC dùng Content-Type: text/plain;charset=utf-8 để tránh CORS preflight OPTIONS trên Google Apps Script
      const res = await fetch(webhookUrl, {
        method: 'POST',
        redirect: 'follow',
        headers: {
          'Content-Type': 'text/plain;charset=utf-8'
        },
        body: JSON.stringify({
          token: token,
          filename: filename,
          payload: payload
        }),
        signal: controller.signal
      });

      const rawText = await res.text();
      let parsed = null;
      try {
        parsed = JSON.parse(rawText);
      } catch (e) {}

      if (!res.ok) {
        throw new Error('HTTP ' + res.status);
      }
      if (!parsed || parsed.ok !== true) {
        throw new Error((parsed && parsed.error) ? String(parsed.error) : 'Phản hồi từ Google Apps Script không hợp lệ.');
      }
      return parsed;
    } finally {
      clearTimeout(timer);
    }
  }

  async function uploadToDrive() {
    if (isUploading || portalOnlyMode) return;

    // Đọc và lưu nhanh thông tin mã HS nếu người dùng vừa gõ trong modal mà chưa bấm Lưu
    if (modalBackdropEl && !modalBackdropEl.classList.contains('hidden')) {
      const pidInput = document.getElementById('stem-log-pid');
      if (pidInput && pidInput.value.trim() && pidInput.value.trim() !== profile.participant_id) {
        const saved = saveProfileFromModalForm(true);
        if (!saved) return;
      }
    }

    if (!profile.participant_id) {
      openModal();
      setModalStatus('warning', 'Vui lòng nhập Mã học sinh ẩn danh (ví dụ: HS07_V2) trước khi nộp lên Google Drive.');
      const pidInput = document.getElementById('stem-log-pid');
      if (pidInput) pidInput.focus();
      return;
    }

    const cfg = getConfig();
    const now = new Date();
    const payload = buildLogPayload();
    const filename = buildExportFilename(now);
    saveDraft(true);

    if (!cfg.DRIVE_WEBHOOK_URL) {
      downloadJson(payload, filename);
      setModalStatus(
        'warning',
        'Chưa cấu hình DRIVE_WEBHOOK_URL trong logger-config.js. Đã tự động tải tệp dự phòng: ' + filename
      );
      return;
    }

    isUploading = true;
    refreshLoggerUI();
    setModalStatus('neutral', 'Đang gửi nhật ký lên Google Drive...');

    let lastErr = null;
    for (let attempt = 1; attempt <= 2; attempt++) {
      try {
        if (attempt === 2) {
          setModalStatus('neutral', 'Mạng chập chờn — đang tự động thử gửi lại (lần 2/2)...');
          await new Promise(function (r) { setTimeout(r, 900); });
        }
        const result = await postOnceToDrive(
          cfg.DRIVE_WEBHOOK_URL,
          cfg.UPLOAD_TOKEN,
          filename,
          payload,
          cfg.UPLOAD_TIMEOUT_MS
        );
        const timeLabel = formatHMS(new Date());
        lastUploadSuccessInfo = {
          time: timeLabel,
          fileName: result.fileName || filename,
          folderPath: result.folderPath || ''
        };
        isUploading = false;
        refreshLoggerUI();
        const folderNote = lastUploadSuccessInfo.folderPath ? (' • Thư mục: ' + lastUploadSuccessInfo.folderPath) : '';
        setModalStatus(
          'success',
          'Đã nộp lên Drive lúc ' + timeLabel + ' (' + lastUploadSuccessInfo.fileName + folderNote + ')'
        );
        return;
      } catch (err) {
        lastErr = err;
      }
    }

    isUploading = false;
    refreshLoggerUI();

    const isTimeout = lastErr && (lastErr.name === 'AbortError' || String(lastErr).includes('AbortError'));
    const reason = isTimeout
      ? 'Quá thời gian chờ 12 giây'
      : (lastErr && lastErr.message ? lastErr.message : 'Không kết nối được Google Drive');

    // Tự động kích hoạt tải tệp .json cục bộ dự phòng để không bao giờ mất dữ liệu thực nghiệm
    downloadJson(payload, filename);
    setModalStatus(
      'danger',
      'Gửi lên Google Drive chưa thành công (' + reason + '). Hệ thống đã tự động tải tệp dự phòng ' + filename + ' về máy!'
    );
  }

  // ==========================================================================
  // GIAO DIỆN NGƯỜI DÙNG (PILL TRÊN TOPBAR + MODAL PHIẾU NHẬT KÝ NGHIÊN CỨU)
  // ==========================================================================
  function mountLoggerUI(customContainerSelector) {
    if (typeof document === 'undefined' || !document.body) return;
    if (document.getElementById('stem-logger-pill')) return;

    // 1. Tạo nút Pill gọn gàng trên thanh công cụ
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.id = 'stem-logger-pill';
    btn.className = 'ds-logger-pill';
    btn.title = 'Mở nhật ký nghiên cứu STEM ẩn danh & nộp dữ liệu';
    btn.addEventListener('click', function () {
      openModal();
    });

    const targetBar =
      (customContainerSelector && document.querySelector(customContainerSelector)) ||
      document.querySelector('.ds-topbar-actions') ||
      document.querySelector('.portal-actions') ||
      document.querySelector('.telemetry-bar');

    if (targetBar) {
      const themeBtn = targetBar.querySelector('[data-theme-toggle]');
      if (themeBtn) {
        targetBar.insertBefore(btn, themeBtn);
      } else {
        targetBar.appendChild(btn);
      }
    } else {
      btn.classList.add('ds-logger-pill-floating');
      document.body.appendChild(btn);
    }
    pillBtnEl = btn;

    // 2. Tạo Modal Quản lý phiên ẩn danh & Nộp Google Drive
    const backdrop = document.createElement('div');
    backdrop.id = 'stem-logger-modal';
    backdrop.className = 'ds-logger-backdrop hidden';
    backdrop.addEventListener('click', function (e) {
      if (e.target === backdrop) closeModal();
    });

    const simSectionHtml = portalOnlyMode
      ? `
        <div class="ds-logger-notice">
          Mã ẩn danh nhập tại đây sẽ tự động đồng bộ sang tất cả bài mô phỏng trong suốt buổi học — bạn chỉ cần nhập <b>1 lần duy nhất</b>.
        </div>
      `
      : `
        <div class="ds-logger-stats" id="stem-log-stats-grid">
          <div class="ds-logger-stat">
            <span class="ds-logger-stat-lbl">Sự kiện đã ghi</span>
            <strong class="ds-logger-stat-val tabular-nums" id="stem-stat-events">0</strong>
          </div>
          <div class="ds-logger-stat">
            <span class="ds-logger-stat-lbl">Thời gian thao tác</span>
            <strong class="ds-logger-stat-val tabular-nums" id="stem-stat-active">00:00</strong>
          </div>
          <div class="ds-logger-stat">
            <span class="ds-logger-stat-lbl">Tỷ lệ chuẩn VOTAT</span>
            <strong class="ds-logger-stat-val tabular-nums" id="stem-stat-votat">—</strong>
          </div>
          <div class="ds-logger-stat">
            <span class="ds-logger-stat-lbl">Phiếu dự đoán POE</span>
            <strong class="ds-logger-stat-val tabular-nums" id="stem-stat-poe">Chưa nộp</strong>
          </div>
        </div>

        <div id="stem-log-status-banner" class="ds-logger-status hidden"></div>

        <div class="ds-logger-export-row">
          <button type="button" id="stem-btn-upload-drive" class="ds-btn ds-btn-primary">
            Nộp nhật ký lên Google Drive
          </button>
          <button type="button" id="stem-btn-download-json" class="ds-btn">
            Tải tệp .json dự phòng
          </button>
          <button type="button" id="stem-btn-reset-session" class="ds-btn ds-btn-subtle">
            Bắt đầu phiên mới
          </button>
        </div>

        <details class="ds-logger-preview-details" id="stem-log-json-details">
          <summary>Xem trước cấu trúc JSON (Schema v1.5)</summary>
          <pre id="stem-log-json-preview" class="ds-logger-pre"></pre>
        </details>
      `;

    backdrop.innerHTML = `
      <div class="ds-logger-dialog" role="dialog" aria-modal="true" aria-labelledby="stem-logger-title">
        <div class="ds-logger-head">
          <div>
            <span class="ds-logger-eyebrow">Nghiên cứu Giáo dục STEM • Ẩn danh (BERA 2024)</span>
            <h3 id="stem-logger-title">${portalOnlyMode ? 'Thiết lập Mã Học Sinh Ẩn Danh' : 'Nhật ký Thao tác & Nộp Dữ liệu Thực nghiệm'}</h3>
          </div>
          <button type="button" class="ds-logger-close" id="stem-btn-close-modal" aria-label="Đóng">✕</button>
        </div>

        <p class="ds-logger-ethics">
          Hệ thống <b>không thu thập họ tên thật, email hay thông tin cá nhân</b>. Chỉ sử dụng mã ẩn danh do giáo viên cấp (ví dụ: <code>HS07_V2</code>, <code>Nhom_03</code>).
        </p>

        <div class="ds-logger-form-grid">
          <div class="ds-logger-field">
            <label for="stem-log-pid">Mã học sinh ẩn danh *</label>
            <input type="text" id="stem-log-pid" maxlength="24" autocomplete="off" spellcheck="false" placeholder="VD: HS07_V2" />
          </div>
          <div class="ds-logger-field">
            <label for="stem-log-gid">Mã nhóm</label>
            <input type="text" id="stem-log-gid" maxlength="24" autocomplete="off" spellcheck="false" placeholder="VD: Nhom_03" />
          </div>
          <div class="ds-logger-field">
            <label for="stem-log-lesson">Buổi học (1–6)</label>
            <select id="stem-log-lesson">
              <option value="1">Buổi 1</option>
              <option value="2">Buổi 2</option>
              <option value="3">Buổi 3</option>
              <option value="4">Buổi 4</option>
              <option value="5">Buổi 5</option>
              <option value="6">Buổi 6</option>
            </select>
          </div>
          <div class="ds-logger-field">
            <label for="stem-log-cycle">Đợt thử nghiệm</label>
            <select id="stem-log-cycle">
              <option value="pilot_1">pilot_1 (Thử nghiệm đợt 1)</option>
              <option value="main_2">main_2 (Thực nghiệm đợt 2)</option>
              <option value="practice">practice (Tự luyện tập)</option>
            </select>
          </div>
        </div>

        <div class="ds-logger-profile-actions">
          <span class="ds-logger-session-code" id="stem-log-session-label"></span>
          <button type="button" id="stem-btn-save-profile" class="ds-btn ${portalOnlyMode ? 'ds-btn-primary' : 'ds-btn-subtle'}">
            Lưu thông tin mã phiên
          </button>
        </div>

        ${simSectionHtml}
      </div>
    `;

    document.body.appendChild(backdrop);
    modalBackdropEl = backdrop;
    statusBannerEl = document.getElementById('stem-log-status-banner');

    document.getElementById('stem-btn-close-modal').addEventListener('click', closeModal);
    document.getElementById('stem-btn-save-profile').addEventListener('click', function () {
      saveProfileFromModalForm(false);
    });

    if (!portalOnlyMode) {
      document.getElementById('stem-btn-upload-drive').addEventListener('click', function () {
        uploadToDrive();
      });
      document.getElementById('stem-btn-download-json').addEventListener('click', function () {
        if (modalBackdropEl) {
          const pidEl = document.getElementById('stem-log-pid');
          if (pidEl && pidEl.value.trim() && pidEl.value.trim() !== profile.participant_id) {
            saveProfileFromModalForm(true);
          }
        }
        const res = downloadJson();
        setModalStatus('success', 'Đã tải tệp JSON về máy: ' + res.filename);
      });
      document.getElementById('stem-btn-reset-session').addEventListener('click', function () {
        startNewSession(false);
      });
      const jsonDetails = document.getElementById('stem-log-json-details');
      if (jsonDetails) {
        jsonDetails.addEventListener('toggle', function () {
          if (jsonDetails.open) {
            updateJsonPreview();
          }
        });
      }
    }

    populateModalInputs();
    refreshLoggerUI();
  }

  function populateModalInputs() {
    if (!modalBackdropEl) return;
    const pidEl = document.getElementById('stem-log-pid');
    const gidEl = document.getElementById('stem-log-gid');
    const lesEl = document.getElementById('stem-log-lesson');
    const cycEl = document.getElementById('stem-log-cycle');

    if (pidEl) pidEl.value = profile.participant_id || '';
    if (gidEl) gidEl.value = profile.group_id || '';
    if (lesEl) lesEl.value = String(profile.lesson_no || 1);
    if (cycEl) cycEl.value = profile.cycle || 'pilot_1';
  }

  function saveProfileFromModalForm(silentSuccess) {
    const pidEl = document.getElementById('stem-log-pid');
    const gidEl = document.getElementById('stem-log-gid');
    const lesEl = document.getElementById('stem-log-lesson');
    const cycEl = document.getElementById('stem-log-cycle');

    const vPid = validateAnonymousCode(pidEl ? pidEl.value : '', 'Mã học sinh', false);
    if (!vPid.ok) {
      if (portalOnlyMode) {
        global.alert(vPid.error);
      } else {
        setModalStatus('danger', vPid.error);
      }
      if (pidEl) pidEl.focus();
      return false;
    }

    const vGid = validateAnonymousCode(gidEl ? gidEl.value : '', 'Mã nhóm', true);
    if (!vGid.ok) {
      if (portalOnlyMode) {
        global.alert(vGid.error);
      } else {
        setModalStatus('danger', vGid.error);
      }
      if (gidEl) gidEl.focus();
      return false;
    }

    const prevPid = profile.participant_id;
    profile = {
      participant_id: vPid.value,
      group_id: vGid.value,
      lesson_no: clampInt(lesEl ? lesEl.value : 1, 1, 6, 1),
      cycle: ALLOWED_CYCLES.includes(cycEl ? cycEl.value : '') ? cycEl.value : 'pilot_1'
    };

    persistProfile(true);

    if (!portalOnlyMode) {
      if (prevPid && prevPid !== profile.participant_id && events.length > 0) {
        const switchNew = global.confirm(
          'Bạn vừa đổi mã học sinh từ "' + prevPid + '" sang "' + profile.participant_id + '".\nBắt đầu phiên ghi nhật ký mới cho mã ' + profile.participant_id + '?'
        );
        if (switchNew) {
          resetSessionInternal();
        }
      }
      saveDraft(true);
      if (!silentSuccess) {
        setModalStatus('success', 'Đã lưu và đồng bộ mã phiên: ' + profile.participant_id + ' (Buổi ' + profile.lesson_no + ').');
      }
    } else {
      closeModal();
    }
    return true;
  }

  function setModalStatus(kind, text) {
    if (!statusBannerEl) return;
    if (!text) {
      statusBannerEl.className = 'ds-logger-status hidden';
      statusBannerEl.textContent = '';
      return;
    }
    statusBannerEl.className = 'ds-logger-status ds-logger-status-' + (kind || 'neutral');
    statusBannerEl.textContent = text;
  }

  function updatePillBadge() {
    if (!pillBtnEl) return;
    const hasId = Boolean(profile.participant_id);
    const dotCls = lastUploadSuccessInfo
      ? 'is-uploaded'
      : (hasId ? 'is-ready' : 'is-pending');
    const idLabel = hasId ? profile.participant_id : 'Nhập mã HS';

    if (portalOnlyMode) {
      pillBtnEl.innerHTML =
        '<span class="ds-logger-dot ' + dotCls + '"></span>' +
        '<span>' + idLabel + (hasId ? (' · B' + profile.lesson_no) : '') + '</span>';
    } else {
      pillBtnEl.innerHTML =
        '<span class="ds-logger-dot ' + dotCls + '"></span>' +
        '<span>Nhật ký: ' + idLabel + '</span>' +
        '<span class="ds-logger-count tabular-nums">' + events.length + '</span>';
    }
  }

  function updateJsonPreview() {
    const pre = document.getElementById('stem-log-json-preview');
    if (!pre) return;
    pre.textContent = JSON.stringify(buildLogPayload(), null, 2);
  }

  function refreshLoggerUI() {
    updatePillBadge();
    if (!modalBackdropEl) return;

    const sessionLbl = document.getElementById('stem-log-session-label');
    if (sessionLbl) {
      sessionLbl.textContent = portalOnlyMode
        ? (profile.participant_id ? ('Đang dùng: ' + profile.participant_id + ' • Buổi ' + profile.lesson_no) : 'Chưa khai báo mã ẩn danh')
        : ('Session: ' + buildSessionId());
    }

    if (portalOnlyMode) return;

    const metrics = computeSummaryMetrics(Date.now());
    const evEl = document.getElementById('stem-stat-events');
    const actEl = document.getElementById('stem-stat-active');
    const votEl = document.getElementById('stem-stat-votat');
    const poeEl = document.getElementById('stem-stat-poe');
    const upBtn = document.getElementById('stem-btn-upload-drive');

    if (evEl) evEl.textContent = String(metrics.event_count);
    if (actEl) actEl.textContent = formatDurationShort(metrics.total_active_ms);
    if (votEl) {
      const pairs = metrics.votat_pairs + metrics.multi_var_pairs;
      votEl.textContent = pairs > 0
        ? (Math.round(metrics.votat_ratio * 100) + '% (' + metrics.votat_pairs + '/' + pairs + ')')
        : 'Chưa đủ lượt';
    }
    if (poeEl) {
      poeEl.textContent = poeQuiz.submitted
        ? ('Đã nộp (' + poeQuiz.score + '/' + poeQuiz.total_questions + ')')
        : 'Chưa nộp';
    }

    if (upBtn) {
      upBtn.disabled = isUploading;
      if (isUploading) {
        upBtn.textContent = 'Đang gửi lên Drive...';
      } else if (lastUploadSuccessInfo) {
        upBtn.textContent = 'Nộp lại bản mới lên Drive';
      } else {
        upBtn.textContent = 'Nộp nhật ký lên Google Drive';
      }
    }

    const jsonDetails = document.getElementById('stem-log-json-details');
    if (jsonDetails && jsonDetails.open) {
      updateJsonPreview();
    }
  }

  function openModal() {
    if (!modalBackdropEl) return;
    populateModalInputs();
    refreshLoggerUI();
    modalBackdropEl.classList.remove('hidden');
  }

  function closeModal() {
    if (!modalBackdropEl) return;
    modalBackdropEl.classList.add('hidden');
  }

  // ==========================================================================
  // KHỞI TẠO MÔ-ĐUN (INIT)
  // ==========================================================================
  function init(options) {
    if (initialized) return global.StemLogger;
    const opts = options || {};

    simId = String(opts.simId || 'unknown').toLowerCase();
    portalOnlyMode = Boolean(opts.portalOnly || simId === 'portal');
    independentVars = Array.isArray(opts.independentVars) ? opts.independentVars.slice() : null;
    if (typeof opts.getParams === 'function') getParamsFn = opts.getParams;
    if (typeof opts.getKpi === 'function') getKpiFn = opts.getKpi;
    if (typeof opts.isSimActive === 'function') isSimActiveFn = opts.isSimActive;
    if (Number(opts.quizTotal) > 0) quizTotalQuestions = Number(opts.quizTotal);

    loadStoredProfile();
    setupMessageBridge();

    initialized = true;

    if (!portalOnlyMode) {
      const restored = tryRestoreDraft();
      if (!restored) {
        startedAtEpoch = Date.now();
        startedAtIso = new Date(startedAtEpoch).toISOString();
        lastCommittedParams = safeReadParams();
        hasRunSimOnce = false;
      }
      setupVisibilityAndLifecycle();
    }

    const mount = function () {
      mountLoggerUI(opts.topbarContainerSelector);
      if (!portalOnlyMode) {
        bindAdvancedDetails(document);
        // Nếu mở độc lập (không nằm trong iframe Portal) và chưa có mã HS -> gợi ý nhập 1 lần
        const cfg = getConfig();
        if (cfg.AUTO_PROMPT_IDENTITY && !profile.participant_id && !isEmbeddedInPortal()) {
          setTimeout(function () {
            if (!profile.participant_id) openModal();
          }, 350);
        }
      }
    };

    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', mount);
    } else {
      mount();
    }

    return global.StemLogger;
  }

  // ==========================================================================
  // PUBLIC API (window.StemLogger)
  // ==========================================================================
  global.StemLogger = {
    init: init,
    logEvent: logEvent,
    bindRangeSlider: bindRangeSlider,
    beginGesture: beginGesture,
    endGesture: endGesture,
    bindAdvancedDetails: bindAdvancedDetails,
    syncQuizStructure: syncQuizStructure,
    recordQuizSelect: recordQuizSelect,
    recordQuizNote: recordQuizNote,
    recordQuizSubmit: recordQuizSubmit,
    recordQuizReset: recordQuizReset,
    tickFrame: tickFrame,
    getProfile: function () { return clonePlain(profile); },
    setProfile: function (next) {
      applyIncomingProfile(next);
      broadcastProfileSync();
    },
    getLogPayload: buildLogPayload,
    uploadToDrive: uploadToDrive,
    downloadJson: downloadJson,
    startNewSession: startNewSession,
    openModal: openModal,
    closeModal: closeModal
  };
})(typeof window !== 'undefined' ? window : this);

export {};
