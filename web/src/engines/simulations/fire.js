import { THREE } from '../../lib/three.js';

/* ============================================================================
 * Mô phỏng Cháy rừng 2D & 3D — Hệ SPDE Phản ứng – Khuếch tán – Bình lưu
 * Tệp HTML tương ứng: simulations/Fire.html
 * Chạy tương thích trên cả 3 chế độ: file:///, HTTP tĩnh (GitHub Pages / Studio)
 * và Streamlit srcdoc (inline_local_assets).
 * ============================================================================ */

/* ============================================================================
 * 1. HẰNG SỐ VẬT LÝ & LƯỚI SỐ (REISCH 2024, ROTHERMEL 1972, SARDOY 2008)
 * ============================================================================ */
const NX = 180;                 // 179 m chiều dài Đông – Tây
const NY = 120;                 // 119 m chiều rộng Nam – Bắc
const NCELL = NX * NY;
const DX = 1.0;                 // Bước lưới không gian 1,0 m
const LX = (NX - 1) * DX;
const LY = (NY - 1) * DX;
const DT_BASE = 0.125;          // Bước thời gian chuẩn (s), thỏa mãn CFL <= 0.75 & r_diff <= 0.5

const RHO0 = 40.0;              // kg/m^3 — mật độ khối hỗn hợp sinh khối – khí
const CP0 = 1.0;                // kJ/(kg·K)
const CPW = 4.186;              // kJ/(kg·K) — nhiệt dung riêng nước lỏng
const K_EFF = 2.0;              // kW/(m·K) -> D_T = 0,05 m^2/s
const EPS_RAD = 0.8;            // Độ phát xạ ngọn lửa
const SIGMA_SB = 5.67e-11;      // kW/(m^2·K^4)
const DELTA_RAD = 1.5;          // Chiều dày quang học (m)
const C_RAD = 4.0 * EPS_RAD * SIGMA_SB * DELTA_RAD; // Hệ số Rosseland

const A_ARR = 0.05;             // s^-1 — hằng số tiền hàm mũ Arrhenius
const TA = 300.0;               // K — nhiệt độ môi trường
const T_IGN = 400.0;            // K — ngưỡng bắt lửa
const T_AC = 400.0;             // K — nhiệt độ hoạt hóa
const H_BULK_DRY = 6600.0;      // kJ/kg -> tại M_f = 8%, H_eff = 4000 kJ/kg
const MX = 0.30;                // Độ ẩm tắt lửa tĩnh NFFL Mẫu 8 (30%)
const BETA_W = 0.05;            // Hệ số suy giảm gió nội tán
const GAMMA_S = 0.50;           // m/s — hệ số gió ảo địa hình

// Tham số tính cường độ tuyến lửa Byram & số Froude Sardoy
const H_DRY_ROTH = 18608.0;     // kJ/kg (8000 Btu/lb)
const OMEGA0 = 0.70;            // kg/m^2 (tải trọng nhiên liệu mịn NFFL 2–10)
const G_GRAV = 9.81;
const RHO_A = 1.1;
const CP_A = 1.005;

// Cường độ nhiễu SPDE cơ sở (khi eta_sigma = 1.0)
const BASE_SIGMA_T = 0.12;      // s^-1/2
const BASE_SIGMA_W = 0.22;      // m·s^-1/2
const BASE_SIGMA_Y = 0.10;      // s^-1/2

const TOOL_LABELS = {
  ignite: 'Công cụ: Châm lửa',
  firebreak: 'Công cụ: Băng cản',
  water: 'Công cụ: Phun nước',
  forest: 'Công cụ: Trồng cây'
};

const WIND_DIR_NAMES = [
  'Đông +x',
  'Đông Bắc',
  'Bắc +y',
  'Tây Bắc',
  'Tây -x',
  'Tây Nam',
  'Nam -y',
  'Đông Nam'
];

function clamp(val, minVal, maxVal) {
  return val < minVal ? minVal : (val > maxVal ? maxVal : val);
}

/* ============================================================================
 * 2. TRẠNG THÁI MÔ PHỎNG, KỊCH BẢN & BỘ NHỚ ĐỆM TÁI SỬ DỤNG (ZERO-GC)
 * ============================================================================ */
const state = {
  running: true,
  simTime: 0,
  stepCount: 0,
  speed: 8,
  viewMode: 'split',
  layer2d: 'realistic',
  tool: 'ignite',
  brushRadius: 6,

  // Tham số điều khiển vật lý & ngẫu nhiên
  terrainType: 'hill',
  U10: 6.0,
  windDirDeg: 0,
  Mf: 0.08,
  hLoss: 4.0,
  scheme: 'tvd',
  etaSigma: 1.0,
  spottingOn: true,
  spotRate: 0.012,
  showTrees: true,
  showParticles: true,
  showContours: true,

  // Trạng thái khởi cháy & đo đạc khoa học
  ignX: 54,
  ignY: 60,
  firebreakRect: null, // { x1, x2, y1, y2 } nếu kịch bản có đường băng cản lửa
  Tmax: TA,
  rosHead: 0,
  burnedArea: 0,
  byramIB: 0,
  froudeFr: 0,
  lastCFL: 0,
  lastRdiff: 0,
  embersLaunched: 0,
  spotIgnitions: 0,
  hotCentroidX: 54,
  hotCentroidY: 60,
  hotCentroidZ: 0,
  hotCount: 0,

  // Lịch sử cho đồ thị & cửa sổ trượt đo R_head
  frontHistory: [],
  timeSeries: []
};

const PRESETS = {
  kb1: {
    terrainType: 'flat', U10: 0, windDirDeg: 0, Mf: 0.08, hLoss: 4.0,
    etaSigma: 0.0, spottingOn: false, spotRate: 0.012,
    ignX: 90, ignY: 60, firebreakRect: null
  },
  kb2: {
    terrainType: 'hill', U10: 6.0, windDirDeg: 0, Mf: 0.08, hLoss: 4.0,
    etaSigma: 1.0, spottingOn: true, spotRate: 0.012,
    ignX: 52, ignY: 60, firebreakRect: null
  },
  kb3: {
    terrainType: 'flat', U10: 6.0, windDirDeg: 0, Mf: 0.08, hLoss: 4.0,
    etaSigma: 1.0, spottingOn: true, spotRate: 0.018,
    ignX: 56, ignY: 60, firebreakRect: { x1: 96, x2: 105, y1: 0, y2: LY }
  },
  kb4a: {
    terrainType: 'flat', U10: 0.0, windDirDeg: 0, Mf: 0.26, hLoss: 4.0,
    etaSigma: 0.0, spottingOn: false, spotRate: 0.012,
    ignX: 90, ignY: 60, firebreakRect: null
  },
  kb4b: {
    terrainType: 'flat', U10: 0.0, windDirDeg: 0, Mf: 0.08, hLoss: 8.0,
    etaSigma: 0.0, spottingOn: false, spotRate: 0.012,
    ignX: 90, ignY: 60, firebreakRect: null
  },
  kb5: {
    terrainType: 'canyon', U10: 8.0, windDirDeg: 0, Mf: 0.06, hLoss: 4.0,
    etaSigma: 1.25, spottingOn: true, spotRate: 0.022,
    ignX: 44, ignY: 60, firebreakRect: null
  }
};

// Các mảng trường 2D (row-major theo iy: idx = iy * NX + ix)
const theta = new Float32Array(NCELL);      // T - Ta >= 0
const Y = new Float32Array(NCELL);          // Phân suất nhiên liệu [0, 1]
const Y0 = new Float32Array(NCELL);         // Mặt nạ nhiên liệu ban đầu (0 = đường băng)
const Z = new Float32Array(NCELL);          // Cao độ địa hình (m)
const dZdx = new Float32Array(NCELL);
const dZdy = new Float32Array(NCELL);
const soilNoise = new Float32Array(NCELL);  // Nhiễu nền cố định tạo vân thảm thực vật

// Bộ nhớ đệm tính toán tái sử dụng (không cấp phát mảng mới trong vòng lặp)
const Dbuf = new Float32Array(NCELL);
const diffBuf = new Float32Array(NCELL);
const advBuf = new Float32Array(NCELL);
const slx = new Float32Array(NCELL);
const sly = new Float32Array(NCELL);
const dWT = new Float32Array(NCELL);
const dWY = new Float32Array(NCELL);
const hotList = new Int32Array(NCELL);

// Danh sách tàn lửa bay đang trên không
const activeEmbers = [];

/* ============================================================================
 * 3. BỘ SINH NGẪU NHIÊN GAUSS & KHAI TRIỂN KARHUNEN–LOÈVE 2D (Q-WIENER)
 * ============================================================================ */
let hasSpareGauss = false;
let spareGauss = 0;

function randn() {
  if (hasSpareGauss) {
    hasSpareGauss = false;
    return spareGauss;
  }
  let u = 0;
  let v = 0;
  let s = 0;
  do {
    u = Math.random() * 2 - 1;
    v = Math.random() * 2 - 1;
    s = u * u + v * v;
  } while (s >= 1 || s === 0);
  const mul = Math.sqrt(-2.0 * Math.log(s) / s);
  spareGauss = v * mul;
  hasSpareGauss = true;
  return u * mul;
}

// Khai triển Karhunen–Loève tách biến 2D trên cơ sở hàm riêng Neumann (lc = 6 m)
const KL_KX = 10;
const KL_KY = 8;
const KL_LC = 6.0;
const klPhiX = new Float32Array(KL_KX * NX);
const klPhiY = new Float32Array(KL_KY * NY);
const klSqrtLam = new Float32Array(KL_KX * KL_KY);
const klNorm = new Float32Array(NCELL);
const klMid = new Float32Array(KL_KX * NY);
const klZRow = new Float32Array(KL_KY);

function initKL2D() {
  const wx = new Float32Array(KL_KX);
  const wy = new Float32Array(KL_KY);

  for (let p = 0; p < KL_KX; p++) {
    wx[p] = (p * Math.PI) / LX;
    const scale = p === 0 ? 1.0 : Math.SQRT2;
    for (let ix = 0; ix < NX; ix++) {
      klPhiX[p * NX + ix] = scale * Math.cos(wx[p] * ix * DX);
    }
  }

  for (let q = 0; q < KL_KY; q++) {
    wy[q] = (q * Math.PI) / LY;
    const scale = q === 0 ? 1.0 : Math.SQRT2;
    for (let iy = 0; iy < NY; iy++) {
      klPhiY[q * NY + iy] = scale * Math.cos(wy[q] * iy * DX);
    }
  }

  const lam = new Float32Array(KL_KX * KL_KY);
  for (let p = 0; p < KL_KX; p++) {
    for (let q = 0; q < KL_KY; q++) {
      const val = Math.exp(-0.5 * KL_LC * KL_LC * (wx[p] * wx[p] + wy[q] * wy[q]));
      lam[p * KL_KY + q] = val;
      klSqrtLam[p * KL_KY + q] = Math.sqrt(val);
    }
  }

  // Chuẩn hóa phương sai tại từng điểm bằng 1 để hệ số sigma có ý nghĩa vật lý chính xác
  const tmpY = new Float32Array(KL_KX * NY);
  for (let p = 0; p < KL_KX; p++) {
    for (let iy = 0; iy < NY; iy++) {
      let sum = 0;
      for (let q = 0; q < KL_KY; q++) {
        const py = klPhiY[q * NY + iy];
        sum += lam[p * KL_KY + q] * py * py;
      }
      tmpY[p * NY + iy] = sum;
    }
  }

  for (let iy = 0; iy < NY; iy++) {
    for (let ix = 0; ix < NX; ix++) {
      let variance = 0;
      for (let p = 0; p < KL_KX; p++) {
        const px = klPhiX[p * NX + ix];
        variance += px * px * tmpY[p * NY + iy];
      }
      klNorm[iy * NX + ix] = 1.0 / Math.sqrt(variance + 1e-12);
    }
  }

  // Nhiễu nền đất cố định tạo vân thảm thực vật tự nhiên
  for (let iy = 0; iy < NY; iy++) {
    for (let ix = 0; ix < NX; ix++) {
      const s = Math.sin(ix * 0.27 + iy * 0.19) * Math.cos(ix * 0.11 - iy * 0.31);
      soilNoise[iy * NX + ix] = s * 0.5 + 0.5;
    }
  }
}

function sampleKL2D(outBuf, sqrtDt) {
  // Bước 1: nhân ma trận theo trục y -> klMid[p, iy] (dùng bộ đệm klZRow không cấp phát mới)
  for (let p = 0; p < KL_KX; p++) {
    const lamBase = p * KL_KY;
    for (let q = 0; q < KL_KY; q++) {
      klZRow[q] = klSqrtLam[lamBase + q] * randn();
    }
    const baseP = p * NY;
    for (let iy = 0; iy < NY; iy++) {
      let acc = 0;
      for (let q = 0; q < KL_KY; q++) {
        acc += klZRow[q] * klPhiY[q * NY + iy];
      }
      klMid[baseP + iy] = acc;
    }
  }

  // Bước 2: nhân theo trục x và chuẩn hóa phương sai từng ô lưới
  for (let iy = 0; iy < NY; iy++) {
    const rowOff = iy * NX;
    for (let ix = 0; ix < NX; ix++) {
      let acc = 0;
      for (let p = 0; p < KL_KX; p++) {
        acc += klPhiX[p * NX + ix] * klMid[p * NY + iy];
      }
      outBuf[rowOff + ix] = acc * klNorm[rowOff + ix] * sqrtDt;
    }
  }
}

/* ============================================================================
 * 4. ĐỊA HÌNH 3D Z(x, y) & CÁC HÀM VẬT LÝ DẪN XUẤT
 * ============================================================================ */
function etaRothermel(Mf) {
  const r = clamp(Mf / MX, 0.0, 1.0);
  return Math.max(0.0, 1.0 - 2.59 * r + 5.11 * r * r - 3.52 * r * r * r);
}

