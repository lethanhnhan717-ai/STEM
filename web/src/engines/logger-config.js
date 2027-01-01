/* ============================================================================
 * Cấu hình Mô-đun Ghi Nhật Ký Thao Tác Nghiên Cứu STEM (Schema v1.5)
 * Giáo viên / Nhóm nghiên cứu chỉ cần chỉnh sửa tệp này để kết nối Google Drive.
 * ============================================================================ */

(function (global) {
  'use strict';

  const STEM_LOGGER_CONFIG = {
    // 1. Dán URL Web App (kết thúc bằng /exec) sau khi Deploy Google Apps Script ở bên dưới
    DRIVE_WEBHOOK_URL: 'https://script.google.com/macros/s/AKfycbyDXnK6-JuhVOmEcQ7MeA8LB3i7fpf_DEopFncezyWLdiDt9viuUdZ2mBdou801ggteCQ/exec',

    // 2. Mã xác thực nhẹ khớp với biến EXPECTED_TOKEN trong Google Apps Script
    UPLOAD_TOKEN: 'STEM_RESEARCH_2026',

    // 3. Thời gian chờ tối đa mỗi lần gửi (ms) trước khi chuyển sang tải tệp .json dự phòng
    UPLOAD_TIMEOUT_MS: 12000,

    // 4. Thông tin phiên mặc định khi học sinh mở lần đầu
    DEFAULT_CYCLE: 'pilot_1', // 'pilot_1' | 'main_2' | 'practice'
    DEFAULT_LESSON_NO: 1,     // 1 .. 6

    // 5. Tự động mở hộp thoại nhập mã ẩn danh nếu học sinh chưa khai báo mã
    AUTO_PROMPT_IDENTITY: true,

    // 6. Phiên bản schema & ứng dụng cố định cho phân tích Python / R
    SCHEMA_VERSION: '1.5',
    APP_VERSION: '1.5.0'
  };

  global.STEM_LOGGER_CONFIG = STEM_LOGGER_CONFIG;
})(typeof window !== 'undefined' ? window : this);

/* ============================================================================
 * MÃ NGUỒN MẪU GOOGLE APPS SCRIPT (DÁN VÀO https://script.google.com)
 * Hướng dẫn triển khai (2 phút):
 *   1. Mở Google Drive -> Tạo thư mục đích, copy ID thư mục trên thanh địa chỉ.
 *   2. Vào https://script.google.com -> Dự án mới -> Dán đoạn mã dưới đây vào Code.gs.
 *   3. Thay ROOT_FOLDER_ID bằng ID thư mục Drive vừa copy.
 *   4. Nhấn Deploy -> New deployment -> Select type: Web app
 *      - Execute as: Me (Tài khoản giáo viên)
 *      - Who has access: Anyone (Bất kỳ ai)
 *   5. Copy Web App URL (.../exec) dán vào DRIVE_WEBHOOK_URL ở phía trên.
 * ----------------------------------------------------------------------------
const ROOT_FOLDER_ID = 'THAY_ID_THU_MUC_GOOGLE_DRIVE_VAO_DAY';
const EXPECTED_TOKEN = 'STEM_RESEARCH_2026';

function getOrCreateSubfolder_(parent, name) {
  const safeName = String(name || 'unknown').replace(/[\\/:*?"<>|]/g, '_');
  const iter = parent.getFoldersByName(safeName);
  return iter.hasNext() ? iter.next() : parent.createFolder(safeName);
}

function doPost(e) {
  try {
    const body = JSON.parse(e.postData.contents || '{}');
    if (body.token !== EXPECTED_TOKEN) {
      return ContentService
        .createTextOutput(JSON.stringify({ ok: false, error: 'INVALID_TOKEN' }))
        .setMimeType(ContentService.MimeType.JSON);
    }

    const payload = body.payload || {};
    const meta = payload.meta || {};
    const root = DriveApp.getFolderById(ROOT_FOLDER_ID);
    const cycleFolder = getOrCreateSubfolder_(root, meta.cycle || 'pilot_1');
    const lessonFolder = getOrCreateSubfolder_(cycleFolder, 'B' + (meta.lesson_no || 1));
    const simFolder = getOrCreateSubfolder_(lessonFolder, meta.sim_id || 'sim');

    const fileName = String(body.filename || ('log_' + Date.now() + '.json'))
      .replace(/[\\/:*?"<>|]/g, '_');
    const jsonText = JSON.stringify(payload, null, 2);
    simFolder.createFile(fileName, jsonText, MimeType.PLAIN_TEXT);

    const folderPath = [meta.cycle || 'pilot_1', 'B' + (meta.lesson_no || 1), meta.sim_id || 'sim'].join('/');
    return ContentService
      .createTextOutput(JSON.stringify({ ok: true, fileName: fileName, folderPath: folderPath }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService
      .createTextOutput(JSON.stringify({ ok: false, error: String(err) }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}
 * ============================================================================ */


export {};
