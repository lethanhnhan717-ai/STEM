import type { CSSProperties } from 'react';
import { useLegacyPage } from '../../lib/useLegacyPage';
import '../../styles/pages/oil.css';

const legacy = window as unknown as Record<string, any>;

const engines = [
  () => import('../../engines/theme.js'),
  () => import('../../engines/simulations/oil.js')
];

export default function Oil() {
  useLegacyPage({"title": "Mô phỏng Vết Dầu Loang Trên Biển", "accent": "oil", "className": ""}, engines);

  return (
    <>
      <div id="loading">
        Đang khởi tạo mặt biển 3D...
      </div>
      <header className="ds-topbar">
        <div className="ds-brand">
          <span className="ds-brand-dot" />
          {" "}
          <h1 className="ds-brand-title">
            Vết Dầu Loang Trên Biển
          </h1>
          {" "}
          <p id="status-text" className="ds-brand-sub">
            Nhấp nút "Đặt điểm tràn dầu" rồi chạm lên mặt nước để tạo nguồn rò rỉ
          </p>
        </div>
        {" "}
        <div className="ds-topbar-actions">
          <div className="ds-tabs" id="view-switch-badge">
            <button type="button" className="ds-tab active" id="btn-mode-3d" onClick={() => { legacy.setCameraView(false); }}>
              Góc nhìn 3D
            </button>
            {" "}
            <button type="button" className="ds-tab" id="btn-mode-2d" onClick={() => { legacy.setCameraView(true); }}>
              Bản đồ 2D
            </button>
          </div>
          {" "}
          <button type="button" id="btn-toggle-oil-panel" className="ds-sidebar-toggle" onClick={() => { legacy.toggleOilSidebar(); }} title="Thu gọn hoặc mở bảng điều khiển">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="3" width="18" height="18" rx="2" />
              <line x1="15" y1="3" x2="15" y2="21" />
            </svg>
            {" "}
            <span>
              Bảng điều khiển
            </span>
          </button>
          {" "}
          <button type="button" className="ds-theme-toggle" data-theme-toggle="" data-theme-compact="">
            Tối
          </button>
        </div>
      </header>
      <div className="oil-workspace" id="oilWorkspace">
        <div className="oil-stage">
          <div id="instruction">
            Đang bật chế độ đặt nguồn: nhấp chuột lên mặt biển để thả vết dầu.
          </div>
          {" "}
          <div id="canvas-container" />
        </div>
        {" "}
        <aside className="controls-panel">
          <div className="panel-sec">
            <div className="panel-sec-title">
              Thao tác trên mặt biển
            </div>
            {" "}
            <div className="btn-pair">
              <button type="button" className="ds-btn ds-btn-primary" id="btn-toggle-place" onClick={() => { legacy.togglePlaceMode(); }}>
                Đặt điểm tràn dầu
              </button>
              {" "}
              <button type="button" className="ds-btn ds-btn-danger" onClick={() => { legacy.clearSources(); }}>
                Xóa hết
              </button>
            </div>
            {" "}
            <div className="btn-pair" style={{ marginTop: "8px" } as CSSProperties}>
              <button type="button" className="ds-btn" id="btn-pause" onClick={() => { legacy.togglePause(); }}>
                Tạm dừng
              </button>
              {" "}
              <button type="button" className="ds-btn" id="btn-toggle-view" onClick={() => { legacy.toggleCameraView(); }}>
                <span id="view-icon" />
                <span id="view-text">
                  Xem bản đồ 2D
                </span>
              </button>
            </div>
          </div>
          {" "}
          <div className="panel-sec">
            <div className="panel-sec-title">
              {"Dòng chảy & Gió bề mặt"}
            </div>
            {" "}
            <div className="control-item">
              <label htmlFor="param-flowX">
                <span>
                  Hải lưu Đông – Tây
                </span>
                <span className="ctrl-num" id="val-flowX">
                  1.5
                </span>
              </label>
              {" "}
              <input type="range" id="param-flowX" min="-5" max="5" step="0.1" defaultValue="1.5" onInput={(event: any) => { legacy.updateParam('flowX', event.currentTarget.value); }} />
            </div>
            {" "}
            <div className="control-item">
              <label htmlFor="param-flowZ">
                <span>
                  Hải lưu Bắc – Nam
                </span>
                <span className="ctrl-num" id="val-flowZ">
                  0.5
                </span>
              </label>
              {" "}
              <input type="range" id="param-flowZ" min="-5" max="5" step="0.1" defaultValue="0.5" onInput={(event: any) => { legacy.updateParam('flowZ', event.currentTarget.value); }} />
            </div>
            {" "}
            <div className="control-item">
              <label htmlFor="param-windX">
                <span>
                  Sức gió Đông – Tây
                </span>
                <span className="ctrl-num" id="val-windX">
                  -2.0
                </span>
              </label>
              {" "}
              <input type="range" id="param-windX" min="-5" max="5" step="0.1" defaultValue="-2.0" onInput={(event: any) => { legacy.updateParam('windX', event.currentTarget.value); }} />
            </div>
            {" "}
            <div className="control-item">
              <label htmlFor="param-windZ">
                <span>
                  Sức gió Bắc – Nam
                </span>
                <span className="ctrl-num" id="val-windZ">
                  1.0
                </span>
              </label>
              {" "}
              <input type="range" id="param-windZ" min="-5" max="5" step="0.1" defaultValue="1.0" onInput={(event: any) => { legacy.updateParam('windZ', event.currentTarget.value); }} />
            </div>
          </div>
          {" "}
          <div className="panel-sec">
            <div className="panel-sec-title">
              {"Độ loang & Xáo trộn mặt nước"}
            </div>
            {" "}
            <div className="control-item">
              <label htmlFor="param-diff">
                <span>
                  Tốc độ loang rộng
                </span>
                <span className="ctrl-num" id="val-diff">
                  2.0
                </span>
              </label>
              {" "}
              <input type="range" id="param-diff" min="0" max="10" step="0.1" defaultValue="2.0" onInput={(event: any) => { legacy.updateParam('diff', event.currentTarget.value); }} />
            </div>
            {" "}
            <details className="ds-advanced">
              <summary>
                Tùy chọn nâng cao
              </summary>
              {" "}
              <div className="ds-advanced-body">
                <div className="control-item">
                  <label htmlFor="param-turb">
                    <span>
                      Độ cuộn rối sóng gió
                    </span>
                    <span className="ctrl-num" id="val-turb">
                      4.3
                    </span>
                  </label>
                  {" "}
                  <input type="range" id="param-turb" min="0" max="10" step="0.1" defaultValue="4.3" onInput={(event: any) => { legacy.updateParam('turb', event.currentTarget.value); }} />
                </div>
                {" "}
                <p className="panel-note">
                  {" Dầu nhẹ hơn nước nên nổi thành váng mỏng trên mặt biển, vừa trôi theo tổng hợp dòng hải lưu và gió, vừa loang rộng dần ra xung quanh theo thời gian. "}
                </p>
              </div>
            </details>
          </div>
        </aside>
      </div>
    </>
  );
}