function buildTerrain(type) {
  let minZ = Infinity;
  for (let iy = 0; iy < NY; iy++) {
    const y = iy * DX;
    for (let ix = 0; ix < NX; ix++) {
      const x = ix * DX;
      let z = 0;
      if (type === 'flat') {
        z = 0;
      } else if (type === 'slope20') {
        z = 0.20 * x;
      } else if (type === 'slope40') {
        z = 0.40 * x;
      } else if (type === 'hill') {
        // Đồi trung tâm cao 24 m + thung lũng phụ phía Bắc + dải sống núi nhẹ
        const dx1 = x - 116;
        const dy1 = y - 60;
        const dx2 = x - 72;
        const dy2 = y - 92;
        const dx3 = x - 148;
        const dy3 = y - 28;
        z = 24.0 * Math.exp(-(dx1 * dx1 + dy1 * dy1) / (34.0 * 34.0))
          - 10.0 * Math.exp(-(dx2 * dx2 + dy2 * dy2) / (26.0 * 26.0))
          + 14.0 * Math.exp(-(dx3 * dx3 + dy3 * dy3) / (28.0 * 28.0))
          + 2.0 * Math.sin(x * 0.045) * Math.cos(y * 0.055);
      } else if (type === 'canyon') {
        // Hẻm núi chữ V dốc dần về Đông (+x) tạo hiệu ứng ống khói mạnh
        const dyC = y - 60.0;
        const valley = 0.0085 * dyC * dyC;
        const upslope = 0.22 * x;
        const ridge = 10.0 * Math.exp(-((x - 135) ** 2 + (y - 60) ** 2) / (30 ** 2));
        z = valley + upslope + ridge;
      }
      Z[iy * NX + ix] = z;
      if (z < minZ) minZ = z;
    }
  }

  // Dịch cao độ để nền thấp nhất >= 0 m
  for (let k = 0; k < NCELL; k++) {
    Z[k] -= minZ;
  }

  // Tính gradient địa hình dZ/dx, dZ/dy (sai phân trung tâm bên trong, 1 phía ở biên)
  for (let iy = 0; iy < NY; iy++) {
    const row = iy * NX;
    for (let ix = 0; ix < NX; ix++) {
      const k = row + ix;
      if (ix === 0) dZdx[k] = (Z[k + 1] - Z[k]) / DX;
      else if (ix === NX - 1) dZdx[k] = (Z[k] - Z[k - 1]) / DX;
      else dZdx[k] = (Z[k + 1] - Z[k - 1]) / (2 * DX);

      if (iy === 0) dZdy[k] = (Z[k + NX] - Z[k]) / DX;
      else if (iy === NY - 1) dZdy[k] = (Z[k] - Z[k - NX]) / DX;
      else dZdy[k] = (Z[k + NX] - Z[k - NX]) / (2 * DX);
    }
  }
}

function minmod(a, b) {
  if (a * b <= 0) return 0;
  return a > 0 ? (a < b ? a : b) : (a > b ? a : b);
}

/* ============================================================================
 * 5. BỘ GIẢI SPDE 2D: IMEX – MUSCL TVD-MINMOD – EULER–MARUYAMA + TÀN LỬA BAY
 * ============================================================================ */
function stepSPDE(dt) {
  const etaM = etaRothermel(state.Mf);
  const cpEff = CP0 + 0.25 * CPW * state.Mf;
  const hEff = H_BULK_DRY * etaM;
  const invRC = 1.0 / (RHO0 * cpEff);
  const alphaCool = state.hLoss * invRC;
  const qComb = hEff / cpEff;

  const sigmaT = BASE_SIGMA_T * state.etaSigma;
  const sigmaW = BASE_SIGMA_W * state.etaSigma;
  const sigmaY = BASE_SIGMA_Y * state.etaSigma;
  const Dgust = 0.5 * sigmaW * sigmaW; // Hiệu chỉnh Itô–Stratonovich từ gió giật

  const rad = (state.windDirDeg * Math.PI) / 180.0;
  const U10x = state.U10 * Math.cos(rad);
  const U10y = state.U10 * Math.sin(rad);
  const sqrtDt = Math.sqrt(dt);

  // 1. Hệ số khuếch tán Rosseland + dẫn nhiệt + xoáy gió và kiểm tra chỉ số ổn định r_diff
  let maxD = 0;
  for (let k = 0; k < NCELL; k++) {
    const Tcap = Math.min(theta[k] + TA, 2200.0);
    const Dk = (K_EFF + C_RAD * Tcap * Tcap * Tcap) * invRC + Dgust;
    Dbuf[k] = Dk;
    if (Dk > maxD) maxD = Dk;
    diffBuf[k] = 0;
  }
  state.lastRdiff = (4.0 * maxD * dt) / (DX * DX);

  // 2. Khuếch tán phi tuyến bảo toàn thông lượng (trung bình điều hòa, biên Neumann)
  const invDx2 = 1.0 / (DX * DX);
  for (let iy = 0; iy < NY; iy++) {
    const row = iy * NX;
    for (let ix = 0; ix < NX - 1; ix++) {
      const k0 = row + ix;
      const k1 = k0 + 1;
      const D0 = Dbuf[k0];
      const D1 = Dbuf[k1];
      const Df = (2.0 * D0 * D1) / (D0 + D1 + 1e-30);
      const q = Df * (theta[k1] - theta[k0]) * invDx2;
      diffBuf[k0] += q;
      diffBuf[k1] -= q;
    }
  }
  for (let iy = 0; iy < NY - 1; iy++) {
    const row = iy * NX;
    for (let ix = 0; ix < NX; ix++) {
      const k0 = row + ix;
      const k1 = k0 + NX;
      const D0 = Dbuf[k0];
      const D1 = Dbuf[k1];
      const Df = (2.0 * D0 * D1) / (D0 + D1 + 1e-30);
      const q = Df * (theta[k1] - theta[k0]) * invDx2;
      diffBuf[k0] += q;
      diffBuf[k1] -= q;
    }
  }

  // 3. Bình lưu gió + gió ảo địa hình + gió giật (MUSCL TVD-Minmod hoặc Upwind bậc 1)
  const dispWx = sigmaW > 0 ? sigmaW * randn() * sqrtDt : 0;
  const dispWy = sigmaW > 0 ? sigmaW * randn() * sqrtDt : 0;
  const useTVD = state.scheme === 'tvd';

  if (useTVD) {
    for (let iy = 0; iy < NY; iy++) {
      const row = iy * NX;
      slx[row] = 0;
      slx[row + NX - 1] = 0;
      for (let ix = 1; ix < NX - 1; ix++) {
        const k = row + ix;
        slx[k] = minmod(theta[k] - theta[k - 1], theta[k + 1] - theta[k]);
      }
    }
    for (let ix = 0; ix < NX; ix++) {
      sly[ix] = 0;
      sly[(NY - 1) * NX + ix] = 0;
    }
    for (let iy = 1; iy < NY - 1; iy++) {
      const row = iy * NX;
      for (let ix = 0; ix < NX; ix++) {
        const k = row + ix;
        sly[k] = minmod(theta[k] - theta[k - NX], theta[k + NX] - theta[k]);
      }
    }
  }

  let maxCFL = 0;
  for (let iy = 0; iy < NY; iy++) {
    const row = iy * NX;
    for (let ix = 0; ix < NX; ix++) {
      const k = row + ix;
      const vx = BETA_W * U10x + GAMMA_S * dZdx[k];
      const vy = BETA_W * U10y + GAMMA_S * dZdy[k];

      let cflx = (vx * dt + dispWx) / DX;
      let cfly = (vy * dt + dispWy) / DX;
      const absCfl = Math.abs(cflx) + Math.abs(cfly);
      if (absCfl > maxCFL) maxCFL = absCfl;

      cflx = clamp(cflx, -0.75, 0.75);
      cfly = clamp(cfly, -0.75, 0.75);

      let advX = 0;
      let advY = 0;
      const tc = theta[k];

      if (cflx >= 0) {
        const tm = ix > 0 ? theta[k - 1] : tc;
        let dpos = tc - tm;
        if (useTVD) {
          const sm = ix > 0 ? slx[k - 1] : 0;
          dpos += 0.5 * (1.0 - cflx) * (slx[k] - sm);
        }
        advX = -cflx * dpos;
      } else {
        const tp = ix < NX - 1 ? theta[k + 1] : tc;
        let dneg = tp - tc;
        if (useTVD) {
          const sp = ix < NX - 1 ? slx[k + 1] : 0;
          dneg -= 0.5 * (1.0 + cflx) * (sp - slx[k]);
        }
        advX = -cflx * dneg;
      }

      if (cfly >= 0) {
        const tm = iy > 0 ? theta[k - NX] : tc;
        let dpos = tc - tm;
        if (useTVD) {
          const sm = iy > 0 ? sly[k - NX] : 0;
          dpos += 0.5 * (1.0 - cfly) * (sly[k] - sm);
        }
        advY = -cfly * dpos;
      } else {
        const tp = iy < NY - 1 ? theta[k + NX] : tc;
        let dneg = tp - tc;
        if (useTVD) {
          const sp = iy < NY - 1 ? sly[k + NX] : 0;
          dneg -= 0.5 * (1.0 + cfly) * (sp - sly[k]);
        }
        advY = -cfly * dneg;
      }

      advBuf[k] = advX + advY;
    }
  }
  state.lastCFL = maxCFL;

  // 4. Lấy mẫu trường nhiễu tương quan không gian Karhunen–Loève 2D
  if (sigmaT > 0) sampleKL2D(dWT, sqrtDt);
  if (sigmaY > 0) sampleKL2D(dWY, sqrtDt);

  // 5. Cập nhật phản ứng Arrhenius (tích phân mũ chính xác), làm mát bán ẩn & nhiễu nhân tính Itô
  const invCool = 1.0 / (1.0 + dt * alphaCool);
  const itoDriftT = -0.5 * sigmaT * sigmaT * dt;
  let Tmax = TA;
  let hotCount = 0;
  let sumHx = 0;
  let sumHy = 0;
  let sumHz = 0;
  let sumHw = 0;

  for (let iy = 0; iy < NY; iy++) {
    const row = iy * NX;
    for (let ix = 0; ix < NX; ix++) {
      const k = row + ix;
      const th = theta[k];
      const T = th + TA;
      const Yk = Y[k];

      let Ydet = Yk;
      let burned = 0;
      const activeIgn = T >= T_IGN;
      if (activeIgn && Yk > 1e-6) {
        const psi = A_ARR * Math.exp(-T_AC / T);
        Ydet = Yk * Math.exp(-psi * dt);
        burned = Yk - Ydet;
      }

      let Ynew = Ydet;
      if (sigmaY > 0 && activeIgn && Y0[k] > 0) {
        Ynew = clamp(Ydet + sigmaY * Ydet * (1.0 - Ydet) * dWY[k], 0, Y0[k]);
      }

      let thDet = (th + advBuf[k] + dt * diffBuf[k] + qComb * burned) * invCool;
      if (thDet < 0) thDet = 0;

      let thNew = thDet;
      if (sigmaT > 0 && thDet > 1e-4) {
        thNew = Math.min(2400, thDet * Math.exp(itoDriftT + sigmaT * dWT[k]));
      }

      theta[k] = thNew;
      Y[k] = Ynew;

      const Tnew = thNew + TA;
      if (Tnew > Tmax) Tmax = Tnew;
      if (Tnew >= 680.0 && Ynew > 0.04) {
        hotList[hotCount++] = k;
        const w = Tnew - 600.0;
        sumHx += ix * DX * w;
        sumHy += iy * DX * w;
        sumHz += Z[k] * w;
        sumHw += w;
      }
    }
  }

  state.Tmax = Tmax;
  state.hotCount = hotCount;
  if (sumHw > 0) {
    state.hotCentroidX = sumHx / sumHw;
    state.hotCentroidY = sumHy / sumHw;
    state.hotCentroidZ = sumHz / sumHw;
  }

  // 6. Phát tán tàn lửa bay log-chuẩn (dJ_spot — Sardoy 2008 / Pagnini 2014)
  if (state.spottingOn && hotCount > 0) {
    const frontScale = 1.0 + Math.sqrt(hotCount) * 0.28;
    const probLaunch = state.spotRate * frontScale * dt;
    if (Math.random() < probLaunch && activeEmbers.length < 120) {
      const srcIdx = hotList[Math.floor(Math.random() * hotCount)];
      const sx = (srcIdx % NX) * DX;
      const sy = Math.floor(srcIdx / NX) * DX;

      // Khoảng cách nhảy log-chuẩn: trung vị 12 m tại U10 = 6 m/s (sigma_l = 0,40)
      const windFactor = Math.max(0.25, state.U10 / 6.0);
      const medJump = 12.0 * Math.pow(windFactor, 0.85);
      const jumpDist = Math.min(62.0, medJump * Math.exp(0.40 * randn()));
      const lateral = randn() * Math.max(1.8, 0.22 * jumpDist);

      const ux = state.U10 > 0.2 ? Math.cos(rad) : Math.cos(Math.random() * Math.PI * 2);
      const uy = state.U10 > 0.2 ? Math.sin(rad) : Math.sin(Math.random() * Math.PI * 2);
      const lx = sx + ux * jumpDist - uy * lateral;
      const ly = sy + uy * jumpDist + ux * lateral;

      if (lx >= 3 && lx <= LX - 3 && ly >= 3 && ly <= LY - 3) {
        const landIx = clamp(Math.round(lx / DX), 0, NX - 1);
        const landIy = clamp(Math.round(ly / DX), 0, NY - 1);
        const flightTime = 1.4 + jumpDist * 0.09;
        const apexHeight = 7.0 + jumpDist * 0.36;
        activeEmbers.push({
          sx, sy, sz: Z[srcIdx] + 2.2,
          lx, ly, lz: Z[landIy * NX + landIx] + 0.3,
          t: 0, dur: flightTime, apex: apexHeight,
          x: sx, y: sy, z: Z[srcIdx] + 2.2
        });
        state.embersLaunched++;
      }
    }
  }

  // Cập nhật quỹ đạo đạn đạo 3D của các tàn lửa và kích hoạt xung nhiệt khi đáp đất
  for (let i = activeEmbers.length - 1; i >= 0; i--) {
    const e = activeEmbers[i];
    e.t += dt;
    const u = Math.min(1.0, e.t / e.dur);
    e.x = e.sx + (e.lx - e.sx) * u;
    e.y = e.sy + (e.ly - e.sy) * u;
    e.z = e.sz + (e.lz - e.sz) * u + 4.0 * e.apex * u * (1.0 - u);

    if (u >= 1.0) {
      depositEmberHeat(e.lx, e.ly);
      activeEmbers.splice(i, 1);
    }
  }

  state.simTime += dt;
  state.stepCount++;

  // Cập nhật chỉ số chẩn đoán khoa học & chuỗi thời gian mỗi ~1,0 s mô phỏng
  if (state.stepCount % 8 === 0) {
    updateDiagnostics();
  }
}

function depositEmberHeat(lx, ly) {
  const cx = clamp(Math.round(lx / DX), 0, NX - 1);
  const cy = clamp(Math.round(ly / DX), 0, NY - 1);
  const centerK = cy * NX + cx;

  // Chỉ tạo cháy thứ cấp nếu nơi đáp đất còn nhiên liệu
  if (Y[centerK] < 0.15) return;
  const wasUnburned = theta[centerK] < 60.0;
  const rLim = 7;
  const sig2 = 2.0 * 2.5 * 2.5;

  for (let dy = -rLim; dy <= rLim; dy++) {
    const iy = cy + dy;
    if (iy < 0 || iy >= NY) continue;
    for (let dx = -rLim; dx <= rLim; dx++) {
      const ix = cx + dx;
      if (ix < 0 || ix >= NX) continue;
      const k = iy * NX + ix;
      if (Y0[k] < 0.05) continue;
      const d2 = dx * dx + dy * dy;
      theta[k] += 320.0 * Math.exp(-d2 / sig2);
    }
  }
  if (wasUnburned) state.spotIgnitions++;
}

