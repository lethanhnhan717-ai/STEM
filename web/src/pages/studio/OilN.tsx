import type { CSSProperties } from 'react';
import { useLegacyPage } from '../../lib/useLegacyPage';
import '../../styles/simulations/oil-n.css';

const legacy = window as unknown as Record<string, any>;

const engines = [
  () => import('../../engines/simulations/oil-n.js')
];

export default function OilN() {
  useLegacyPage({"title": "Mô Phỏng SPDE Tràn Dầu Mở Rộng: Vật Cản Biển & Động Lực Học Chất Lưu", "accent": "", "className": ""}, engines);

  return (
    <>
      <header>
        <div className="hi">
          <div className="brand">
            <div className="bi">
              🌊
            </div>
            {" "}
            <div>
              <h1>
                {"Mô Phỏng SPDE Tràn Dầu Trên Biển & Tương Tác Vật Cản "}
                <span className="bp">
                  FV-TVD • Curl-Noise • BAOAC
                </span>
              </h1>
              {" "}
              <p>
                Bảo toàn thông lượng trên miền biến thiên Ω
                <sub>
                  sea
                </sub>
                (t): Hòn đảo • Tàu di chuyển • Bãi rác xốp • Băng trôi MIZ
              </p>
            </div>
          </div>
          {" "}
          <div className="fbar mono">
            <span className="mt mu" title="Biến thiên mật độ khối lượng dầu mặt biển u(x,t) [kg/m²], độ dày màng h = u / ρ_oil">
              du
            </span>
            {" "}
            <span className="op">
              = [
            </span>
            {" "}
            <span className="mt ma" title={"Đối lưu bảo toàn TVD van Leer: hải lưu thế không nén (tách dòng & Venturi qua đảo), 3% gió lệch Coriolis Samuels, Curl-Noise không phân kỳ, lực cản bãi rác và quy luật băng 80/30"}>
              −∇·(
              <b>
                v
              </b>
              <sub>
                eff
              </sub>
              u)
            </span>
            {" "}
            <span className="op">
              +
            </span>
            {" "}
            <span className="mt md" title="Khuếch tán không đồng nhất: D_0 nền (quy luật √t) + D_wake sóng đuôi tàu; nhân φ^(3/2) trong bãi rác Bruggeman; giảm theo (1-A)^(3/2) và độ nhớt lạnh Andrade trong băng">
              ∇·(D
              <sub>
                eff
              </sub>
              ∇u)
            </span>
            {" "}
            <span className="op">
              −
            </span>
            {" "}
            <span className="mt ml" title="Tiêu tán phong hóa bậc nhất (bay hơi + phân tán sóng có che chắn băng) + cuốn chìm cục bộ do chân vịt tàu λ_prop">
              λ
              <sub>
                eff
              </sub>
              u
            </span>
            {" "}
            <span className="op">
              −
            </span>
            {" "}
            <span className="mt ms" title="Động học hấp phụ thuận nghịch lên thảm rác nhựa ưa dầu: ∂q/∂t = k_ads·u·(1 − q/q_max) − k_des·q">
              ρ
              <sub>
                p
              </sub>
              ∂
              <sub>
                t
              </sub>
              q
            </span>
            {" "}
            <span className="op">
              +
            </span>
            {" "}
            <span className="mt ms" title="Nguồn rò rỉ dầu tĩnh (click đặt điểm tràn) hoặc nguồn rò rỉ di động từ tàu gặp nạn">
              S
            </span>
            {" "}
            <span className="op">
              ]dt +
            </span>
            {" "}
            <span className="mt mn" title="Nhiễu nhân tính Itô bảo toàn tính không âm của mật độ dầu u ≥ 0">
              σ(u)dW
            </span>
            {" "}
            <span className="op">
              |
            </span>
            {" "}
            <span id="bcBadge" className="mt mb" title="Điều kiện biên bờ đảo: Neumann không thấm (vách đá) hoặc Robin động lực học tấp bờ – sức chứa M_max – tái nổi">
              ∂I: Robin (Tấp bờ)
            </span>
          </div>
        </div>
      </header>
      <main>
        <section className="col">
          <div className="card">
            <div className="ch">
              <div className="ct">
                {"🧭 1. Kịch Bản & Công Cụ Vật Cản Biển"}
              </div>
              {" "}
              <button id="btnPause" className="pb at" onClick={() => { legacy.togglePause(); }}>
                ⏸ Đang chạy
              </button>
            </div>
            {" "}
            <div className="sg">
              <button className="sb active" data-sc="open" onClick={() => { legacy.loadScenario('open'); }}>
                🌊 1. Biển thoáng (√t)
              </button>
              {" "}
              <button className="sb" data-sc="islands" onClick={() => { legacy.loadScenario('islands'); }}>
                🏝️ 2. Eo biển hai đảo
              </button>
              {" "}
              <button className="sb" data-sc="ship" onClick={() => { legacy.loadScenario('ship'); }}>
                🚢 3. Tàu cắt vệt dầu
              </button>
              {" "}
              <button className="sb" data-sc="debris" onClick={() => { legacy.loadScenario('debris'); }}>
                ♻️ 4. Bãi rác biển xốp
              </button>
              {" "}
              <button className="sb span2" data-sc="ice" onClick={() => { legacy.loadScenario('ice'); }}>
                {"🧊 5. Vùng băng trôi MIZ (Quy luật 80/30 & Độ nhớt lạnh)"}
              </button>
            </div>
            {" "}
            <div style={{ marginTop: "10px", fontSize: "11px", color: "var(--t2)", marginBottom: "5px", fontWeight: "700" } as CSSProperties}>
              Công cụ tương tác trên mặt biển (Click / Kéo chuột):
            </div>
            {" "}
            <div className="tg">
              <button className="tb active" data-tool="spill" onClick={() => { legacy.setTool('spill'); }}>
                🛢️ Đổ dầu
              </button>
              {" "}
              <button className="tb" data-tool="buoy" onClick={() => { legacy.setTool('buoy'); }}>
                📡 Đặt phao
              </button>
              {" "}
              <button className="tb" data-tool="island" onClick={() => { legacy.setTool('island'); }}>
                🏝️ Vẽ đảo
              </button>
              {" "}
              <button className="tb" data-tool="ship" onClick={() => { legacy.setTool('ship'); }}>
                🚢 Thả tàu
              </button>
              {" "}
              <button className="tb" data-tool="debris" onClick={() => { legacy.setTool('debris'); }}>
                ♻️ Vẽ rác
              </button>
              {" "}
              <button className="tb" data-tool="ice" onClick={() => { legacy.setTool('ice'); }}>
                🧊 Thả băng
              </button>
            </div>
            {" "}
            <div id="toolHint" className="hint">
              <b>
                🛢️ Chế độ Đổ dầu:
              </b>
              {" Click lên mặt biển để tạo điểm tràn dầu mới (hoặc giữ chuột kéo để tạo vệt tràn kéo dài)."}
            </div>
            {" "}
            <div className="sub">
              <div className="r2">
                <button id="btnBcNeumann" className="pb" onClick={() => { legacy.setShoreBC('neumann'); }}>
                  🪨 Bờ đá (Neumann)
                </button>
                {" "}
                <button id="btnBcRobin" className="pb at" onClick={() => { legacy.setShoreBC('robin'); }}>
                  🏖️ Bờ cát (Robin)
                </button>
              </div>
              {" "}
              <label className="chk">
                <input type="checkbox" id="chkShipLeak" onChange={(event: any) => { legacy.toggleShipLeak(event.currentTarget.checked); }} />
                <span>
                  <b>
                    Tàu gặp nạn rò rỉ dầu
                  </b>
                  {" (Nguồn di động S"}
                  <sub>
                    ship
                  </sub>
                  )
                </span>
              </label>
              {" "}
              <div className="r2">
                <button className="pb dn" onClick={() => { legacy.clearOil(); }}>
                  🧹 Rửa sạch vệt dầu
                </button>
                {" "}
                <button className="pb dn" onClick={() => { legacy.clearObstacles(); }}>
                  🗑️ Xóa hết vật cản
                </button>
              </div>
            </div>
          </div>
          {" "}
          <div className="card">
            <div className="ch">
              <div className="ct">
                ⚙️ 2. Tham Số Vật Lý (SI Chuẩn Hóa)
              </div>
              {" "}
              <span id="fpsBadge" className="mono" style={{ fontSize: "10.5px", color: "var(--em)" } as CSSProperties}>
                60 FPS
              </span>
            </div>
            {" "}
            <div className="slb">
              <div className="slr">
                <span>
                  Hải lưu X (v
                  <sub>
                    cx
                  </sub>
                  )
                </span>
                <span id="valCurX" className="slv mono">
                  0.45 m/s
                </span>
              </div>
              {" "}
              <input id="slCurX" type="range" min="-1.2" max="1.2" step="0.05" defaultValue="0.45" onInput={() => { legacy.updateParam(); }} />
              {" "}
              <div className="slr" style={{ marginTop: "6px" } as CSSProperties}>
                <span>
                  Hải lưu Y (v
                  <sub>
                    cy
                  </sub>
                  )
                </span>
                <span id="valCurY" className="slv mono">
                  0.08 m/s
                </span>
              </div>
              {" "}
              <input id="slCurY" type="range" min="-1.2" max="1.2" step="0.05" defaultValue="0.08" onInput={() => { legacy.updateParam(); }} />
            </div>
            {" "}
            <div className="slb">
              <div className="slr">
                <span>
                  Gió 10m X (U
                  <sub>
                    10x
                  </sub>
                  )
                </span>
                <span id="valWindX" className="slv mono">
                  4.0 m/s
                </span>
              </div>
              {" "}
              <input id="slWindX" type="range" min="-15" max="15" step="0.5" defaultValue="4.0" onInput={() => { legacy.updateParam(); }} />
              {" "}
              <div className="slr" style={{ marginTop: "6px" } as CSSProperties}>
                <span>
                  Gió 10m Y (U
                  <sub>
                    10y
                  </sub>
                  )
                </span>
                <span id="valWindY" className="slv mono">
                  0.5 m/s
                </span>
              </div>
              {" "}
              <input id="slWindY" type="range" min="-15" max="15" step="0.5" defaultValue="0.5" onInput={() => { legacy.updateParam(); }} />
              {" "}
              <label className="chk" style={{ marginTop: "6px" } as CSSProperties}>
                <input type="checkbox" id="chkCoriolis" defaultChecked={true} onChange={() => { legacy.updateParam(); }} />
                <span>
                  Lệch phải Coriolis Samuels (
                  <span id="valCoriolisAngle" className="mono" style={{ color: "var(--sky)" } as CSSProperties}>
                    23.7°
                  </span>
                  )
                </span>
              </label>
            </div>
            {" "}
            <div className="slb">
              <div className="slr">
                <span style={{ color: "var(--em)" } as CSSProperties}>
                  Khuếch tán nền (D
                  <sub>
                    0
                  </sub>
                  )
                </span>
                <span id="valDiff" className="slv mono" style={{ color: "var(--em)", background: "rgba(52,211,153,.12)" } as CSSProperties}>
                  10.0 m²/s
                </span>
              </div>
              {" "}
              <input id="slDiff" type="range" min="1.0" max="28.0" step="0.5" defaultValue="10.0" onInput={() => { legacy.updateParam(); }} />
              {" "}
              <div className="slr" style={{ marginTop: "6px" } as CSSProperties}>
                <span style={{ color: "var(--ro)" } as CSSProperties}>
                  {"Cuộn rối Curl-Noise & σdW"}
                </span>
                <span id="valTurb" className="slv mono" style={{ color: "var(--ro)", background: "rgba(251,113,133,.12)" } as CSSProperties}>
                  0.00
                </span>
              </div>
              {" "}
              <input id="slTurb" type="range" min="0.0" max="1.0" step="0.02" defaultValue="0.00" onInput={() => { legacy.updateParam(); }} />
            </div>
            {" "}
            <div className="slb">
              <div className="slr">
                <span style={{ color: "var(--cy)" } as CSSProperties}>
                  Nhiệt độ nước biển T (Andrade)
                </span>
                <span id="valTemp" className="slv mono" style={{ color: "var(--cy)", background: "rgba(34,211,238,.12)" } as CSSProperties}>
                  20.0 °C (1.00× μ)
                </span>
              </div>
              {" "}
              <input id="slTemp" type="range" min="-1.8" max="28.0" step="0.2" defaultValue="20.0" onInput={() => { legacy.updateParam(); }} />
              {" "}
              <div className="slr" style={{ marginTop: "6px" } as CSSProperties}>
                <span style={{ color: "var(--am)" } as CSSProperties}>
                  {"Độ rỗng bãi rác (φ) & Loại dầu"}
                </span>
                <span id="valPhi" className="slv mono" style={{ color: "var(--am)", background: "rgba(251,191,36,.12)" } as CSSProperties}>
                  φ = 0.60
                </span>
              </div>
              {" "}
              <input id="slPhi" type="range" min="0.45" max="0.90" step="0.05" defaultValue="0.60" onInput={() => { legacy.updateParam(); }} />
              {" "}
              <div style={{ marginTop: "6px" } as CSSProperties}>
                <select id="selOilType" onChange={() => { legacy.updateParam(); }} defaultValue="medium">
                  <option value="diesel">
                    Dầu nhẹ / Diesel (Nhóm II • T½ = 15.6 h)
                  </option>
                  <option value="medium">
                    Dầu thô trung bình (Nhóm III • T½ = 77.2 h)
                  </option>
                  <option value="hfo">
                    Dầu nặng HFO (Nhóm IV • T½ = 474 h)
                  </option>
                </select>
              </div>
            </div>
            {" "}
            <div className="sfoot mono">
              <span>
                FV-TVD 120×80 (Δx=40m)
              </span>
              <span id="cflBadge" style={{ color: "var(--em)" } as CSSProperties}>
                CFL Ổn định (N_sub=2)
              </span>
            </div>
          </div>
        </section>
        {" "}
        <section className="col">
          <div className="card">
            <div className="tbar">
              <div className="seg">
                <button id="btnView2D" className="segb active" onClick={() => { legacy.setViewMode('2d'); }}>
                  🗺️ Bản đồ 2D
                </button>
                {" "}
                <button id="btnView3D" className="segb" onClick={() => { legacy.setViewMode('3d'); }}>
                  🧊 Nổi 2.5D (Kéo xoay)
                </button>
              </div>
              {" "}
              <div className="togs">
                <label className="tc">
                  <input type="checkbox" id="chkVectors" defaultChecked={true} />
                  <span style={{ color: "var(--te)" } as CSSProperties}>
                    {"Vector "}
                    <b>
                      v
                    </b>
                    (x,y)
                  </span>
                </label>
                {" "}
                <label className="tc">
                  <input type="checkbox" id="chkDrifters" defaultChecked={true} />
                  <span style={{ color: "var(--sky)" } as CSSProperties}>
                    Hạt Random Walk
                  </span>
                </label>
                {" "}
                <label className="tc">
                  <input type="checkbox" id="chkGrid" />
                  <span>
                    Lưới tọa độ
                  </span>
                </label>
              </div>
            </div>
            {" "}
            <div className="cw">
              <canvas id="simCanvas" />
              {" "}
              <div className="hud htl">
                <span className="dot" style={{ background: "var(--sky)" } as CSSProperties} />
                <span id="hudScenarioText" style={{ fontWeight: "600", color: "#e2e8f0" } as CSSProperties}>
                  Kịch bản 1: Biển thoáng — Kiểm chứng quy luật loang √t
                </span>
              </div>
              {" "}
              <div className="hud htr mono">
                <span>
                  {"t = "}
                  <b id="hudTime" style={{ color: "var(--am)" } as CSSProperties}>
                    0.00 h
                  </b>
                </span>
                <span style={{ color: "#475569" } as CSSProperties}>
                  |
                </span>
                {" "}
                <span>
                  r
                  <sub>
                    RMS
                  </sub>
                  {": "}
                  <b id="hudRms" style={{ color: "var(--em)" } as CSSProperties}>
                    --
                  </b>
                </span>
                <span style={{ color: "#475569" } as CSSProperties}>
                  |
                </span>
                {" "}
                <span>
                  {"Lý thuyết √t: "}
                  <b id="hudRmsExact" style={{ color: "var(--sky)" } as CSSProperties}>
                    --
                  </b>
                </span>
              </div>
              {" "}
              <div className="hud hbt">
                <span style={{ fontWeight: "700", color: "#cbd5e1" } as CSSProperties}>
                  Chuẩn BAOAC (Độ dày h):
                </span>
                {" "}
                <div style={{ display: "flex", gap: "5px", flexWrap: "wrap" } as CSSProperties}>
                  <span className="bc" style={{ background: "rgba(148,163,184,.28)", color: "#e2e8f0" } as CSSProperties}>
                    1. Ánh bạc 0.04–0.3µm
                  </span>
                  {" "}
                  <span className="bc" style={{ background: "linear-gradient(90deg,rgba(56,189,248,.35),rgba(217,70,239,.35),rgba(250,204,21,.35))", color: "#fff" } as CSSProperties}>
                    2. Ngũ sắc 0.3–5µm
                  </span>
                  {" "}
                  <span className="bc" style={{ background: "rgba(180,115,45,.45)", color: "#fde68a" } as CSSProperties}>
                    3. Ánh kim 5–50µm
                  </span>
                  {" "}
                  <span className="bc" style={{ background: "rgba(92,50,22,.72)", color: "#fed7aa" } as CSSProperties}>
                    4. Dầu gián đoạn 50–200µm
                  </span>
                  {" "}
                  <span className="bc" style={{ background: "rgba(18,12,10,.92)", color: "#f8fafc" } as CSSProperties}>
                    {"5. Dầu đặc >200µm"}
                  </span>
                </div>
              </div>
            </div>
            {" "}
            <div style={{ marginTop: "10px" } as CSSProperties}>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: "11px", color: "var(--t1)", fontWeight: "700" } as CSSProperties}>
                <span>
                  {"⚖️ Cân Bằng Khối Lượng Bảo Toàn (Tổng dầu đã xả: "}
                  <span id="mbTotal" className="mono" style={{ color: "var(--sky)" } as CSSProperties}>
                    0.0 tấn
                  </span>
                  )
                </span>
                {" "}
                <span id="mbVenturi" className="mono" style={{ color: "var(--te)" } as CSSProperties}>
                  |v_max| = 0.60 m/s
                </span>
              </div>
              {" "}
              <div className="mbb">
                <div id="mbSea" className="mbs" style={{ background: "#38bdf8", width: "100%" } as CSSProperties} />
                {" "}
                <div id="mbShore" className="mbs" style={{ background: "#f97316", width: "0%" } as CSSProperties} />
                {" "}
                <div id="mbSorb" className="mbs" style={{ background: "#eab308", width: "0%" } as CSSProperties} />
                {" "}
                <div id="mbDecay" className="mbs" style={{ background: "#818cf8", width: "0%" } as CSSProperties} />
                {" "}
                <div id="mbOut" className="mbs" style={{ background: "#475569", width: "0%" } as CSSProperties} />
              </div>
              {" "}
              <div className="mbl mono">
                <span>
                  <span className="dot" style={{ background: "#38bdf8" } as CSSProperties} />
                  {"Mặt biển: "}
                  <b id="pctSea">
                    100%
                  </b>
                </span>
                {" "}
                <span>
                  <span className="dot" style={{ background: "#f97316" } as CSSProperties} />
                  {"Tấp bờ & ngấm bờ: "}
                  <b id="pctShore">
                    0%
                  </b>
                </span>
                {" "}
                <span>
                  <span className="dot" style={{ background: "#eab308" } as CSSProperties} />
                  {"Bám rác nhựa: "}
                  <b id="pctSorb">
                    0%
                  </b>
                </span>
                {" "}
                <span>
                  <span className="dot" style={{ background: "#818cf8" } as CSSProperties} />
                  {"Bay hơi/Chân vịt: "}
                  <b id="pctDecay">
                    0%
                  </b>
                </span>
                {" "}
                <span>
                  <span className="dot" style={{ background: "#475569" } as CSSProperties} />
                  {"Ra biên: "}
                  <b id="pctOut">
                    0%
                  </b>
                </span>
              </div>
            </div>
            {" "}
            <div className="snote">
              <b>
                🎓 Góc phản biện mô hình STEM (Giới hạn xấp xỉ 2D):
              </b>
              {" Bộ giải tích phân bảo toàn trên mặt thoáng 2D giả thiết dầu nhẹ hơn nước nổi tập trung ở lớp mặt. Mô hình tái hiện sắc nét hiệu ứng "}
              <b>
                Venturi eo biển
              </b>
              {", "}
              <b>
                tấp bờ Robin có bão hòa M
                <sub>
                  max
                </sub>
              </b>
              {", "}
              <b>
                {"rẽ dầu & sóng đuôi tàu"}
              </b>
              {", "}
              <b>
                hấp phụ bãi rác xốp
              </b>
              {" và "}
              <b>
                quy luật băng trôi 80/30
              </b>
              , nhưng chưa mô phỏng phân tầng nhiệt – muối theo độ sâu hay sự nổi trở lại của các giọt dầu nhỏ sau khi bị chân vịt cuốn chìm.
            </div>
          </div>
          {" "}
          <div className="bg">
            <div className="card">
              <div className="ch">
                <div className="ct" style={{ color: "var(--am)" } as CSSProperties}>
                  📡 Phao Quan Trắc BAOAC
                </div>
                {" "}
                <span id="buoyPos" className="mono" style={{ fontSize: "10.5px", color: "var(--t2)" } as CSSProperties}>
                  (2.10, 1.70) km
                </span>
              </div>
              {" "}
              <div className="kpi">
                <div>
                  <div style={{ fontSize: "11px", color: "var(--t2)" } as CSSProperties}>
                    Mật độ dầu u / Độ dày h
                  </div>
                  {" "}
                  <div className="kpib mono">
                    <span id="buoyU">
                      0.0
                    </span>
                    {" "}
                    <span style={{ fontSize: "12px", color: "var(--t2)" } as CSSProperties}>
                      g/m²
                    </span>
                  </div>
                  {" "}
                  <div className="mono" style={{ fontSize: "11px", color: "var(--sky)", marginTop: "2px" } as CSSProperties}>
                    {"h = "}
                    <span id="buoyH">
                      0.0
                    </span>
                    {" µm"}
                  </div>
                </div>
                {" "}
                <div style={{ textAlign: "right" } as CSSProperties}>
                  <span id="buoyCode" className="bc" style={{ background: "#1e293b", color: "#94a3b8" } as CSSProperties}>
                    NƯỚC SẠCH
                  </span>
                  {" "}
                  <div id="buoyLocal" className="mono" style={{ fontSize: "10.5px", color: "var(--te)", marginTop: "6px" } as CSSProperties}>
                    D_eff = 10.0 m²/s
                  </div>
                </div>
              </div>
              {" "}
              <p style={{ fontSize: "11.5px", color: "var(--t1)", lineHeight: "1.45" } as CSSProperties}>
                {"Chọn công cụ "}
                <b>
                  📡 Đặt phao
                </b>
                {" rồi click vào eo biển, sau đuôi tàu, bên trong bãi rác hoặc mép băng để theo dõi biến thiên mật độ dầu u(t) theo thời gian thực."}
              </p>
            </div>
            {" "}
            <div className="card">
              <div className="ch">
                <div className="ct" style={{ color: "var(--ro)" } as CSSProperties}>
                  📈 Biến Thiên Mật Độ Dầu Tại Phao Theo Thời Gian
                </div>
                {" "}
                <div style={{ display: "flex", gap: "10px", fontSize: "11px" } as CSSProperties}>
                  <span style={{ color: "var(--sky)" } as CSSProperties}>
                    ━ SPDE u(t)
                  </span>
                  <span style={{ color: "var(--am)" } as CSSProperties}>
                    ┅ TB trượt
                  </span>
                </div>
              </div>
              {" "}
              <div className="chw">
                <canvas id="chartCanvas" />
              </div>
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