function updateDiagnostics() {
  const rad = (state.windDirDeg * Math.PI) / 180.0;
  const hasDir = state.U10 > 0.25 || state.terrainType === 'slope20' || state.terrainType === 'slope40';
  const ux = Math.cos(rad);
  const uy = Math.sin(rad);

  let burnedCells = 0;
  let yResSum = 0;
  let yResCnt = 0;
  let maxProj = -1e9;
  let anyActive = false;

  for (let iy = 0; iy < NY; iy++) {
    const y = iy * DX;
    const row = iy * NX;
    for (let ix = 0; ix < NX; ix++) {
      const k = row + ix;
      const T = theta[k] + TA;
      const Yk = Y[k];

      if (Y0[k] > 0.5 && (Yk < 0.85 || T >= T_IGN)) {
        burnedCells++;
        if (T < 370.0 && Yk < 0.70) {
          yResSum += Yk;
          yResCnt++;
        }
      }

      if (T >= T_IGN) {
        anyActive = true;
        const dx = ix * DX - state.ignX;
        const dy = y - state.ignY;
        const proj = hasDir ? (dx * ux + dy * uy) : Math.hypot(dx, dy);
        if (proj > maxProj) maxProj = proj;
      }
    }
  }

  state.burnedArea = burnedCells * DX * DX;

  if (anyActive) {
    state.frontHistory.push({ t: state.simTime, s: maxProj });
    // Giữ cửa sổ trượt 8 giây để ước lượng R_head mượt
    while (state.frontHistory.length > 2 && state.simTime - state.frontHistory[0].t > 8.0) {
      state.frontHistory.shift();
    }
    const first = state.frontHistory[0];
    const dtWin = state.simTime - first.t;
    state.rosHead = dtWin >= 1.5 ? Math.max(0, (maxProj - first.s) / dtWin) : 0;
  } else {
    state.rosHead = 0;
  }

  const yRes = yResCnt > 15 ? (yResSum / yResCnt) : 0.12;
  state.byramIB = H_DRY_ROTH * OMEGA0 * (1.0 - yRes) * state.rosHead;
  if (state.byramIB > 1.0 && state.U10 > 0.05) {
    const Lc = Math.pow(state.byramIB / (RHO_A * CP_A * TA * Math.sqrt(G_GRAV)), 2.0 / 3.0);
    state.froudeFr = state.U10 / Math.sqrt(G_GRAV * Lc);
  } else {
    state.froudeFr = 0;
  }

  state.timeSeries.push({
    t: state.simTime,
    Tmax: state.Tmax,
    area: state.burnedArea
  });
  if (state.timeSeries.length > 360) state.timeSeries.shift();
}

/* ============================================================================
 * 6. CỌ TƯƠNG TÁC (CHÂM LỬA, ĐƯỜNG BĂNG CẢN LỬA, PHUN NƯỚC, RỪNG) & KỊCH BẢN
 * ============================================================================ */
let activeFirePresetKey = 'kb2';
const brushTouchStamp = new Int32Array(NCELL);
let currentStrokeId = 0;
let currentStrokeCells = 0;
let strokeStartCell = null;
let strokeLastCell = null;

function beginFireBrushStroke(ix, iy) {
  currentStrokeId += 1;
  currentStrokeCells = 0;
  strokeStartCell = ix !== undefined ? [ix, iy] : null;
  strokeLastCell = strokeStartCell;
}

function endFireBrushStroke(surface) {
  if (currentStrokeId === 0) return;
  const touched = currentStrokeCells;
  const startPt = strokeStartCell;
  const endPt = strokeLastCell;
  currentStrokeId = 0;
  currentStrokeCells = 0;
  strokeStartCell = null;
  strokeLastCell = null;

  if (touched > 0 && window.StemLogger) {
    window.StemLogger.logEvent('map_edit', 'brush_' + state.tool, null, touched, {
      tool: state.tool,
      radius_m: state.brushRadius,
      changed_cells: touched,
      surface: surface || '2d',
      start_cell: startPt,
      end_cell: endPt
    });
  }
}

function applyBrush(cx, cy, tool, radius) {
  if (currentStrokeId > 0) {
    if (!strokeStartCell) strokeStartCell = [cx, cy];
    strokeLastCell = [cx, cy];
  }
  const r2 = radius * radius;
  const rInt = Math.ceil(radius + 2);
  let modifiedMask = false;

  for (let dy = -rInt; dy <= rInt; dy++) {
    const iy = cy + dy;
    if (iy < 0 || iy >= NY) continue;
    for (let dx = -rInt; dx <= rInt; dx++) {
      const ix = cx + dx;
      if (ix < 0 || ix >= NX) continue;
      const d2 = dx * dx + dy * dy;
      const k = iy * NX + ix;
      let cellAffected = false;

      if (tool === 'ignite') {
        const addT = 460.0 * Math.exp(-d2 / Math.max(4, r2 * 0.45));
        if (addT > 5) {
          theta[k] = Math.min(1800, theta[k] + addT);
          cellAffected = true;
        }
      } else if (tool === 'firebreak' && d2 <= r2) {
        Y[k] = 0;
        Y0[k] = 0;
        theta[k] *= 0.6;
        modifiedMask = true;
        cellAffected = true;
      } else if (tool === 'water' && d2 <= r2) {
        const w = Math.exp(-d2 / (r2 * 0.7));
        theta[k] *= (1.0 - 0.85 * w);
        cellAffected = true;
      } else if (tool === 'forest' && d2 <= r2) {
        Y[k] = 1.0;
        Y0[k] = 1.0;
        modifiedMask = true;
        cellAffected = true;
      }

      if (cellAffected && currentStrokeId > 0 && brushTouchStamp[k] !== currentStrokeId) {
        brushTouchStamp[k] = currentStrokeId;
        currentStrokeCells += 1;
      }
    }
  }

  if (modifiedMask && threeReady) {
    updateTreeVisuals(true);
  }
}

function addGaussianIgnition(x0, y0, dT = 450.0, rad = 10.0) {
  state.ignX = x0;
  state.ignY = y0;
  const r2 = rad * rad;
  for (let iy = 0; iy < NY; iy++) {
    const dy = iy * DX - y0;
    for (let ix = 0; ix < NX; ix++) {
      const dx = ix * DX - x0;
      const k = iy * NX + ix;
      theta[k] = Math.max(theta[k], dT * Math.exp(-(dx * dx + dy * dy) / r2));
    }
  }
}

function addFirebreakStrip(x1, x2, y1 = 0, y2 = LY) {
  for (let iy = 0; iy < NY; iy++) {
    const y = iy * DX;
    if (y < y1 || y > y2) continue;
    for (let ix = 0; ix < NX; ix++) {
      const x = ix * DX;
      if (x >= x1 && x <= x2) {
        const k = iy * NX + ix;
        Y[k] = 0;
        Y0[k] = 0;
      }
    }
  }
}

function resetSimulation(silentLog = false) {
  state.simTime = 0;
  state.stepCount = 0;
  state.embersLaunched = 0;
  state.spotIgnitions = 0;
  state.frontHistory = [];
  state.timeSeries = [];
  activeEmbers.length = 0;

  buildTerrain(state.terrainType);
  theta.fill(0);
  Y.fill(1.0);
  Y0.fill(1.0);

  if (state.firebreakRect) {
    const fb = state.firebreakRect;
    addFirebreakStrip(fb.x1, fb.x2, fb.y1, fb.y2);
  }
  addGaussianIgnition(state.ignX, state.ignY, 450.0, 10.0);

  // Tính lại Tmax ban đầu & thống kê nền
  let maxT = TA;
  for (let k = 0; k < NCELL; k++) {
    const T = theta[k] + TA;
    if (T > maxT) maxT = T;
  }
  state.Tmax = maxT;
  updateDiagnostics();

  if (threeReady) {
    rebuildTerrainMesh3D();
    initTrees3D();
    resetParticles3D();
  }
  syncDerivedUI();
  updateTelemetryUI();
  if (typeof fireQuizSubmitted !== 'undefined' && !fireQuizSubmitted && Object.keys(fireQuizAnswers).length === 0) {
    shuffleFireQuizQuestions();
    renderFireQuiz();
    if (window.StemLogger) window.StemLogger.syncQuizStructure(fireQuizQuestions);
  }
  if (!silentLog && window.StemLogger) {
    window.StemLogger.logEvent('sim_reset', 'fire_domain', 'running_or_burned', 'initial');
  }
}

function applyPreset(key, isInitialLoad = false) {
  const preset = PRESETS[key];
  if (!preset) return;
  const prevKey = activeFirePresetKey;
  activeFirePresetKey = key;
  if (typeof currentFireTab !== 'undefined' && currentFireTab === 'quiz') {
    window.switchFireTab('sim');
  }
  Object.assign(state, preset);
  syncInputsFromState();
  if (typeof syncAllStemRanges === 'function') syncAllStemRanges();
  document.querySelectorAll('.preset-btn').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.preset === key);
  });
  resetSimulation(true);
  if (!isInitialLoad && window.StemLogger) {
    window.StemLogger.logEvent('preset_load', 'fire_scenario', prevKey, key);
  }
}

/* ============================================================================
 * 7. HIỂN THỊ KHOA HỌC 2D (HTML5 CANVAS — TỔNG HỢP, NHIỆT ĐỘ, SINH KHỐI, ĐỊA HÌNH)
 * ============================================================================ */
const canvas2d = document.getElementById('canvas2d');
const ctx2d = canvas2d.getContext('2d');
const offCanvas = document.createElement('canvas');
offCanvas.width = NX;
offCanvas.height = NY;
const offCtx = offCanvas.getContext('2d');
const imgData2d = offCtx.createImageData(NX, NY);

const tmpRGB = [0, 0, 0];
const tmpThermalRGB = [0, 0, 0];

// Bảng ánh xạ màu đen – đỏ – cam – vàng – trắng cho nhiệt độ [300, 1450+] K (Zero-GC)
function thermalRGB(T, out = tmpThermalRGB) {
  const u = clamp((T - 300.0) / 1150.0, 0.0, 1.0);
  if (u < 0.087) {
    const s = u / 0.087;
    out[0] = 18 + s * 42;
    out[1] = 22 + s * 14;
    out[2] = 34 + s * 22;
  } else if (u < 0.30) {
    const s = (u - 0.087) / 0.213;
    out[0] = 60 + s * 150;
    out[1] = 36 - s * 16;
    out[2] = 56 - s * 46;
  } else if (u < 0.60) {
    const s = (u - 0.30) / 0.30;
    out[0] = 210 + s * 45;
    out[1] = 20 + s * 125;
    out[2] = 10 + s * 10;
  } else if (u < 0.85) {
    const s = (u - 0.60) / 0.25;
    out[0] = 255;
    out[1] = 145 + s * 95;
    out[2] = 20 + s * 95;
  } else {
    const s = (u - 0.85) / 0.15;
    out[0] = 255;
    out[1] = 240 + s * 15;
    out[2] = 115 + s * 135;
  }
  return out;
}

// Tính màu thực tế kết hợp địa hình, sinh khối, đường băng & ngọn lửa (dùng chung cho 2D và 3D)
function computeRealisticRGB(k, outRGB) {
  const th = theta[k];
  const T = th + TA;
  const Yk = Y[k];
  const isBreak = Y0[k] < 0.05;
  const shade = 0.86 + 0.16 * clamp(-dZdx[k] * 0.9 - dZdy[k] * 0.7, -1, 1);
  const n = soilNoise[k];

  let r;
  let g;
  let b;
  if (isBreak) {
    // Đất khoáng đường băng cản lửa
    r = (138 + n * 18) * shade;
    g = (124 + n * 16) * shade;
    b = (104 + n * 14) * shade;
  } else {
    // Nội suy mượt từ rừng thông xanh (Y=1) -> cháy xém nâu -> tro than đen (Y->0)
    const greenMix = clamp((Yk - 0.22) / 0.78, 0, 1);
    const fr = (38 + n * 20) * shade;
    const fg = (86 + n * 34) * shade;
    const fb = (44 + n * 14) * shade;
    const cr = (24 + n * 10) * shade;
    const cg = (22 + n * 9) * shade;
    const cb = (21 + n * 9) * shade;
    r = cr + (fr - cr) * greenMix;
    g = cg + (fg - cg) * greenMix;
    b = cb + (fb - cb) * greenMix;

    // Hiệu ứng lá úa xém khi bị gia nhiệt trước (340..430 K)
    if (T > 340 && Yk > 0.35) {
      const sc = Math.min(1, (T - 340) / 90);
      r += (125 - r) * sc * 0.65;
      g += (76 - g) * sc * 0.65;
      b += (30 - b) * sc * 0.65;
    }
  }

  // Phủ phát sáng nhiệt độ ngọn lửa khi T >= 390 K
  if (T >= 390) {
    const f = Math.min(1.0, (T - 390) / 220);
    thermalRGB(T, tmpThermalRGB);
    r = r * (1 - f) + tmpThermalRGB[0] * f;
    g = g * (1 - f) + tmpThermalRGB[1] * f;
    b = b * (1 - f) + tmpThermalRGB[2] * f;
  }

  outRGB[0] = clamp(r, 0, 255);
  outRGB[1] = clamp(g, 0, 255);
  outRGB[2] = clamp(b, 0, 255);
}

function render2D() {
  if (state.viewMode === '3d') return;
  const data = imgData2d.data;
  const mode = state.layer2d;
  const showC = state.showContours;

  let maxZ = 1.0;
  if (mode === 'topo') {
    for (let k = 0; k < NCELL; k++) {
      if (Z[k] > maxZ) maxZ = Z[k];
    }
  }

  for (let iy = 0; iy < NY; iy++) {
    const row = iy * NX;
    // Bắc (+y) ở phía trên bản đồ 2D
    const py = NY - 1 - iy;
    const pRow = py * NX;

    for (let ix = 0; ix < NX; ix++) {
      const k = row + ix;
      const p4 = (pRow + ix) * 4;
      let r;
      let g;
      let b;

      if (mode === 'realistic') {
        computeRealisticRGB(k, tmpRGB);
        r = tmpRGB[0];
        g = tmpRGB[1];
        b = tmpRGB[2];
      } else if (mode === 'temp') {
        thermalRGB(theta[k] + TA, tmpThermalRGB);
        r = tmpThermalRGB[0];
        g = tmpThermalRGB[1];
        b = tmpThermalRGB[2];
        // Viền đường đẳng nhiệt T_ign = 400 K màu xanh lơ sáng
        if (ix < NX - 1 && iy < NY - 1) {
          const hotC = theta[k] >= 100;
          if (hotC !== (theta[k + 1] >= 100) || hotC !== (theta[k + NX] >= 100)) {
            r = 56;
            g = 232;
            b = 255;
          }
        }
      } else if (mode === 'fuel') {
        if (Y0[k] < 0.05) {
          r = 128;
          g = 114;
          b = 96;
        } else {
          const yv = Y[k];
          r = 22 + (1 - yv) * 40;
          g = 26 + yv * 165;
          b = 28 + yv * 48;
          if (theta[k] >= 100) {
            r = 248;
            g = 113;
            b = 38;
          }
        }
      } else {
        // Chế độ địa hình Z & trường gió ảo
        const u = Z[k] / maxZ;
        const sh = 0.85 + 0.25 * clamp(-dZdx[k] - dZdy[k], -1, 1);
        r = (35 + u * 165) * sh;
        g = (85 + (1 - Math.abs(u - 0.45) * 1.4) * 90) * sh;
        b = (55 + (1 - u) * 75) * sh;
        if (theta[k] >= 100) {
          r = 250;
          g = 90;
          b = 35;
        }
      }

      // Vẽ đường đồng mức cao độ mỗi 4 m
      if (showC && ix < NX - 1 && iy < NY - 1) {
        const c0 = Math.floor(Z[k] / 4.0);
        if (c0 !== Math.floor(Z[k + 1] / 4.0) || c0 !== Math.floor(Z[k + NX] / 4.0)) {
          r = r * 0.72 + 220 * 0.28;
          g = g * 0.72 + 230 * 0.28;
          b = b * 0.72 + 240 * 0.28;
        }
      }

      data[p4] = r;
      data[p4 + 1] = g;
      data[p4 + 2] = b;
      data[p4 + 3] = 255;
    }
  }
  offCtx.putImageData(imgData2d, 0, 0);

  // Vẽ lên canvas hiển thị giữ đúng tỷ lệ hình học 180 : 120
  const cw = canvas2d.width;
  const ch = canvas2d.height;
  ctx2d.fillStyle = '#070a0f';
  ctx2d.fillRect(0, 0, cw, ch);

  const scale = Math.min(cw / NX, ch / NY);
  const drawW = NX * scale;
  const drawH = NY * scale;
  const offX = (cw - drawW) * 0.5;
  const offY = (ch - drawH) * 0.5;
  canvas2d._box = { offX, offY, drawW, drawH, scale };

  ctx2d.imageSmoothingEnabled = true;
  ctx2d.drawImage(offCanvas, offX, offY, drawW, drawH);

  // Đường trục cắt ngang y = 60 m (nét đứt mờ) đối chiếu với biểu đồ mặt cắt
  const yMidPx = offY + (1 - 60 / LY) * drawH;
  ctx2d.save();
  ctx2d.strokeStyle = 'rgba(255,255,255,0.18)';
  ctx2d.setLineDash([4, 4]);
  ctx2d.lineWidth = 1;
  ctx2d.beginPath();
  ctx2d.moveTo(offX, yMidPx);
  ctx2d.lineTo(offX + drawW, yMidPx);
  ctx2d.stroke();
  ctx2d.setLineDash([]);

  // Vẽ trường mũi tên gió + gió ảo địa hình trên bản đồ 2D
  if (state.showContours) {
    const rad = (state.windDirDeg * Math.PI) / 180.0;
    const U10x = state.U10 * Math.cos(rad);
    const U10y = state.U10 * Math.sin(rad);
    ctx2d.strokeStyle = mode === 'topo' ? 'rgba(255,255,255,0.72)' : 'rgba(147,197,253,0.42)';
    ctx2d.fillStyle = ctx2d.strokeStyle;
    ctx2d.lineWidth = 1.1;
    const step = 18;

    for (let iy = 12; iy < NY - 8; iy += step) {
      for (let ix = 12; ix < NX - 8; ix += step) {
        const k = iy * NX + ix;
        const vx = BETA_W * U10x + GAMMA_S * dZdx[k];
        const vy = BETA_W * U10y + GAMMA_S * dZdy[k];
        const mag = Math.hypot(vx, vy);
        if (mag < 0.02) continue;

        const px = offX + (ix / (NX - 1)) * drawW;
        const py = offY + (1 - iy / (NY - 1)) * drawH;
        const len = Math.min(18, 5 + mag * 22);
        const dxp = (vx / mag) * len;
        const dyp = -(vy / mag) * len; // Trục y màn hình ngược với hướng Bắc (+y)

        ctx2d.beginPath();
        ctx2d.moveTo(px, py);
        ctx2d.lineTo(px + dxp, py + dyp);
        ctx2d.stroke();

        const ang = Math.atan2(dyp, dxp);
        ctx2d.beginPath();
        ctx2d.moveTo(px + dxp, py + dyp);
        ctx2d.lineTo(px + dxp - 4.2 * Math.cos(ang - 0.5), py + dyp - 4.2 * Math.sin(ang - 0.5));
        ctx2d.lineTo(px + dxp - 4.2 * Math.cos(ang + 0.5), py + dyp - 4.2 * Math.sin(ang + 0.5));
        ctx2d.closePath();
        ctx2d.fill();
      }
    }
  }

  // Vẽ tàn lửa bay trên bản đồ 2D (quỹ đạo + hạt sáng)
  for (let i = 0; i < activeEmbers.length; i++) {
    const e = activeEmbers[i];
    const x1 = offX + (e.sx / LX) * drawW;
    const y1 = offY + (1 - e.sy / LY) * drawH;
    const xc = offX + (e.x / LX) * drawW;
    const yc = offY + (1 - e.y / LY) * drawH;

    ctx2d.strokeStyle = 'rgba(251,191,36,0.45)';
    ctx2d.lineWidth = 1;
    ctx2d.beginPath();
    ctx2d.moveTo(x1, y1);
    ctx2d.lineTo(xc, yc);
    ctx2d.stroke();

    ctx2d.fillStyle = '#fef08a';
    ctx2d.beginPath();
    ctx2d.arc(xc, yc, 2.6, 0, Math.PI * 2);
    ctx2d.fill();
  }

  // Viền khung bản đồ + thước tỉ lệ 30 m
  ctx2d.strokeStyle = 'rgba(148,163,184,0.35)';
  ctx2d.lineWidth = 1;
  ctx2d.strokeRect(offX, offY, drawW, drawH);

  const barPx = 30 * scale;
  const bx = offX + 10;
  const by = offY + drawH - 12;
  ctx2d.strokeStyle = '#e2e8f0';
  ctx2d.lineWidth = 2;
  ctx2d.beginPath();
  ctx2d.moveTo(bx, by);
  ctx2d.lineTo(bx + barPx, by);
  ctx2d.moveTo(bx, by - 3);
  ctx2d.lineTo(bx, by + 3);
  ctx2d.moveTo(bx + barPx, by - 3);
  ctx2d.lineTo(bx + barPx, by + 3);
  ctx2d.stroke();

  ctx2d.fillStyle = '#e2e8f0';
  ctx2d.font = '10px monospace';
  ctx2d.fillText('30 m', bx + barPx * 0.5 - 12, by - 5);
  ctx2d.restore();
}

/* ============================================================================
 * 8. CẢNH QUAN 3D WEBGL (THREE.JS — ĐỊA HÌNH, RỪNG CÂY, LỬA, KHÓI, TÀN LỬA)
 * ============================================================================ */
const MAX_FLAMES = 2000;
const MAX_SMOKE = 1400;
const MAX_EMBERS_VIS = 140;

let threeReady = false;
let scene = null;
let camera = null;
let renderer = null;
let controls = null;
let terrainMesh = null;
let terrainGeo = null;
let fireLight = null;
let windArrowGroup = null;
let trunkMesh = null;
let canopyMesh = null;
let treeList = [];
let flamePoints = null;
let smokePoints = null;
let emberPoints = null;

let dummyObj = null;
let tmpCol3 = null;
let raycaster = null;
let pointerNDC = null;

const flames = [];
const smokes = [];
let frameCounter3D = 0;

function makeRadialTexture(stops) {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const g = c.getContext('2d');
  const grad = g.createRadialGradient(32, 32, 1, 32, 32, 31);
  for (const [off, col] of stops) {
    grad.addColorStop(off, col);
  }
  g.fillStyle = grad;
  g.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(c);
  tex.needsUpdate = true;
  return tex;
}

function initThree3D() {
  const container = document.getElementById('container3d');
  try {
    if (typeof THREE === 'undefined' || typeof THREE.OrbitControls === 'undefined') {
      throw new Error('Không tải được thư viện Three.js hoặc OrbitControls');
    }

    dummyObj = new THREE.Object3D();
    tmpCol3 = new THREE.Color();
    raycaster = new THREE.Raycaster();
    pointerNDC = new THREE.Vector2();

    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0b1220);
    scene.fog = new THREE.FogExp2(0x0b1220, 0.0024);

    const w = Math.max(100, container.clientWidth);
    const h = Math.max(100, container.clientHeight);
    camera = new THREE.PerspectiveCamera(44, w / h, 0.5, 900);
    camera.position.set(-28, 108, 136);

    renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(w, h);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    container.appendChild(renderer.domElement);

    controls = new THREE.OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.07;
    controls.maxPolarAngle = Math.PI * 0.485;
    controls.minDistance = 24;
    controls.maxDistance = 360;
    controls.target.set(0, 8, 0);
    controls.update();

    // Ánh sáng tự nhiên + nguồn sáng động từ vùng cháy
    const hemi = new THREE.HemisphereLight(0xa8c8ff, 0x263226, 0.78);
    scene.add(hemi);
    const sun = new THREE.DirectionalLight(0xfff1d6, 1.15);
    sun.position.set(85, 130, 65);
    scene.add(sun);

    fireLight = new THREE.PointLight(0xff6b1a, 0, 95, 1.5);
    scene.add(fireLight);

    // Lưới nền tham chiếu xung quanh địa hình
    const gridHelper = new THREE.GridHelper(260, 26, 0x1e293b, 0x131c2a);
    gridHelper.position.y = -0.3;
    scene.add(gridHelper);

    // Lưới địa hình khớp 1-1 với lưới SPDE 180 x 120
    terrainGeo = new THREE.PlaneGeometry(LX, LY, NX - 1, NY - 1);
    terrainGeo.rotateX(-Math.PI / 2);
    const colors = new Float32Array(NCELL * 3);
    terrainGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const terrainMat = new THREE.MeshLambertMaterial({
      vertexColors: true,
      side: THREE.DoubleSide
    });
    terrainMesh = new THREE.Mesh(terrainGeo, terrainMat);
    scene.add(terrainMesh);

    // Mũi tên chỉ hướng gió 3D nổi ở góc Tây–Nam
    windArrowGroup = new THREE.Group();
    const shaft = new THREE.Mesh(
      new THREE.CylinderGeometry(0.45, 0.45, 12, 8),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
    );
    shaft.rotation.z = -Math.PI / 2;
    shaft.position.x = 6;
    const head = new THREE.Mesh(
      new THREE.ConeGeometry(1.4, 3.6, 10),
      new THREE.MeshBasicMaterial({ color: 0x7dd3fc })
    );
    head.rotation.z = -Math.PI / 2;
    head.position.x = 13.5;
    windArrowGroup.add(shaft, head);
    windArrowGroup.position.set(-LX * 0.5 + 14, 28, LY * 0.5 - 12);
    scene.add(windArrowGroup);

    // Khởi tạo hệ hạt ngọn lửa, khói & tàn lửa 3D
    initParticles3D();

    // Hỗ trợ Shift + Click/Kéo trực tiếp trên địa hình 3D để dùng cọ
    setup3DPainting(renderer.domElement);

    threeReady = true;
    rebuildTerrainMesh3D();
    initTrees3D();
  } catch (err) {
    container.innerHTML = `<div class="webgl-fallback">
      Không thể khởi tạo WebGL 3D (${err.message}). Giao diện 2D và biểu đồ vẫn hoạt động đầy đủ.
    </div>`;
  }
}

function rebuildTerrainMesh3D() {
  if (!threeReady) return;
  const pos = terrainGeo.attributes.position;
  for (let iy = 0; iy < NY; iy++) {
    const vRow = (NY - 1 - iy) * NX;
    const gRow = iy * NX;
    for (let ix = 0; ix < NX; ix++) {
      pos.setY(vRow + ix, Z[gRow + ix]);
    }
  }
  pos.needsUpdate = true;
  terrainGeo.computeVertexNormals();
  updateTerrainColors3D();
}

function updateTerrainColors3D() {
  const col = terrainGeo.attributes.color;
  const arr = col.array;
  for (let iy = 0; iy < NY; iy++) {
    const vRow = (NY - 1 - iy) * NX;
    const gRow = iy * NX;
    for (let ix = 0; ix < NX; ix++) {
      computeRealisticRGB(gRow + ix, tmpRGB);
      const o = (vRow + ix) * 3;
      arr[o] = tmpRGB[0] / 255;
      arr[o + 1] = tmpRGB[1] / 255;
      arr[o + 2] = tmpRGB[2] / 255;
    }
  }
  col.needsUpdate = true;
}

// Tạo ~1.500 cây lá kim 3D đặt chính xác trên bề mặt Z(x, y)
function initTrees3D() {
  if (trunkMesh) {
    scene.remove(trunkMesh);
    trunkMesh.geometry.dispose();
    trunkMesh.material.dispose();
  }
  if (canopyMesh) {
    scene.remove(canopyMesh);
    canopyMesh.geometry.dispose();
    canopyMesh.material.dispose();
  }

  treeList = [];
  let seed = 1337;
  const randDet = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  const spacing = 3.6;
  for (let y = 3; y < LY - 3; y += spacing) {
    for (let x = 3; x < LX - 3; x += spacing) {
      const tx = x + (randDet() - 0.5) * 2.4;
      const ty = y + (randDet() - 0.5) * 2.4;
      const ix = clamp(Math.round(tx / DX), 0, NX - 1);
      const iy = clamp(Math.round(ty / DX), 0, NY - 1);
      treeList.push({
        x: tx,
        y: ty,
        ix,
        iy,
        k: iy * NX + ix,
        scale: 0.78 + randDet() * 0.52,
        rot: randDet() * Math.PI * 2,
        hueShift: (randDet() - 0.5) * 0.06
      });
    }
  }

  const count = treeList.length;
  const trunkGeo = new THREE.CylinderGeometry(0.18, 0.30, 2.0, 5);
  trunkGeo.translate(0, 1.0, 0);
  const trunkMat = new THREE.MeshLambertMaterial({ color: 0xffffff });
  trunkMesh = new THREE.InstancedMesh(trunkGeo, trunkMat, count);

  const canopyGeo = new THREE.ConeGeometry(1.45, 4.6, 6);
  canopyGeo.translate(0, 3.8, 0);
  const canopyMat = new THREE.MeshLambertMaterial({ color: 0xffffff });
  canopyMesh = new THREE.InstancedMesh(canopyGeo, canopyMat, count);

  // Cấp phát bộ đệm instanceColor ban đầu
  for (let i = 0; i < count; i++) {
    trunkMesh.setColorAt(i, tmpCol3.setRGB(0.30, 0.22, 0.14));
    canopyMesh.setColorAt(i, tmpCol3.setRGB(0.15, 0.36, 0.18));
  }
  scene.add(trunkMesh, canopyMesh);
  updateTreeVisuals(true);
}

function updateTreeVisuals(forceAll = false) {
  if (!trunkMesh || !canopyMesh) return;
  trunkMesh.visible = state.showTrees;
  canopyMesh.visible = state.showTrees;
  if (!state.showTrees && !forceAll) return;

  for (let i = 0; i < treeList.length; i++) {
    const tr = treeList[i];
    const k = tr.k;
    const isBreak = Y0[k] < 0.05;
    const wx = tr.x - LX * 0.5;
    const wz = LY * 0.5 - tr.y;
    const wy = Z[k];

    if (isBreak) {
      dummyObj.position.set(wx, -50, wz);
      dummyObj.scale.set(0, 0, 0);
      dummyObj.updateMatrix();
      trunkMesh.setMatrixAt(i, dummyObj.matrix);
      canopyMesh.setMatrixAt(i, dummyObj.matrix);
      continue;
    }

    const Yk = Y[k];
    const T = theta[k] + TA;

    // Thân cây đứng yên, chuyển sang màu than đen khi cháy xong
    dummyObj.position.set(wx, wy, wz);
    dummyObj.rotation.set(0, tr.rot, 0);
    const trunkS = tr.scale * (0.75 + 0.25 * Yk);
    dummyObj.scale.set(trunkS, trunkS, trunkS);
    dummyObj.updateMatrix();
    trunkMesh.setMatrixAt(i, dummyObj.matrix);

    if (T >= 480) {
      tmpCol3.setRGB(0.85, 0.30, 0.08);
    } else if (Yk < 0.5) {
      tmpCol3.setRGB(0.10, 0.09, 0.08);
    } else {
      tmpCol3.setRGB(0.32, 0.23, 0.14);
    }
    trunkMesh.setColorAt(i, tmpCol3);

    // Tán cây co lại khi sinh khối cạn kiệt và đổi màu theo nhiệt độ
    const canopyAlive = Math.max(0, (Yk - 0.14) / 0.86);
    if (canopyAlive < 0.04) {
      dummyObj.scale.set(0, 0, 0);
    } else {
      const cs = tr.scale * (0.35 + 0.65 * canopyAlive);
      dummyObj.scale.set(cs, cs, cs);
    }
    dummyObj.updateMatrix();
    canopyMesh.setMatrixAt(i, dummyObj.matrix);

    if (T >= 520) {
      const glow = Math.min(1, (T - 520) / 550);
      tmpCol3.setRGB(0.95, 0.30 + 0.55 * glow, 0.06 + 0.20 * glow);
    } else if (T >= 360) {
      const s = (T - 360) / 160;
      tmpCol3.setRGB(0.15 + s * 0.55, 0.36 - s * 0.08, 0.16 - s * 0.08);
    } else if (Yk < 0.75) {
      tmpCol3.setRGB(0.18, 0.16, 0.13);
    } else {
      tmpCol3.setRGB(0.14 + tr.hueShift * 0.4, 0.35 + tr.hueShift, 0.17 + tr.hueShift * 0.3);
    }
    canopyMesh.setColorAt(i, tmpCol3);
  }

  trunkMesh.instanceMatrix.needsUpdate = true;
  canopyMesh.instanceMatrix.needsUpdate = true;
  if (trunkMesh.instanceColor) trunkMesh.instanceColor.needsUpdate = true;
  if (canopyMesh.instanceColor) canopyMesh.instanceColor.needsUpdate = true;
}

function initParticles3D() {
  const flameTex = makeRadialTexture([
    [0.0, 'rgba(255,255,230,1)'],
    [0.25, 'rgba(255,175,45,0.92)'],
    [0.6, 'rgba(235,60,15,0.45)'],
    [1.0, 'rgba(120,10,0,0)']
  ]);
  const smokeTex = makeRadialTexture([
    [0.0, 'rgba(150,145,140,0.65)'],
    [0.5, 'rgba(95,92,90,0.32)'],
    [1.0, 'rgba(40,40,40,0)']
  ]);

  // 1. Ngọn lửa
  const fGeo = new THREE.BufferGeometry();
  fGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(MAX_FLAMES * 3), 3));
  fGeo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(MAX_FLAMES * 3), 3));
  flamePoints = new THREE.Points(fGeo, new THREE.PointsMaterial({
    size: 4.2,
    map: flameTex,
    vertexColors: true,
    transparent: true,
    opacity: 0.9,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    sizeAttenuation: true
  }));
  flamePoints.frustumCulled = false;
  scene.add(flamePoints);

  // 2. Chùm khói đẩy nổi
  const sGeo = new THREE.BufferGeometry();
  sGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(MAX_SMOKE * 3), 3));
  sGeo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(MAX_SMOKE * 3), 3));
  smokePoints = new THREE.Points(sGeo, new THREE.PointsMaterial({
    size: 7.5,
    map: smokeTex,
    vertexColors: true,
    transparent: true,
    opacity: 0.42,
    depthWrite: false,
    blending: THREE.NormalBlending,
    sizeAttenuation: true
  }));
  smokePoints.frustumCulled = false;
  scene.add(smokePoints);

  // 3. Tàn lửa bay đạn đạo
  const eGeo = new THREE.BufferGeometry();
  eGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(MAX_EMBERS_VIS * 3), 3));
  eGeo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(MAX_EMBERS_VIS * 3), 3));
  emberPoints = new THREE.Points(eGeo, new THREE.PointsMaterial({
    size: 3.0,
    map: flameTex,
    vertexColors: true,
    transparent: true,
    opacity: 1.0,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    sizeAttenuation: true
  }));
  emberPoints.frustumCulled = false;
  scene.add(emberPoints);

  resetParticles3D();
}

function resetParticles3D() {
  flames.length = 0;
  smokes.length = 0;
  for (let i = 0; i < MAX_FLAMES; i++) {
    flames.push({ life: 1, maxLife: 1, x: 0, y: -999, z: 0, vx: 0, vy: 0, vz: 0, T: 600 });
  }
  for (let i = 0; i < MAX_SMOKE; i++) {
    smokes.push({ life: 1, maxLife: 1, x: 0, y: -999, z: 0, vx: 0, vy: 0, vz: 0 });
  }
}

function updateParticles3D(dtVis) {
  flamePoints.visible = state.showParticles;
  smokePoints.visible = state.showParticles;
  emberPoints.visible = true;

  const rad = (state.windDirDeg * Math.PI) / 180.0;
  const wxWind = state.U10 * Math.cos(rad);
  const wzWind = -state.U10 * Math.sin(rad); // +y Bắc -> -z trong không gian Three.js

  if (state.showParticles) {
    // Cập nhật hạt ngọn lửa 3D
    const fPos = flamePoints.geometry.attributes.position.array;
    const fCol = flamePoints.geometry.attributes.color.array;
    const spawnBudget = Math.min(85, Math.ceil(state.hotCount * 0.14));
    let spawned = 0;

    for (let i = 0; i < MAX_FLAMES; i++) {
      const p = flames[i];
      p.life += dtVis;
      if (p.life >= p.maxLife) {
        if (state.hotCount > 0 && spawned < spawnBudget) {
          const k = hotList[Math.floor(Math.random() * state.hotCount)];
          const ix = k % NX;
          const iy = Math.floor(k / NX);
          const T = theta[k] + TA;
          p.x = (ix + (Math.random() - 0.5)) * DX - LX * 0.5;
          p.z = LY * 0.5 - (iy + (Math.random() - 0.5)) * DX;
          p.y = Z[k] + 0.6 + Math.random() * 1.2;
          const buoy = 4.5 + Math.min(10, (T - 550) * 0.012);
          p.vx = wxWind * 0.55 + (Math.random() - 0.5) * 2.2;
          p.vz = wzWind * 0.55 + (Math.random() - 0.5) * 2.2;
          p.vy = buoy * (0.7 + Math.random() * 0.6);
          p.life = 0;
          p.maxLife = 0.35 + Math.random() * 0.55;
          p.T = T;
          spawned++;
        } else {
          fPos[i * 3 + 1] = -999;
          continue;
        }
      }

      p.x += p.vx * dtVis;
      p.y += p.vy * dtVis;
      p.z += p.vz * dtVis;
      const age = p.life / p.maxLife;
      const fade = 1.0 - age;
      fPos[i * 3] = p.x;
      fPos[i * 3 + 1] = p.y;
      fPos[i * 3 + 2] = p.z;

      const hotBoost = Math.min(1, (p.T - 650) / 600);
      fCol[i * 3] = fade;
      fCol[i * 3 + 1] = fade * (0.32 + 0.58 * (1 - age) * (0.5 + 0.5 * hotBoost));
      fCol[i * 3 + 2] = fade * Math.max(0, (0.45 - age) * hotBoost);
    }
    flamePoints.geometry.attributes.position.needsUpdate = true;
    flamePoints.geometry.attributes.color.needsUpdate = true;

    // Cập nhật chùm khói 3D
    const sPos = smokePoints.geometry.attributes.position.array;
    const sCol = smokePoints.geometry.attributes.color.array;
    const smokeBudget = Math.min(28, Math.ceil(state.hotCount * 0.06));
    let sSpawned = 0;

    for (let i = 0; i < MAX_SMOKE; i++) {
      const p = smokes[i];
      p.life += dtVis;
      if (p.life >= p.maxLife) {
        if (state.hotCount > 0 && sSpawned < smokeBudget) {
          const k = hotList[Math.floor(Math.random() * state.hotCount)];
          const ix = k % NX;
          const iy = Math.floor(k / NX);
          p.x = (ix + (Math.random() - 0.5) * 2) * DX - LX * 0.5;
          p.z = LY * 0.5 - (iy + (Math.random() - 0.5) * 2) * DX;
          p.y = Z[k] + 4.5 + Math.random() * 2.5;
          p.vx = wxWind * 1.15 + (Math.random() - 0.5) * 2.0;
          p.vz = wzWind * 1.15 + (Math.random() - 0.5) * 2.0;
          p.vy = 5.5 + Math.random() * 4.5;
          p.life = 0;
          p.maxLife = 2.0 + Math.random() * 2.2;
          sSpawned++;
        } else {
          sPos[i * 3 + 1] = -999;
          continue;
        }
      }

      p.x += p.vx * dtVis;
      p.y += p.vy * dtVis;
      p.z += p.vz * dtVis;
      const age = p.life / p.maxLife;
      const g = (1.0 - age) * 0.55;
      sPos[i * 3] = p.x;
      sPos[i * 3 + 1] = p.y;
      sPos[i * 3 + 2] = p.z;
      sCol[i * 3] = g * 0.95;
      sCol[i * 3 + 1] = g * 0.92;
      sCol[i * 3 + 2] = g * 0.90;
    }
    smokePoints.geometry.attributes.position.needsUpdate = true;
    smokePoints.geometry.attributes.color.needsUpdate = true;
  }

  // Cập nhật các hạt tàn lửa bay đạn đạo 3D
  const ePos = emberPoints.geometry.attributes.position.array;
  const eCol = emberPoints.geometry.attributes.color.array;
  for (let i = 0; i < MAX_EMBERS_VIS; i++) {
    if (i < activeEmbers.length) {
      const e = activeEmbers[i];
      ePos[i * 3] = e.x - LX * 0.5;
      ePos[i * 3 + 1] = e.z;
      ePos[i * 3 + 2] = LY * 0.5 - e.y;
      eCol[i * 3] = 1.0;
      eCol[i * 3 + 1] = 0.78;
      eCol[i * 3 + 2] = 0.25;
    } else {
      ePos[i * 3 + 1] = -999;
    }
  }
  emberPoints.geometry.attributes.position.needsUpdate = true;
  emberPoints.geometry.attributes.color.needsUpdate = true;

  // Nguồn sáng ngọn lửa nhấp nháy theo trọng tâm vùng cháy
  if (state.hotCount > 0) {
    fireLight.position.set(
      state.hotCentroidX - LX * 0.5,
      state.hotCentroidZ + 12,
      LY * 0.5 - state.hotCentroidY
    );
    const flicker = 0.88 + Math.random() * 0.24;
    fireLight.intensity = Math.min(2.6, 0.65 + state.hotCount * 0.006) * flicker;
  } else {
    fireLight.intensity *= 0.88;
  }

  // Cập nhật mũi tên hướng gió 3D
  windArrowGroup.visible = state.U10 > 0.2;
  if (windArrowGroup.visible) {
    windArrowGroup.rotation.y = rad;
    const sc = 0.55 + Math.min(1.2, state.U10 / 8.0);
    windArrowGroup.scale.set(sc, 1, 1);
  }
}

function setup3DPainting(domEl) {
  let painting3D = false;

  function hitAndPaint(evt) {
    const rect = domEl.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    pointerNDC.x = ((evt.clientX - rect.left) / rect.width) * 2 - 1;
    pointerNDC.y = -((evt.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointerNDC, camera);
    const hits = raycaster.intersectObject(terrainMesh, false);
    if (hits.length > 0) {
      const pt = hits[0].point;
      const ix = clamp(Math.round((pt.x + LX * 0.5) / DX), 0, NX - 1);
      const iy = clamp(Math.round((LY * 0.5 - pt.z) / DX), 0, NY - 1);
      applyBrush(ix, iy, state.tool, state.brushRadius);
    }
  }

  domEl.addEventListener('pointerdown', (e) => {
    if (e.shiftKey && e.button === 0) {
      painting3D = true;
      controls.enabled = false;
      beginFireBrushStroke();
      hitAndPaint(e);
    }
  });
  domEl.addEventListener('pointermove', (e) => {
    if (painting3D) hitAndPaint(e);
  });
  window.addEventListener('pointerup', () => {
    if (painting3D) {
      painting3D = false;
      controls.enabled = true;
      endFireBrushStroke('3d');
    }
  });
}

function resetCamera3D() {
  if (!threeReady) return;
  camera.position.set(-28, 108, 136);
  controls.target.set(0, 8, 0);
  controls.update();
}

function setTopCamera3D() {
  if (!threeReady) return;
  camera.position.set(0, 215, 22);
  controls.target.set(0, 0, 0);
  controls.update();
}

function render3D(dtVis) {
  if (!threeReady || state.viewMode === '2d') return;
  updateTerrainColors3D();
  if (frameCounter3D % 2 === 0) updateTreeVisuals(false);
  updateParticles3D(dtVis);
  controls.update();
  renderer.render(scene, camera);
  frameCounter3D++;
}

/* ============================================================================
 * 9. BIỂU ĐỒ KHOA HỌC THỜI GIAN THỰC (Tmax(t) & MẶT CẮT TRỤC TÂM y = 60 m)
 * ============================================================================ */
const cTime = document.getElementById('chartTime');
const ctxTime = cTime.getContext('2d');
const cTran = document.getElementById('chartTransect');
const ctxTran = cTran.getContext('2d');

function renderCharts() {
  const palette = typeof getStemPlotColors === 'function'
    ? getStemPlotColors()
    : { grid: '#dfe3eb', muted: '#6c7587', accent: '#1d4ed8' };
  const pL = 36;
  const pR = 36;
  const pT = 8;
  const pB = 18;

  // --- A. Đồ thị thời gian Tmax(t) & Diện tích cháy ---
  const w1 = cTime.width;
  const h1 = cTime.height;
  ctxTime.clearRect(0, 0, w1, h1);
  const pw1 = Math.max(10, w1 - pL - pR);
  const ph1 = Math.max(10, h1 - pT - pB);

  ctxTime.strokeStyle = palette.grid;
  ctxTime.lineWidth = 1;
  ctxTime.beginPath();
  ctxTime.moveTo(pL, pT);
  ctxTime.lineTo(pL, pT + ph1);
  ctxTime.lineTo(pL + pw1, pT + ph1);
  ctxTime.stroke();

  // Đường ngưỡng bắt lửa T_ign = 400 K
  const yIgn = pT + ph1 - ((400 - 250) / 1450) * ph1;
  ctxTime.strokeStyle = 'rgba(148,163,184,0.5)';
  ctxTime.setLineDash([4, 3]);
  ctxTime.beginPath();
  ctxTime.moveTo(pL, yIgn);
  ctxTime.lineTo(pL + pw1, yIgn);
  ctxTime.stroke();
  ctxTime.setLineDash([]);

  const ts = state.timeSeries;
  if (ts.length >= 2) {
    const tMin = ts[0].t;
    const tSpan = Math.max(20, ts[ts.length - 1].t - tMin);
    let maxA = 500;
    for (let i = 0; i < ts.length; i++) {
      if (ts[i].area > maxA) maxA = ts[i].area;
    }

    // Diện tích cháy (xanh lam)
    ctxTime.strokeStyle = '#2563eb';
    ctxTime.lineWidth = 1.6;
    ctxTime.beginPath();
    for (let i = 0; i < ts.length; i++) {
      const x = pL + ((ts[i].t - tMin) / tSpan) * pw1;
      const y = pT + ph1 - (ts[i].area / (maxA * 1.1)) * ph1;
      if (i === 0) ctxTime.moveTo(x, y);
      else ctxTime.lineTo(x, y);
    }
    ctxTime.stroke();

    // Đỉnh nhiệt Tmax (cam)
    ctxTime.strokeStyle = '#ea580c';
    ctxTime.lineWidth = 2.0;
    ctxTime.beginPath();
    for (let i = 0; i < ts.length; i++) {
      const x = pL + ((ts[i].t - tMin) / tSpan) * pw1;
      const y = pT + ph1 - clamp((ts[i].Tmax - 250) / 1450, 0, 1) * ph1;
      if (i === 0) ctxTime.moveTo(x, y);
      else ctxTime.lineTo(x, y);
    }
    ctxTime.stroke();

    ctxTime.fillStyle = palette.muted;
    ctxTime.font = '9.5px monospace';
    ctxTime.fillText('1700', 4, pT + 7);
    ctxTime.fillText('400', 10, yIgn + 3);
    ctxTime.fillText(`${Math.round(ts[ts.length - 1].t)}s`, pL + pw1 - 24, h1 - 4);
    ctxTime.fillStyle = '#2563eb';
    ctxTime.fillText(`${Math.round(maxA)}`, pL + pw1 + 3, pT + 8);
  }

  // --- B. Mặt cắt không gian trục tâm y = 60 m ---
  const w2 = cTran.width;
  const h2 = cTran.height;
  ctxTran.clearRect(0, 0, w2, h2);
  const pw2 = Math.max(10, w2 - pL - pR);
  const ph2 = Math.max(10, h2 - pT - pB);

  const iyMid = Math.floor(NY / 2);
  const rowMid = iyMid * NX;

  // Tô vùng đường băng cản lửa (nếu có trên trục giữa)
  ctxTran.fillStyle = 'rgba(148,163,184,0.22)';
  for (let ix = 0; ix < NX; ix++) {
    if (Y0[rowMid + ix] < 0.05) {
      const x = pL + (ix / (NX - 1)) * pw2;
      ctxTran.fillRect(x, pT, Math.max(1.5, pw2 / NX), ph2);
    }
  }

  ctxTran.strokeStyle = palette.grid;
  ctxTran.lineWidth = 1;
  ctxTran.beginPath();
  ctxTran.moveTo(pL, pT);
  ctxTran.lineTo(pL, pT + ph2);
  ctxTran.lineTo(pL + pw2, pT + ph2);
  ctxTran.stroke();

  const yIgn2 = pT + ph2 - ((400 - 250) / 1450) * ph2;
  ctxTran.strokeStyle = 'rgba(148,163,184,0.45)';
  ctxTran.setLineDash([4, 3]);
  ctxTran.beginPath();
  ctxTran.moveTo(pL, yIgn2);
  ctxTran.lineTo(pL + pw2, yIgn2);
  ctxTran.stroke();
  ctxTran.setLineDash([]);

  // Đường sinh khối Y(x) (xanh lá)
  ctxTran.strokeStyle = '#16a34a';
  ctxTran.lineWidth = 1.6;
  ctxTran.beginPath();
  for (let ix = 0; ix < NX; ix++) {
    const x = pL + (ix / (NX - 1)) * pw2;
    const y = pT + ph2 - Y[rowMid + ix] * ph2;
    if (ix === 0) ctxTran.moveTo(x, y);
    else ctxTran.lineTo(x, y);
  }
  ctxTran.stroke();

  // Đường nhiệt độ T(x) (đỏ)
  ctxTran.strokeStyle = '#dc2626';
  ctxTran.lineWidth = 2.0;
  ctxTran.beginPath();
  for (let ix = 0; ix < NX; ix++) {
    const x = pL + (ix / (NX - 1)) * pw2;
    const T = theta[rowMid + ix] + TA;
    const y = pT + ph2 - clamp((T - 250) / 1450, 0, 1) * ph2;
    if (ix === 0) ctxTran.moveTo(x, y);
    else ctxTran.lineTo(x, y);
  }
  ctxTran.stroke();

  ctxTran.fillStyle = palette.muted;
  ctxTran.font = '9.5px monospace';
  ctxTran.fillText('1700', 4, pT + 7);
  ctxTran.fillText('400', 10, yIgn2 + 3);
  ctxTran.fillText('0m', pL, h2 - 4);
  ctxTran.fillText('179m', pL + pw2 - 24, h2 - 4);
  ctxTran.fillStyle = '#16a34a';
  ctxTran.fillText('100%', pL + pw2 + 3, pT + 8);
}

/* ============================================================================
 * 10. ĐỒNG BỘ GIAO DIỆN NGƯỜI DÙNG & SỰ KIỆN TƯƠNG TÁC
 * ============================================================================ */
function fmtVi(num, dec = 1) {
  return num.toFixed(dec).replace('.', ',');
}

function dirLabel(deg) {
  return `${deg}° (${WIND_DIR_NAMES[Math.round(deg / 45) % 8]})`;
}

function updateTelemetryUI() {
  document.getElementById('kpiTime').innerHTML = `${fmtVi(state.simTime, 1)}<span class="k-sub">s</span>`;

  const tEl = document.getElementById('kpiTmax');
  tEl.innerHTML = `${fmtVi(state.Tmax, 1)}<span class="k-sub">K</span>`;
  tEl.className = 'k-val ' + (state.Tmax >= 1100 ? 'badge-crit' : (state.Tmax >= 400 ? 'badge-warn' : ''));

  document.getElementById('kpiRos').innerHTML = `${fmtVi(state.rosHead, 3)}<span class="k-sub">m/s</span>`;
  document.getElementById('kpiArea').innerHTML = `${Math.round(state.burnedArea)}<span class="k-sub">m²</span>`;

  const ibEl = document.getElementById('kpiByram');
  const ibLvl = state.byramIB >= 7000
    ? 'Cháy tán!'
    : (state.byramIB >= 3500 ? 'Mạnh' : (state.byramIB >= 500 ? 'TB' : 'Thấp'));
  ibEl.innerHTML = `${Math.round(state.byramIB)}<span class="k-sub">${ibLvl}</span>`;
  ibEl.className = 'k-val ' + (state.byramIB >= 7000 ? 'badge-crit' : (state.byramIB >= 3500 ? 'badge-warn' : ''));

  const frReg = state.froudeFr > 1.0 ? 'Gió chi phối' : 'Đẩy nổi';
  document.getElementById('kpiFroude').innerHTML = `${fmtVi(state.froudeFr, 2)}<span class="k-sub">${frReg}</span>`;
  document.getElementById('kpiEmbers').textContent = `${state.embersLaunched} / ${state.spotIgnitions}`;

  const stabEl = document.getElementById('kpiStab');
  stabEl.textContent = `${fmtVi(state.lastCFL, 2)} / ${fmtVi(state.lastRdiff, 2)}`;
  stabEl.className = 'k-val ' + (state.lastCFL > 0.7 || state.lastRdiff > 0.45 ? 'badge-crit' : 'badge-ok');
}

function syncDerivedUI() {
  const etaM = etaRothermel(state.Mf);
  const hEff = H_BULK_DRY * etaM;
  const cpEff = CP0 + 0.25 * CPW * state.Mf;
  document.getElementById('derivedPhys').innerHTML =
    `ηM = <b>${fmtVi(etaM, 3)}</b> · Heff = <b>${Math.round(hEff)}</b> kJ/kg · cpeff = <b>${fmtVi(cpEff, 3)}</b>`;

  const sT = BASE_SIGMA_T * state.etaSigma;
  const sW = BASE_SIGMA_W * state.etaSigma;
  const dG = 0.5 * sW * sW;
  document.getElementById('derivedStoch').innerHTML =
    `σT=<b>${fmtVi(sT, 2)}</b> · σw=<b>${fmtVi(sW, 2)}</b> · Dgust=<b>${fmtVi(dG, 4)}</b> m²/s`;
}

function syncInputsFromState() {
  document.getElementById('selTerrain').value = state.terrainType;
  document.getElementById('slWind').value = state.U10;
  document.getElementById('valWind').textContent = `${fmtVi(state.U10, 1)} m/s`;
  document.getElementById('slWindDir').value = state.windDirDeg;
  document.getElementById('valWindDir').textContent = dirLabel(state.windDirDeg);
  document.getElementById('slMf').value = state.Mf * 100;
  document.getElementById('valMf').textContent = `${fmtVi(state.Mf * 100, 1)}%`;
  document.getElementById('slH').value = state.hLoss;
  document.getElementById('valH').textContent = `${fmtVi(state.hLoss, 1)} kW/(m³·K)`;
  document.getElementById('slEta').value = state.etaSigma;
  document.getElementById('valEta').textContent = fmtVi(state.etaSigma, 2);
  document.getElementById('chkSpot').checked = state.spottingOn;
  document.getElementById('slSpotRate').value = state.spotRate;
  document.getElementById('valSpotRate').textContent = `${fmtVi(state.spotRate, 3)} s⁻¹`;
  syncDerivedUI();
}

function resizeCanvases() {
  const r2 = canvas2d.parentElement.getBoundingClientRect();
  canvas2d.width = Math.max(100, Math.floor(r2.width));
  canvas2d.height = Math.max(100, Math.floor(r2.height));

  const rt = cTime.parentElement.getBoundingClientRect();
  cTime.width = Math.max(100, Math.floor(rt.width));
  cTime.height = Math.max(60, Math.floor(rt.height));

  const rx = cTran.parentElement.getBoundingClientRect();
  cTran.width = Math.max(100, Math.floor(rx.width));
  cTran.height = Math.max(60, Math.floor(rx.height));

  if (threeReady && state.viewMode !== '2d') {
    const c3 = document.getElementById('container3d');
    const w3 = Math.max(100, c3.clientWidth);
    const h3 = Math.max(100, c3.clientHeight);
    camera.aspect = w3 / h3;
    camera.updateProjectionMatrix();
    renderer.setSize(w3, h3);
  }
}

function toggleSimulationPlay(fromUser = false) {
  const btnPlay = document.getElementById('btnPlay');
  const badge = document.getElementById('statusBadge');
  const prev = state.running;
  state.running = !state.running;
  btnPlay.textContent = state.running ? 'Tạm dừng' : 'Tiếp tục';
  badge.textContent = state.running ? 'Đang chạy' : 'Tạm dừng';
  badge.className = state.running ? 'status-running' : 'status-paused';

  if (fromUser && window.StemLogger) {
    window.StemLogger.logEvent(state.running ? 'sim_run' : 'sim_pause', 'fire_spde', prev, state.running);
  }
}

function stepSimulationOnce() {
  const prevTime = Number(state.simTime.toFixed(3));
  if (state.running) toggleSimulationPlay(false);
  stepSPDE(DT_BASE);
  updateDiagnostics();
  updateTelemetryUI();
  render2D();
  render3D(0.03);
  renderCharts();
  if (window.StemLogger) {
    window.StemLogger.logEvent('sim_run', 'fire_single_step', prevTime, Number(state.simTime.toFixed(3)), {
      dt_s: DT_BASE
    });
  }
}

function setViewMode(mode) {
  if (state.viewMode === mode) return;
  const prev = state.viewMode;
  state.viewMode = mode;
  document.querySelectorAll('[data-view]').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.view === mode);
  });
  const vp = document.getElementById('viewports');
  vp.classList.remove('mode-2d', 'mode-3d');
  if (mode === '2d') vp.classList.add('mode-2d');
  if (mode === '3d') vp.classList.add('mode-3d');
  requestAnimationFrame(resizeCanvases);
  if (window.StemLogger) {
    window.StemLogger.logEvent('view_switch', 'viewport_layout', prev, mode);
  }
}

function selectTool(tool) {
  state.tool = tool;
  document.querySelectorAll('.tool-btn').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.tool === tool);
  });
  document.getElementById('pillTool2d').textContent = TOOL_LABELS[tool] || tool;
}

function bindUI() {
  document.getElementById('btnPlay').addEventListener('click', () => toggleSimulationPlay(true));
  document.getElementById('btnStep').addEventListener('click', stepSimulationOnce);
  document.getElementById('btnReset').addEventListener('click', () => resetSimulation(false));

  document.querySelectorAll('[data-view]').forEach((btn) => {
    btn.addEventListener('click', () => setViewMode(btn.dataset.view));
  });

  document.querySelectorAll('.preset-btn').forEach((btn) => {
    btn.addEventListener('click', () => applyPreset(btn.dataset.preset));
  });

  document.querySelectorAll('.tool-btn').forEach((btn) => {
    btn.addEventListener('click', () => selectTool(btn.dataset.tool));
  });

  document.getElementById('slSpeed').addEventListener('input', (e) => {
    state.speed = Number(e.target.value);
    document.getElementById('valSpeed').textContent = `${state.speed}× (${state.speed} s/s)`;
  });
  document.getElementById('slBrush').addEventListener('input', (e) => {
    state.brushRadius = Number(e.target.value);
    document.getElementById('valBrush').textContent = `${state.brushRadius} m`;
  });
  document.getElementById('selTerrain').addEventListener('change', (e) => {
    const prev = state.terrainType;
    state.terrainType = e.target.value;
    buildTerrain(state.terrainType);
    if (threeReady) {
      rebuildTerrainMesh3D();
      initTrees3D();
    }
    if (window.StemLogger && prev !== state.terrainType) {
      window.StemLogger.logEvent('param_change', 'terrain_type', prev, state.terrainType);
    }
  });
  document.getElementById('slWind').addEventListener('input', (e) => {
    state.U10 = Number(e.target.value);
    document.getElementById('valWind').textContent = `${fmtVi(state.U10, 1)} m/s`;
  });
  document.getElementById('slWindDir').addEventListener('input', (e) => {
    state.windDirDeg = Number(e.target.value);
    document.getElementById('valWindDir').textContent = dirLabel(state.windDirDeg);
  });
  document.getElementById('slMf').addEventListener('input', (e) => {
    state.Mf = Number(e.target.value) / 100.0;
    document.getElementById('valMf').textContent = `${fmtVi(state.Mf * 100, 1)}%`;
    syncDerivedUI();
  });
  document.getElementById('slH').addEventListener('input', (e) => {
    state.hLoss = Number(e.target.value);
    document.getElementById('valH').textContent = `${fmtVi(state.hLoss, 1)} kW/(m³·K)`;
  });
  document.getElementById('selScheme').addEventListener('change', (e) => {
    const prev = state.scheme;
    state.scheme = e.target.value;
    if (window.StemLogger && prev !== state.scheme) {
      window.StemLogger.logEvent('param_change', 'advection_scheme', prev, state.scheme);
    }
  });
  document.getElementById('slEta').addEventListener('input', (e) => {
    state.etaSigma = Number(e.target.value);
    document.getElementById('valEta').textContent = fmtVi(state.etaSigma, 2);
    syncDerivedUI();
  });
  document.getElementById('chkSpot').addEventListener('change', (e) => {
    const prev = state.spottingOn;
    state.spottingOn = e.target.checked;
    if (window.StemLogger && prev !== state.spottingOn) {
      window.StemLogger.logEvent('param_change', 'spotting_on', prev, state.spottingOn);
    }
  });
  document.getElementById('slSpotRate').addEventListener('input', (e) => {
    state.spotRate = Number(e.target.value);
    document.getElementById('valSpotRate').textContent = `${fmtVi(state.spotRate, 3)} s⁻¹`;
  });
  document.getElementById('selLayer2d').addEventListener('change', (e) => {
    const prev = state.layer2d;
    state.layer2d = e.target.value;
    if (window.StemLogger && prev !== state.layer2d) {
      window.StemLogger.logEvent('layer_toggle', 'layer_2d', prev, state.layer2d);
    }
  });
  document.getElementById('chkTrees').addEventListener('change', (e) => {
    const prev = state.showTrees;
    state.showTrees = e.target.checked;
    updateTreeVisuals(true);
    if (window.StemLogger && prev !== state.showTrees) {
      window.StemLogger.logEvent('layer_toggle', 'show_trees_3d', prev, state.showTrees);
    }
  });
  document.getElementById('chkParticles').addEventListener('change', (e) => {
    const prev = state.showParticles;
    state.showParticles = e.target.checked;
    if (window.StemLogger && prev !== state.showParticles) {
      window.StemLogger.logEvent('layer_toggle', 'show_particles_3d', prev, state.showParticles);
    }
  });
  document.getElementById('chkContours').addEventListener('change', (e) => {
    const prev = state.showContours;
    state.showContours = e.target.checked;
    if (window.StemLogger && prev !== state.showContours) {
      window.StemLogger.logEvent('layer_toggle', 'show_contours_2d', prev, state.showContours);
    }
  });

  document.getElementById('btnCamReset').addEventListener('click', resetCamera3D);
  document.getElementById('btnCamTop').addEventListener('click', setTopCamera3D);

  // Tương tác vẽ cọ & đo đạc thông số trên bản đồ 2D
  let down2d = false;
  function map2DCoords(evt) {
    const rect = canvas2d.getBoundingClientRect();
    const box = canvas2d._box;
    if (!box || rect.width <= 0 || rect.height <= 0) return null;
    const cx = (evt.clientX - rect.left) * (canvas2d.width / rect.width);
    const cy = (evt.clientY - rect.top) * (canvas2d.height / rect.height);
    const u = (cx - box.offX) / box.drawW;
    const v = (cy - box.offY) / box.drawH;
    if (u < 0 || u > 1 || v < 0 || v > 1) return null;
    return {
      ix: clamp(Math.round(u * (NX - 1)), 0, NX - 1),
      iy: clamp(Math.round((1 - v) * (NY - 1)), 0, NY - 1)
    };
  }

  canvas2d.addEventListener('pointerdown', (e) => {
    down2d = true;
    const p = map2DCoords(e);
    if (p) {
      beginFireBrushStroke(p.ix, p.iy);
      applyBrush(p.ix, p.iy, state.tool, state.brushRadius);
    } else {
      beginFireBrushStroke();
    }
  });

  canvas2d.addEventListener('pointermove', (e) => {
    const p = map2DCoords(e);
    if (!p) return;
    if (down2d) applyBrush(p.ix, p.iy, state.tool, state.brushRadius);
    const k = p.iy * NX + p.ix;
    const rad = (state.windDirDeg * Math.PI) / 180.0;
    const vx = BETA_W * state.U10 * Math.cos(rad) + GAMMA_S * dZdx[k];
    const vy = BETA_W * state.U10 * Math.sin(rad) + GAMMA_S * dZdy[k];
    document.getElementById('hover2d').textContent =
      `x=${p.ix}m, y=${p.iy}m | Z=${fmtVi(Z[k], 1)}m | T=${fmtVi(theta[k] + TA, 1)}K | Y=${fmtVi(Y[k], 2)} | |v|=${fmtVi(Math.hypot(vx, vy), 2)}m/s`;
  });

  window.addEventListener('pointerup', () => {
    if (down2d) {
      down2d = false;
      endFireBrushStroke('2d');
    }
  });
  window.addEventListener('resize', resizeCanvases);
  window.addEventListener('stem-theme-change', () => renderCharts());

  if (typeof ResizeObserver !== 'undefined') {
    const ro = new ResizeObserver(() => resizeCanvases());
    const vpEl = document.getElementById('viewports');
    const chartsEl = document.querySelector('.charts-strip');
    if (vpEl) ro.observe(vpEl);
    if (chartsEl) ro.observe(chartsEl);
  }
}

/* ============================================================================
 * 10B. BỘ 5 CÂU HỎI DỰ ĐOÁN POE (PREDICT – OBSERVE – EXPLAIN) & XÁO TRỘN ĐÁP ÁN
 * ============================================================================ */
const fireQuizQuestions = [
  {
    id: 1,
    topic: 'Gió & sườn dốc',
    question: 'Trên đồi dốc có gió thổi xuôi lên đỉnh, đám cháy rừng sẽ lan đi như thế nào so với trên đất phẳng lặng gió?',
    options: [
      'Lửa luôn cháy lan xuống chân đồi nhanh hơn vì than nóng lăn xuống thấp.',
      'Lửa leo nhanh lên phía đỉnh đồi theo chiều gió, kéo thành vệt dài thay vì lan tròn đều.',
      'Đám cháy vẫn mở rộng thành vòng tròn đều đặn quanh điểm châm lửa.',
      'Gió thổi mạnh làm đám cháy rừng tự tắt ngay tại chỗ.'
    ],
    correct: 1,
    explanation: 'Gió và luồng khí nóng bốc lên nghiêng về phía sườn cao làm sấy nóng thảm cây phía trước nhanh hơn. Kiểm chứng: So sánh tình huống "Lặng gió" (lan tròn đều) với "Gió & Đồi dốc" trên bản đồ.'
  },
  {
    id: 2,
    topic: 'Độ ẩm lá cây & cành củi',
    question: 'Khi kéo thanh "Độ ẩm lá khô & cành củi" lên mức cao (khoảng 25–30%, như rừng sau mưa), đám cháy diễn biến ra sao?',
    options: [
      'Lửa bốc cao và lan nhanh gấp đôi vì hơi nước đẩy nhiệt đi xa.',
      'Độ ẩm chỉ làm đổi màu khói chứ không ảnh hưởng đến tốc độ cháy.',
      'Nhiệt độ giảm dần dưới ngưỡng bén lửa rồi đám cháy tự tắt, chỉ cháy xém một vùng nhỏ.',
      'Toàn bộ khu rừng bắt lửa đồng loạt cùng một lúc.'
    ],
    correct: 2,
    explanation: 'Nước trong lá và củi ẩm thu nhiều nhiệt để bay hơi khiến cây kế bên không đủ nóng để bén lửa tiếp. Kiểm chứng: Chọn tình huống "Rừng ẩm khó cháy" hoặc kéo thanh Độ ẩm lên trên 26% và xem đồ thị nhiệt độ hạ xuống.'
  },
  {
    id: 3,
    topic: 'Băng cản lửa & tàn lửa bay',
    question: 'Phía trước đám cháy đã có một dải đất trống (băng cản lửa), nhưng trời gió lớn và có tàn lửa bay. Điều gì dễ xảy ra?',
    options: [
      'Gió cuốn tàn lửa bay vượt qua dải đất trống và châm ra đốm cháy mới ở rừng phía bên kia.',
      'Đám cháy luôn dừng lại hoàn toàn trước dải đất trống dù gió mạnh đến đâu.',
      'Ngọn lửa tự động quay ngược lại chạy về phía ngược gió.',
      'Dải đất trống không có cây vẫn bốc cháy mạnh hơn trong rừng.'
    ],
    correct: 0,
    explanation: 'Dải đất trống chặn được ngọn lửa bò sát đất, nhưng tàn than nóng nhẹ bị gió cuốn bay xa có thể rơi sang bờ rừng bên kia. Kiểm chứng: Chọn tình huống "Băng cản lửa 9 m", chạy thử khi bật và khi tắt ô "Có tàn lửa bay theo gió".'
  },
  {
    id: 4,
    topic: 'Địa hình hẻm núi',
    question: 'Khi lửa cháy vào khu vực hẻm núi chữ V có gió mạnh thổi dọc theo khe núi, tốc độ cháy thay đổi thế nào?',
    options: [
      'Hai vách núi che gió nên lửa cháy chậm và yếu hơn trên đất phẳng.',
      'Lửa chỉ cháy nhỏ dưới đáy khe chứ không lan lên hai sườn núi.',
      'Địa hình hẻm núi cho tốc độ cháy giống hệt mặt đất bằng phẳng.',
      'Gió hút dọc khe kết hợp hai sườn dốc làm lửa bùng lớn, leo nhanh lên hai bên sườn và tăng vọt diện tích cháy.'
    ],
    correct: 3,
    explanation: 'Hẻm núi chữ V vừa đón luồng gió lùa dọc khe vừa có hai sườn dốc đứng nung nóng lẫn nhau nên lửa lan rất nhanh. Kiểm chứng: Chọn tình huống "Hẻm núi gió mạnh" và quan sát chỉ số "Tốc độ lan" cùng khung cảnh 3D.'
  },
  {
    id: 5,
    topic: 'Chủ động khống chế đám cháy',
    question: 'Khi lửa đang lan theo chiều gió, dùng công cụ "Phun nước" hoặc tạo "Băng cản" ở vị trí nào giúp chặn lửa hiệu quả nhất?',
    options: [
      'Chỉ phun nước vào vùng tro đen phía sau nơi cây đã cháy hết.',
      'Đón đầu ngay phía trước mũi lửa đang tiến tới (phía cuối gió) để hạ nhiệt và cắt nguồn cây bắt lửa.',
      'Tạo băng cản ở góc bản đồ xa tít phía ngược gió, nơi lửa không lan tới.',
      'Dùng công cụ châm thêm nhiều đám lửa lớn sát bìa rừng chưa cháy.'
    ],
    correct: 1,
    explanation: 'Làm ướt hoặc phát quang thảm cây ngay trước hướng tiến của mũi lửa sẽ cắt đứt nguồn nhiên liệu tiếp theo; vùng tro đen phía sau đã hết cây nên không còn lan tiếp. Kiểm chứng: Chọn công cụ "Phun nước" hoặc "Băng cản" quét chặn trước đầu ngọn lửa trên bản đồ 2D.'
  }
];

let currentFireTab = 'sim';
let fireQuizAnswers = {};
let fireQuizNotes = {};
let fireQuizSubmitted = false;
let fireWasRunningBeforeQuiz = false;
let fireToastTimer = null;

function showFireToast(msg) {
  const el = document.getElementById('fireToast');
  if (!el) return;
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(fireToastTimer);
  fireToastTimer = setTimeout(() => {
    el.classList.remove('show');
  }, 2800);
}

function secureRandomInt(maxExclusive) {
  if (typeof window !== 'undefined' && window.crypto && window.crypto.getRandomValues) {
    const buf = new Uint32Array(1);
    window.crypto.getRandomValues(buf);
    return buf[0] % maxExclusive;
  }
  return Math.floor(Math.random() * maxExclusive);
}

function shuffleInPlace(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = secureRandomInt(i + 1);
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  return arr;
}

let lastFireQuizKeySignature = '';

function shuffleFireQuizQuestions() {
  fireQuizQuestions.forEach((q) => {
    if (!q._baseOptions) {
      q._baseOptions = q.options.slice();
      q._baseCorrect = q.correct;
    }
  });

  // Đảm bảo cả 4 vị trí A, B, C, D đều xuất hiện ngẫu nhiên trong 5 câu hỏi
  // (3 chữ cái xuất hiện 1 lần, 1 chữ cái ngẫu nhiên xuất hiện 2 lần)
  let targetSlots = [0, 1, 2, 3, secureRandomInt(4)];
  for (let attempt = 0; attempt < 12; attempt++) {
    targetSlots = shuffleInPlace([0, 1, 2, 3, secureRandomInt(4)]);
    const sig = targetSlots.join(',');
    if (sig !== lastFireQuizKeySignature) {
      lastFireQuizKeySignature = sig;
      break;
    }
  }

  fireQuizQuestions.forEach((q, qIdx) => {
    const targetCorrectIdx = targetSlots[qIdx];
    const distractorOrigIndices = [0, 1, 2, 3].filter((idx) => idx !== q._baseCorrect);
    shuffleInPlace(distractorOrigIndices);

    const optionOrder = new Array(4);
    let dIdx = 0;
    for (let slot = 0; slot < 4; slot++) {
      if (slot === targetCorrectIdx) {
        optionOrder[slot] = q._baseCorrect;
      } else {
        optionOrder[slot] = distractorOrigIndices[dIdx++];
      }
    }
    q._optionOrder = optionOrder;
    q.options = optionOrder.map((origIdx) => q._baseOptions[origIdx]);
    q.correct = targetCorrectIdx;
  });
}

function updateFireQuizProgress() {
  const count = Object.keys(fireQuizAnswers).length;
  const countEl = document.getElementById('fireQuizAnsweredCount');
  const barEl = document.getElementById('fireQuizProgressBar');
  const topBadge = document.getElementById('fireQuizBadgeCounter');
  const sideBadge = document.getElementById('fireSidebarQuizBadge');
  if (countEl) countEl.textContent = String(count);
  if (barEl) barEl.style.width = `${(count / 5) * 100}%`;
  if (topBadge) topBadge.textContent = `${count}/5`;
  if (sideBadge) sideBadge.textContent = `${count}/5`;
}

function renderFireQuiz() {
  const container = document.getElementById('fireQuizCardsList');
  if (!container) return;

  const letters = ['A', 'B', 'C', 'D'];
  let html = '';

  fireQuizQuestions.forEach((q) => {
    let optsHtml = '';
    q.options.forEach((optText, idx) => {
      const isSelected = fireQuizAnswers[q.id] === idx;
      let cls = '';
      if (fireQuizSubmitted) {
        if (idx === q.correct) cls = 'correct';
        else if (isSelected && idx !== q.correct) cls = 'incorrect';
      } else if (isSelected) {
        cls = 'selected';
      }

      optsHtml += `
        <div class="ds-quiz-opt ${cls}" onclick="window.selectFireQuizOption(${q.id}, ${idx})">
          <div class="ds-opt-letter">${letters[idx]}</div>
          <div>${optText}</div>
        </div>
      `;
    });

    let statusHtml = '';
    if (fireQuizSubmitted) {
      if (fireQuizAnswers[q.id] === q.correct) {
        statusHtml = '<span class="ds-badge ds-badge-success">Đúng</span>';
      } else if (fireQuizAnswers[q.id] !== undefined) {
        statusHtml = '<span class="ds-badge ds-badge-danger">Chưa đúng</span>';
      } else {
        statusHtml = '<span class="ds-badge ds-badge-neutral">Chưa chọn</span>';
      }
    }

    const noteVal = (fireQuizNotes[q.id] || '').replace(/"/g, '&quot;');
    const expStyle = fireQuizSubmitted ? 'display:block;' : 'display:none;';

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
        <input type="text" value="${noteVal}"
          oninput="window.updateFireQuizNote(${q.id}, this.value)"
          placeholder="Ghi chú nhanh dự đoán của bạn trước khi chạy thử (không bắt buộc)..."
          class="ds-quiz-note" />
        <div class="ds-quiz-explain" style="${expStyle}">
          <b>Giải thích &amp; Kiểm chứng:</b> ${q.explanation}
        </div>
      </div>
    `;
  });

  container.innerHTML = html;
  updateFireQuizProgress();
}

window.selectFireQuizOption = function (qId, optIdx) {
  if (fireQuizSubmitted) return;
  fireQuizAnswers[qId] = optIdx;
  renderFireQuiz();

  const q = fireQuizQuestions.find((item) => item.id === qId);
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

window.updateFireQuizNote = function (qId, val) {
  fireQuizNotes[qId] = val;
  if (window.StemLogger) {
    window.StemLogger.recordQuizNote(qId, val);
  }
};

window.submitFireQuiz = function () {
  const count = Object.keys(fireQuizAnswers).length;
  if (count === 0) {
    showFireToast('Hãy chọn ít nhất 1 câu trả lời dự đoán trước khi nộp.');
    return;
  }

  fireQuizSubmitted = true;
  let score = 0;
  fireQuizQuestions.forEach((q) => {
    if (fireQuizAnswers[q.id] === q.correct) score++;
  });
  renderFireQuiz();

  const banner = document.getElementById('fireQuizScoreBanner');
  const icon = document.getElementById('fireQuizScoreIcon');
  const title = document.getElementById('fireQuizScoreTitle');
  const desc = document.getElementById('fireQuizScoreDesc');
  if (banner) {
    banner.classList.remove('hidden');
    if (icon) icon.textContent = `Kết quả: ${score}/5`;
    if (score >= 4) {
      title.textContent = `Rất tốt! Bạn dự đoán đúng ${score}/5 câu.`;
      desc.textContent = 'Hãy bấm sang Mô phỏng và thử từng tình huống mẫu bên cột trái để quan sát trực tiếp.';
    } else if (score >= 2) {
      title.textContent = `Bạn dự đoán đúng ${score}/5 câu.`;
      desc.textContent = 'Xem gợi ý kiểm chứng dưới mỗi câu rồi chạy mô phỏng 2D & 3D để đối chiếu kết quả.';
    } else {
      title.textContent = `Đã ghi nhận dự đoán (${score}/5 câu đúng).`;
      desc.textContent = 'Hãy đọc hướng dẫn kiểm chứng dưới mỗi câu và bấm chọn các tình huống mẫu để quan sát hiện tượng.';
    }
    const quizScroll = document.getElementById('fireQuizView');
    if (quizScroll) quizScroll.scrollTo({ top: 0, behavior: 'smooth' });
  }
  showFireToast(`Đã chấm phiếu dự đoán: ${score}/5 câu đúng.`);
  if (window.StemLogger) {
    window.StemLogger.recordQuizSubmit({
      score: score,
      totalQuestions: fireQuizQuestions.length
    });
  }
};

window.resetFireQuiz = function () {
  fireQuizAnswers = {};
  fireQuizNotes = {};
  fireQuizSubmitted = false;
  shuffleFireQuizQuestions();
  if (window.StemLogger) {
    window.StemLogger.recordQuizReset(fireQuizQuestions);
  }
  const banner = document.getElementById('fireQuizScoreBanner');
  if (banner) banner.classList.add('hidden');
  renderFireQuiz();
  const quizScroll = document.getElementById('fireQuizView');
  if (quizScroll) quizScroll.scrollTo({ top: 0, behavior: 'smooth' });
  showFireToast('Đã làm mới và xáo trộn lại thứ tự đáp án.');
};

window.switchFireTab = function (tab) {
  if (tab === currentFireTab) return;
  const prevTab = currentFireTab;
  currentFireTab = tab;

  const mainArea = document.getElementById('fireMainArea');
  const viewports = document.getElementById('viewports');
  const charts = document.getElementById('fireChartsStrip');
  const quizView = document.getElementById('fireQuizView');
  const btnSim = document.getElementById('tabBtnFireSim');
  const btnQuiz = document.getElementById('tabBtnFireQuiz');

  if (tab === 'quiz') {
    fireWasRunningBeforeQuiz = state.running;
    if (state.running) toggleSimulationPlay();
    if (mainArea) mainArea.classList.add('quiz-mode');
    if (viewports) viewports.classList.add('hidden');
    if (charts) charts.classList.add('hidden');
    if (quizView) quizView.classList.remove('hidden');
    if (btnSim) btnSim.classList.remove('active');
    if (btnQuiz) btnQuiz.classList.add('active');
    renderFireQuiz();
  } else {
    if (quizView) quizView.classList.add('hidden');
    if (viewports) viewports.classList.remove('hidden');
    if (charts) charts.classList.remove('hidden');
    if (mainArea) mainArea.classList.remove('quiz-mode');
    if (btnQuiz) btnQuiz.classList.remove('active');
    if (btnSim) btnSim.classList.add('active');
    resizeCanvases();
    setTimeout(resizeCanvases, 60);
    if (fireWasRunningBeforeQuiz && !state.running) {
      toggleSimulationPlay(false);
    }
  }

  if (window.StemLogger) {
    window.StemLogger.logEvent('view_switch', 'main_tab', prevTab, tab);
  }
};

/* ============================================================================
 * 11. VÒNG LẶP MÔ PHỎNG CHÍNH (60 FPS) & KHỞI CHẠY
 * ============================================================================ */
let lastFrameTs = performance.now();
let simAccum = 0;
let uiTimer = 0;

function animate(now) {
  requestAnimationFrame(animate);
  const dtReal = Math.min(0.05, (now - lastFrameTs) / 1000.0);
  lastFrameTs = now;
  if (state.running && currentFireTab === 'sim' && window.StemLogger) {
    window.StemLogger.tickFrame(dtReal);
  }

  if (state.running) {
    simAccum += dtReal * state.speed;
    let subSteps = 0;
    while (simAccum >= DT_BASE && subSteps < 6) {
      stepSPDE(DT_BASE);
      simAccum -= DT_BASE;
      subSteps++;
    }
    if (subSteps === 6 && simAccum > DT_BASE * 2) {
      simAccum = 0;
    }
  }

  render2D();
  render3D(dtReal * (state.running ? Math.min(2.2, 0.5 + state.speed * 0.15) : 0.2));

  uiTimer += dtReal;
  if (uiTimer >= 0.12) {
    updateTelemetryUI();
    renderCharts();
    uiTimer = 0;
  }
}

function toggleFireSidebar() {
  const shell = document.getElementById('fireAppShell');
  const btn = document.getElementById('btnToggleFireSidebar');
  if (!shell) return;
  const collapsed = shell.classList.toggle('sidebar-collapsed');
  if (btn) btn.classList.toggle('active', collapsed);
  resizeCanvases();
  setTimeout(resizeCanvases, 100);
}

// Khởi chạy toàn bộ ứng dụng
shuffleFireQuizQuestions();
renderFireQuiz();
initKL2D();
bindUI();
initThree3D();
resizeCanvases();
applyPreset('kb2', true);

if (window.StemLogger) {
  window.StemLogger.init({
    simId: 'fire',
    independentVars: [
      'terrain_type',
      'wind_u10',
      'wind_dir_deg',
      'fuel_moisture_mf',
      'heat_loss_h',
      'gust_noise_eta',
      'spotting_on',
      'spot_rate',
      'advection_scheme'
    ],
    quizTotal: fireQuizQuestions.length,
    isSimActive: () => currentFireTab === 'sim' && state.running,
    getParams: () => ({
      scenario: activeFirePresetKey,
      terrain_type: state.terrainType,
      wind_u10: Number(state.U10.toFixed(2)),
      wind_dir_deg: Math.round(state.windDirDeg),
      fuel_moisture_mf: Number(state.Mf.toFixed(4)),
      heat_loss_h: Number(state.hLoss.toFixed(2)),
      gust_noise_eta: Number(state.etaSigma.toFixed(3)),
      spotting_on: Boolean(state.spottingOn),
      spot_rate: Number(state.spotRate.toFixed(4)),
      advection_scheme: state.scheme,
      playback_speed: state.speed,
      brush_radius_m: state.brushRadius,
      active_tool: state.tool,
      view_mode: state.viewMode,
      layer_2d: state.layer2d
    }),
    getKpi: () => ({
      running: Boolean(state.running),
      sim_time_s: Number(state.simTime.toFixed(2)),
      t_max_k: Number(state.Tmax.toFixed(1)),
      burned_area_m2: Math.round(state.burnedArea),
      ros_head_ms: Number(state.rosHead.toFixed(4)),
      byram_ib_kwm: Math.round(state.byramIB),
      froude_number: Number(state.froudeFr.toFixed(3)),
      embers_launched: state.embersLaunched,
      spot_ignitions: state.spotIgnitions
    })
  });

  window.StemLogger.syncQuizStructure(fireQuizQuestions);

  window.StemLogger.bindRangeSlider('slWind', {
    target: 'wind_u10',
    parse: (v) => Number(parseFloat(v).toFixed(1))
  });
  window.StemLogger.bindRangeSlider('slWindDir', {
    target: 'wind_dir_deg',
    parse: (v) => Math.round(parseFloat(v))
  });
  window.StemLogger.bindRangeSlider('slMf', {
    target: 'fuel_moisture_pct',
    parse: (v) => Number(parseFloat(v).toFixed(1))
  });
  window.StemLogger.bindRangeSlider('slH', {
    target: 'heat_loss_h',
    parse: (v) => Number(parseFloat(v).toFixed(1))
  });
  window.StemLogger.bindRangeSlider('slEta', {
    target: 'gust_noise_eta',
    parse: (v) => Number(parseFloat(v).toFixed(2))
  });
  window.StemLogger.bindRangeSlider('slSpotRate', {
    target: 'spot_rate',
    parse: (v) => Number(parseFloat(v).toFixed(3))
  });
  window.StemLogger.bindRangeSlider('slSpeed', {
    target: 'playback_speed',
    parse: (v) => parseInt(v, 10)
  });
  window.StemLogger.bindRangeSlider('slBrush', {
    target: 'brush_radius_m',
    parse: (v) => parseInt(v, 10)
  });
}

requestAnimationFrame(animate);


Object.assign(window, {
  clamp,
  randn,
  initKL2D,
  sampleKL2D,
  etaRothermel,
  buildTerrain,
  minmod,
  stepSPDE,
  depositEmberHeat,
  updateDiagnostics,
  beginFireBrushStroke,
  endFireBrushStroke,
  applyBrush,
  addGaussianIgnition,
  addFirebreakStrip,
  resetSimulation,
  applyPreset,
  thermalRGB,
  computeRealisticRGB,
  render2D,
  makeRadialTexture,
  initThree3D,
  rebuildTerrainMesh3D,
  updateTerrainColors3D,
  initTrees3D,
  updateTreeVisuals,
  initParticles3D,
  resetParticles3D,
  updateParticles3D,
  setup3DPainting,
  resetCamera3D,
  setTopCamera3D,
  render3D,
  renderCharts,
  fmtVi,
  dirLabel,
  updateTelemetryUI,
  syncDerivedUI,
  syncInputsFromState,
  resizeCanvases,
  toggleSimulationPlay,
  stepSimulationOnce,
  setViewMode,
  selectTool,
  bindUI,
  showFireToast,
  secureRandomInt,
  shuffleInPlace,
  shuffleFireQuizQuestions,
  updateFireQuizProgress,
  renderFireQuiz,
  animate,
  toggleFireSidebar
});
