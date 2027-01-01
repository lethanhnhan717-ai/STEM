(() => {
  const NX = 120, NY = 80, N = NX * NY, DX = 40.0, CELL_AREA = DX * DX;
  const RHO_OIL = 870.0, C_ANDRADE = 5000.0, T_REF_K = 293.15;
  const ALPHA_WIND = 0.03, ALPHA_ICE = 0.02, THETA_ICE_DEG = 28.0;
  const BETA_DEBRIS_DRAG = 5.0, M_MAX_SHORE = 260.0;

  const OIL_PRESETS = {
    diesel: { evap: 1.05e-5, disp: 1.8e-6 },
    medium: { evap: 2.0e-6,  disp: 5.0e-7 },
    hfo:    { evap: 3.2e-7,  disp: 8.7e-8 }
  };

  let u = new Float32Array(N), uNext = new Float32Array(N), du = new Float32Array(N);
  let uShore = new Float32Array(N), dShore = new Float32Array(N), qSorb = new Float32Array(N);
  let solidMask = new Uint8Array(N), hullMask = new Uint8Array(N);
  let debrisPhi = new Float32Array(N), iceConc = new Float32Array(N), islandRamp = new Float32Array(N);
  let phiPot = new Float32Array(N);
  let vxBase = new Float32Array(NY * (NX + 1)), vyBase = new Float32Array((NY + 1) * NX);
  let vxFace = new Float32Array(NY * (NX + 1)), vyFace = new Float32Array((NY + 1) * NX);
  let dEffCell = new Float32Array(N), lamPropCell = new Float32Array(N);
  let psiNoise = new Float32Array((NY + 1) * (NX + 1));
  let ships = [], iceFloes = [], drifters = [];

  const st = {
    paused: false, viewMode: '2d', tool: 'spill', scenario: 'open', shoreBC: 'robin',
    curX: 0.45, curY: 0.08, windX: 4.0, windY: 0.5, coriolis: true,
    D0: 10.0, turb: 0.0, tempC: 20.0, debrisPhiVal: 0.60, oilType: 'medium', shipLeak: false,
    simTime: 0, spillStartTime: 0, r0Initial: 150.0,
    totalInjectedKg: 0, totalSeepedKg: 0, totalDecayedKg: 0, totalOutflowKg: 0,
    buoyI: 52, buoyJ: 42, flowDirty: true, camYaw: -0.58, camPitch: 0.72,
    vMaxAbs: 0.6, nSubLast: 2, buoyHist: [], buoyAvg: []
  };

  const offCanvas = document.createElement('canvas');
  offCanvas.width = NX; offCanvas.height = NY;
  const offCtx = offCanvas.getContext('2d');
  const offImg = offCtx.createImageData(NX, NY);
  const offBuf32 = new Uint32Array(offImg.data.buffer);
  const simCanvas = document.getElementById('simCanvas'), ctx = simCanvas.getContext('2d');
  const chartCanvas = document.getElementById('chartCanvas'), chartCtx = chartCanvas.getContext('2d');

  function getWindDrift() {
    const ux = st.windX, uy = st.windY, spd = Math.hypot(ux, uy);
    const thetaDeg = (st.coriolis && spd > 0.05) ? 25.0 * Math.exp(-(spd * spd * spd) / 1184.75) : 0;
    const rad = thetaDeg * Math.PI / 180, c = Math.cos(rad), s = Math.sin(rad);
    return { wx: ALPHA_WIND * (ux * c - uy * s), wy: ALPHA_WIND * (ux * s + uy * c), thetaDeg };
  }
  function getIceDrift() {
    const rad = THETA_ICE_DEG * Math.PI / 180, c = Math.cos(rad), s = Math.sin(rad);
    return { ix: st.curX + ALPHA_ICE * (st.windX * c - st.windY * s), iy: st.curY + ALPHA_ICE * (st.windX * s + st.windY * c) };
  }
  function getAndradeViscRatio() { return Math.exp(C_ANDRADE * (1.0 / (st.tempC + 273.15) - 1.0 / T_REF_K)); }
  function iceWeight8030(A) { return A < 0.30 ? 0.0 : (A >= 0.80 ? 1.0 : (A - 0.30) / 0.50); }
  function packRGBA(r, g, b, a) { return ((a & 255) << 24) | ((b & 255) << 16) | ((g & 255) << 8) | (r & 255); }

  function oilColorBAOAC(uKgM2, phase) {
    const hUm = (uKgM2 / RHO_OIL) * 1e6;
    if (hUm < 0.04) return 0;
    if (hUm < 0.30) return packRGBA(175, 205, 228, Math.round(45 + 75 * (hUm - 0.04) / 0.26));
    if (hUm < 5.0) {
      const t = Math.log10(hUm / 0.30) / Math.log10(5.0 / 0.30), w = t * 6.283 + phase;
      return packRGBA(Math.round(135 + 105 * Math.sin(w)), Math.round(130 + 95 * Math.sin(w + 2.09)), Math.round(160 + 85 * Math.sin(w + 4.18)), Math.round(135 + 60 * t));
    }
    if (hUm < 50.0) {
      const t = Math.log10(hUm / 5.0);
      return packRGBA(Math.round(165 - 55 * t), Math.round(115 - 45 * t), Math.round(72 - 38 * t), Math.round(195 + 35 * t));
    }
    if (hUm < 200.0) {
      const t = (hUm - 50.0) / 150.0;
      return packRGBA(Math.round(92 - 58 * t), Math.round(52 - 34 * t), Math.round(28 - 18 * t), 238);
    }
    return packRGBA(22, 16, 14, 250);
  }

  function classifyBAOAC(hUm) {
    if (hUm < 0.04) return { name: 'NƯỚC SẠCH', bg: '#1e293b', fg: '#94a3b8' };
    if (hUm < 0.30) return { name: 'CẤP 1: ÁNH BẠC', bg: 'rgba(148,163,184,0.28)', fg: '#f1f5f9' };
    if (hUm < 5.0)  return { name: 'CẤP 2: NGŨ SẮC', bg: 'rgba(192,132,252,0.32)', fg: '#f5d0fe' };
    if (hUm < 50.0) return { name: 'CẤP 3: ÁNH KIM', bg: 'rgba(217,119,6,0.35)', fg: '#fde68a' };
    if (hUm < 200.0)return { name: 'CẤP 4: DẦU GIÁN ĐOẠN', bg: 'rgba(124,45,18,0.65)', fg: '#fed7aa' };
    return { name: 'CẤP 5: DẦU ĐẶC', bg: 'rgba(15,10,10,0.92)', fg: '#fca5a5' };
  }

  function computeIslandRamp() {
    for (let k = 0; k < N; k++) islandRamp[k] = solidMask[k] ? 0.0 : 1.0;
    const tmp = new Float32Array(N);
    for (let p = 0; p < 3; p++) {
      for (let j = 1; j < NY - 1; j++) {
        const row = j * NX;
        for (let i = 1; i < NX - 1; i++) {
          const idx = row + i;
          tmp[idx] = solidMask[idx] ? 0 : Math.min(1.0, Math.min(islandRamp[idx-1], islandRamp[idx+1], islandRamp[idx-NX], islandRamp[idx+NX]) + 0.34);
        }
      }
      islandRamp.set(tmp);
    }
  }

  function solvePotentialFlow() {
    const wd = getWindDrift(), uInf = st.curX + wd.wx, vInf = st.curY + wd.wy;
    for (let j = 0; j < NY; j++) {
      const y = j * DX, row = j * NX;
      for (let i = 0; i < NX; i++) phiPot[row + i] = uInf * (i * DX) + vInf * y;
    }
    const omega = 1.72;
    for (let it = 0; it < 130; it++) {
      for (let col = 0; col < 2; col++) {
        for (let j = 1; j < NY - 1; j++) {
          const row = j * NX;
          for (let i = 1 + ((j + col) & 1); i < NX - 1; i += 2) {
            const idx = row + i;
            if (solidMask[idx]) continue;
            let sum = 0, cnt = 0;
            if (!solidMask[idx-1])  { sum += phiPot[idx-1]; cnt++; }
            if (!solidMask[idx+1])  { sum += phiPot[idx+1]; cnt++; }
            if (!solidMask[idx-NX]) { sum += phiPot[idx-NX]; cnt++; }
            if (!solidMask[idx+NX]) { sum += phiPot[idx+NX]; cnt++; }
            if (cnt > 0) phiPot[idx] = (1 - omega) * phiPot[idx] + omega * (sum / cnt);
          }
        }
      }
    }
    const sx = NX + 1;
    for (let j = 0; j < NY; j++) {
      const row = j * NX, fxRow = j * sx;
      vxBase[fxRow] = uInf; vxBase[fxRow + NX] = uInf;
      for (let i = 1; i < NX; i++) vxBase[fxRow + i] = (solidMask[row+i-1] || solidMask[row+i]) ? 0 : (phiPot[row+i] - phiPot[row+i-1]) / DX;
    }
    for (let i = 0; i < NX; i++) { vyBase[i] = vInf; vyBase[NY * NX + i] = vInf; }
    for (let j = 1; j < NY; j++) {
      const row = j * NX, prev = (j - 1) * NX;
      for (let i = 0; i < NX; i++) vyBase[row + i] = (solidMask[prev+i] || solidMask[row+i]) ? 0 : (phiPot[row+i] - phiPot[prev+i]) / DX;
    }
    computeIslandRamp();
    st.flowDirty = false;
  }

  function updateCurlNoiseField(tSec) {
    const amp = st.turb * 14.0, w = tSec * 0.0022, stride = NX + 1;
    for (let j = 0; j <= NY; j++) {
      const y = j * 0.16, row = j * stride, cj = Math.min(j, NY - 1);
      for (let i = 0; i <= NX; i++) {
        const x = i * 0.16, ci = Math.min(i, NX - 1), r = islandRamp[cj * NX + ci];
        psiNoise[row + i] = amp * r * (Math.sin(x * 1.1 + w) * Math.cos(y * 1.3 - w * 0.8) + 0.45 * Math.sin((x + y) * 2.1 - w * 1.6) * Math.cos((x - y) * 1.9 + w * 1.2));
      }
    }
  }

  function updateIceField(dt) {
    iceConc.fill(0);
    if (!iceFloes.length) return;
    const id = getIceDrift(), Lx = NX * DX, Ly = NY * DX;
    for (let f of iceFloes) {
      let nx = f.x + id.ix * dt, ny = f.y + id.iy * dt;
      if (nx > Lx + f.r) nx -= (Lx + 2 * f.r); else if (nx < -f.r) nx += (Lx + 2 * f.r);
      if (ny > Ly + f.r) ny -= (Ly + 2 * f.r); else if (ny < -f.r) ny += (Ly + 2 * f.r);
      const gi = Math.max(0, Math.min(NX - 1, Math.floor(nx / DX))), gj = Math.max(0, Math.min(NY - 1, Math.floor(ny / DX)));
      if (!solidMask[gj * NX + gi]) { f.x = nx; f.y = ny; }
      const i0 = Math.max(0, Math.floor((f.x - f.r * 1.25) / DX)), i1 = Math.min(NX - 1, Math.ceil((f.x + f.r * 1.25) / DX));
      const j0 = Math.max(0, Math.floor((f.y - f.r * 1.25) / DX)), j1 = Math.min(NY - 1, Math.ceil((f.y + f.r * 1.25) / DX));
      const invR2 = 1.0 / (f.r * f.r);
      for (let j = j0; j <= j1; j++) {
        const dy = (j + 0.5) * DX - f.y, row = j * NX;
        for (let i = i0; i <= i1; i++) {
          if (solidMask[row + i]) continue;
          const dx = (i + 0.5) * DX - f.x, d2 = (dx * dx + dy * dy) * invR2;
          if (d2 < 1.35) {
            const val = f.A * (d2 < 0.65 ? 1.0 : Math.max(0.0, 1.0 - (d2 - 0.65) / 0.70));
            if (val > iceConc[row + i]) iceConc[row + i] = val;
          }
        }
      }
    }
  }

  function updateShipsAndHullPushOut(dt) {
    hullMask.fill(0); lamPropCell.fill(0);
    if (!ships.length) return;
    const Lx = NX * DX, Ly = NY * DX;
    for (let s of ships) {
      const prevX = s.x, prevY = s.y;
      if (s.path && s.path.length >= 2) {
        const tg = s.path[s.wpIdx];
        if (Math.hypot(tg.x - s.x, tg.y - s.y) < s.speed * dt + 20) s.wpIdx = (s.wpIdx + 1) % s.path.length;
        const tx = s.path[s.wpIdx].x - s.x, ty = s.path[s.wpIdx].y - s.y, td = Math.max(1e-6, Math.hypot(tx, ty));
        s.vx = (tx / td) * s.speed; s.vy = (ty / td) * s.speed; s.angle = Math.atan2(s.vy, s.vx);
      }
      s.x += s.vx * dt; s.y += s.vy * dt;
      if (!s.path) {
        if (s.x > Lx + 160) s.x = -140; else if (s.x < -160) s.x = Lx + 140;
        if (s.y > Ly + 160) s.y = -140; else if (s.y < -160) s.y = Ly + 140;
      }
      const cosA = Math.cos(s.angle), sinA = Math.sin(s.angle), halfL = 0.5 * s.L, halfB = 0.5 * s.B, pad = Math.max(s.L, s.B) + 60;
      const i0 = Math.max(0, Math.floor((s.x - pad) / DX)), i1 = Math.min(NX - 1, Math.ceil((s.x + pad) / DX));
      const j0 = Math.max(0, Math.floor((s.y - pad) / DX)), j1 = Math.min(NY - 1, Math.ceil((s.y + pad) / DX));
      const swept = [];
      for (let j = j0; j <= j1; j++) {
        const wy = (j + 0.5) * DX - s.y, row = j * NX;
        for (let i = i0; i <= i1; i++) {
          if (solidMask[row + i]) continue;
          const wx = (i + 0.5) * DX - s.x, lx = wx * cosA + wy * sinA, ly = -wx * sinA + wy * cosA;
          if ((lx / halfL) * (lx / halfL) + (ly / halfB) * (ly / halfB) <= 1.0) {
            hullMask[row + i] = 1;
            if (u[row + i] > 0) swept.push(row + i);
          }
        }
      }
      for (let idx of swept) {
        const val = u[idx], ci = idx % NX, cj = (idx / NX) | 0, nbs = [];
        for (let d of [[-1,0],[1,0],[0,-1],[0,1],[-1,-1],[1,-1],[-1,1],[1,1]]) {
          const ni = ci + d[0], nj = cj + d[1];
          if (ni >= 0 && ni < NX && nj >= 0 && nj < NY) {
            const nIdx = nj * NX + ni;
            if (!solidMask[nIdx] && !hullMask[nIdx]) nbs.push(nIdx);
          }
        }
        if (nbs.length) {
          const share = val / nbs.length;
          for (let nIdx of nbs) u[nIdx] += share;
          u[idx] = 0;
        }
      }
      if (st.shipLeak || s.leaking) {
        const Q_leak = 26.0, samples = Math.max(1, Math.ceil(Math.hypot(s.x - prevX, s.y - prevY) / (0.5 * DX)));
        const massPerSample = (Q_leak * dt) / samples;
        for (let k = 0; k < samples; k++) {
          const f = (k + 0.5) / samples;
          const sx = prevX + (s.x - prevX) * f - cosA * halfL * 0.9, sy = prevY + (s.y - prevY) * f - sinA * halfL * 0.9;
          const si = Math.floor(sx / DX), sj = Math.floor(sy / DX);
          if (si >= 1 && si < NX - 1 && sj >= 1 && sj < NY - 1) {
            const idx = sj * NX + si;
            if (!solidMask[idx] && !hullMask[idx]) { u[idx] += massPerSample / CELL_AREA; st.totalInjectedKg += massPerSample; }
          }
        }
      }
    }
  }

  function vanLeer(r) { return r > 0 ? (2.0 * r) / (1.0 + r) : 0.0; }

  function stepPhysics(dtFrameSim) {
    if (st.flowDirty) solvePotentialFlow();
    const viscFactor = Math.pow(1.0 / getAndradeViscRatio(), 0.5);
    const oilP = OIL_PRESETS[st.oilType], idDrift = getIceDrift();
    updateCurlNoiseField(st.simTime);

    let vMaxEst = Math.hypot(st.curX + st.windX * 0.03, st.curY + st.windY * 0.03) * 2.8 + st.turb * 0.6 + 0.2;
    let dMaxEst = st.D0 + (ships.length ? 32.0 : 0.0);
    for (let s of ships) vMaxEst = Math.max(vMaxEst, s.speed * 1.2);
    const dtSafe = 0.42 / Math.max((vMaxEst / DX) * 2.0 + (4.0 * dMaxEst) / (DX * DX) + 0.008, 1e-6);
    const nSub = Math.max(1, Math.min(8, Math.ceil(dtFrameSim / dtSafe))), dt = dtFrameSim / nSub;
    st.nSubLast = nSub;

    const sx = NX + 1, rhoP = 1.2, qMax = 2.0, kAds = 8.0e-4, kDes = 5.0e-5;
    const kBeach = st.shoreBC === 'robin' ? 2.8e-3 : 0.0;
    const kRefloat = st.shoreBC === 'robin' ? 1.5e-5 : 0.0;
    const kSeep = st.shoreBC === 'robin' ? 4.0e-6 : 0.0;
    const invDx = 1.0 / DX;

    for (let sub = 0; sub < nSub; sub++) {
      st.simTime += dt;
      updateIceField(dt);
      updateShipsAndHullPushOut(dt);

      for (let k = 0; k < N; k++) {
        dEffCell[k] = (solidMask[k] || hullMask[k]) ? 0 : Math.max(0.12, st.D0 * Math.pow(debrisPhi[k], 1.5) * Math.pow(1.0 - iceConc[k], 1.5) * viscFactor);
      }
      for (let s of ships) {
        const cosA = Math.cos(s.angle), sinA = Math.sin(s.angle), halfL = 0.5 * s.L, wakeLen = 1350.0, dWakePeak = 0.095 * s.speed * s.B;
        const i0 = Math.max(0, Math.floor((s.x - wakeLen - s.L) / DX)), i1 = Math.min(NX - 1, Math.ceil((s.x + wakeLen + s.L) / DX));
        const j0 = Math.max(0, Math.floor((s.y - wakeLen - s.L) / DX)), j1 = Math.min(NY - 1, Math.ceil((s.y + wakeLen + s.L) / DX));
        for (let j = j0; j <= j1; j++) {
          const wy = (j + 0.5) * DX - s.y, row = j * NX;
          for (let i = i0; i <= i1; i++) {
            const idx = row + i;
            if (solidMask[idx] || hullMask[idx]) continue;
            const wx = (i + 0.5) * DX - s.x, lx = wx * cosA + wy * sinA, ly = -wx * sinA + wy * cosA, sB = -lx - halfL;
            if (sB > 0 && sB < wakeLen) {
              const sigW = 0.65 * s.B * Math.sqrt(1.0 + sB / 180.0);
              dEffCell[idx] += dWakePeak * Math.exp(-sB / 520.0) * Math.exp(-0.5 * ly * ly / (sigW * sigW));
              if (sB < 480.0) {
                const sigP = 0.75 * s.B;
                lamPropCell[idx] += 3.2e-3 * (s.speed / 6.0) * (s.speed / 6.0) * Math.exp(-sB / 190.0) * Math.exp(-0.5 * ly * ly / (sigP * sigP));
              }
            }
          }
        }
      }

      let vMaxFrame = 0.0;
      for (let j = 0; j < NY; j++) {
        const row = j * NX, fxRow = j * sx, p0 = j * sx, p1 = (j + 1) * sx;
        for (let i = 0; i <= NX; i++) {
          const lS = i > 0 ? (solidMask[row+i-1] || hullMask[row+i-1]) : false;
          const rS = i < NX ? (solidMask[row+i] || hullMask[row+i]) : false;
          if (lS || rS) { vxFace[fxRow + i] = 0; continue; }
          let vx = vxBase[fxRow + i] + (psiNoise[p1 + i] - psiNoise[p0 + i]) * invDx;
          const fxW = i * DX, fyW = (j + 0.5) * DX;
          for (let s of ships) {
            const dxS = fxW - s.x, dyS = fyW - s.y, r2 = dxS * dxS + dyS * dyS;
            if (r2 < 360000) {
              const rEff2 = 0.25 * s.L * s.B, d2 = Math.max(r2, rEff2), cA = Math.cos(s.angle), sA = Math.sin(s.angle);
              const lx = dxS * cA + dyS * sA, ly = -dxS * sA + dyS * cA;
              const uD = s.speed * rEff2 * (lx * lx - ly * ly) / (d2 * d2), vD = s.speed * rEff2 * (2 * lx * ly) / (d2 * d2);
              vx += uD * cA - vD * sA;
            }
          }
          const iL = Math.max(0, i - 1), iR = Math.min(NX - 1, i);
          const phiF = 0.5 * (debrisPhi[row + iL] + debrisPhi[row + iR]);
          if (phiF < 0.999) vx /= (1.0 + BETA_DEBRIS_DRAG * (1.0 - phiF));
          const AF = 0.5 * (iceConc[row + iL] + iceConc[row + iR]);
          if (AF > 0.30) { const ki = iceWeight8030(AF); vx = ki * idDrift.ix + (1 - ki) * vx; }
          vxFace[fxRow + i] = vx;
          if (Math.abs(vx) > vMaxFrame) vMaxFrame = Math.abs(vx);
        }
      }
      for (let j = 0; j <= NY; j++) {
        const row = j * NX, prev = (j - 1) * NX, pR = j * sx;
        for (let i = 0; i < NX; i++) {
          const tS = j > 0 ? (solidMask[prev+i] || hullMask[prev+i]) : false;
          const bS = j < NY ? (solidMask[row+i] || hullMask[row+i]) : false;
          if (tS || bS) { vyFace[j * NX + i] = 0; continue; }
          let vy = vyBase[j * NX + i] - (psiNoise[pR + i + 1] - psiNoise[pR + i]) * invDx;
          const fxW = (i + 0.5) * DX, fyW = j * DX;
          for (let s of ships) {
            const dxS = fxW - s.x, dyS = fyW - s.y, r2 = dxS * dxS + dyS * dyS;
            if (r2 < 360000) {
              const rEff2 = 0.25 * s.L * s.B, d2 = Math.max(r2, rEff2), cA = Math.cos(s.angle), sA = Math.sin(s.angle);
              const lx = dxS * cA + dyS * sA, ly = -dxS * sA + dyS * cA;
              const uD = s.speed * rEff2 * (lx * lx - ly * ly) / (d2 * d2), vD = s.speed * rEff2 * (2 * lx * ly) / (d2 * d2);
              vy += uD * sA + vD * cA;
            }
          }
          const jT = Math.max(0, j - 1), jB = Math.min(NY - 1, j);
          const phiF = 0.5 * (debrisPhi[jT * NX + i] + debrisPhi[jB * NX + i]);
          if (phiF < 0.999) vy /= (1.0 + BETA_DEBRIS_DRAG * (1.0 - phiF));
          const AF = 0.5 * (iceConc[jT * NX + i] + iceConc[jB * NX + i]);
          if (AF > 0.30) { const ki = iceWeight8030(AF); vy = ki * idDrift.iy + (1 - ki) * vy; }
          vyFace[j * NX + i] = vy;
          if (Math.abs(vy) > vMaxFrame) vMaxFrame = Math.abs(vy);
        }
      }
      st.vMaxAbs = vMaxFrame;

      du.fill(0); dShore.fill(0);
      for (let j = 0; j < NY; j++) {
        const row = j * NX, fxRow = j * sx;
        const vL = vxFace[fxRow];
        if (vL < 0 && !solidMask[row] && !hullMask[row]) { const f = -vL * u[row]; du[row] -= f * invDx; st.totalOutflowKg += f * DX * dt; }
        const vR = vxFace[fxRow + NX];
        if (vR > 0 && !solidMask[row+NX-1] && !hullMask[row+NX-1]) { const f = vR * u[row+NX-1]; du[row+NX-1] -= f * invDx; st.totalOutflowKg += f * DX * dt; }
        for (let i = 1; i < NX; i++) {
          const iL = row + i - 1, iR = row + i, sL = solidMask[iL], sR = solidMask[iR];
          if (sL || sR) {
            if (kBeach > 0 && sL !== sR) {
              const fI = sL ? iR : iL, shI = sL ? iL : iR;
              if (!hullMask[fI]) {
                const Ms = uShore[shI] * DX, cap = Math.max(0, 1 - Ms / M_MAX_SHORE);
                const rEx = (kBeach * cap * u[fI] - kRefloat * Ms) * invDx;
                du[fI] -= rEx; dShore[shI] += rEx;
              }
            }
            continue;
          }
          if (hullMask[iL] || hullMask[iR]) continue;
          const v = vxFace[fxRow + i], uL = u[iL], uR = u[iR];
          let uF = v >= 0 ? uL : uR;
          if (v >= 0 && i >= 2 && !solidMask[iL-1] && !hullMask[iL-1] && Math.abs(uR - uL) > 1e-11) uF = uL + 0.5 * vanLeer((uL - u[iL-1]) / (uR - uL)) * (uR - uL);
          else if (v < 0 && i <= NX - 2 && !solidMask[iR+1] && !hullMask[iR+1] && Math.abs(uL - uR) > 1e-11) uF = uR + 0.5 * vanLeer((uR - u[iR+1]) / (uL - uR)) * (uL - uR);
          const dF = (2 * dEffCell[iL] * dEffCell[iR]) / (dEffCell[iL] + dEffCell[iR] + 1e-9);
          const fl = v * uF - dF * (uR - uL) * invDx;
          du[iL] -= fl * invDx; du[iR] += fl * invDx;
        }
      }
      for (let i = 0; i < NX; i++) {
        const vT = vyFace[i];
        if (vT < 0 && !solidMask[i] && !hullMask[i]) { const f = -vT * u[i]; du[i] -= f * invDx; st.totalOutflowKg += f * DX * dt; }
        const bI = (NY - 1) * NX + i, vB = vyFace[NY * NX + i];
        if (vB > 0 && !solidMask[bI] && !hullMask[bI]) { const f = vB * u[bI]; du[bI] -= f * invDx; st.totalOutflowKg += f * DX * dt; }
      }
      for (let j = 1; j < NY; j++) {
        const rT = (j - 1) * NX, rB = j * NX;
        for (let i = 0; i < NX; i++) {
          const iT = rT + i, iB = rB + i, sT = solidMask[iT], sB = solidMask[iB];
          if (sT || sB) {
            if (kBeach > 0 && sT !== sB) {
              const fI = sT ? iB : iT, shI = sT ? iT : iB;
              if (!hullMask[fI]) {
                const Ms = uShore[shI] * DX, cap = Math.max(0, 1 - Ms / M_MAX_SHORE);
                const rEx = (kBeach * cap * u[fI] - kRefloat * Ms) * invDx;
                du[fI] -= rEx; dShore[shI] += rEx;
              }
            }
            continue;
          }
          if (hullMask[iT] || hullMask[iB]) continue;
          const v = vyFace[rB + i], uT = u[iT], uB = u[iB];
          let uF = v >= 0 ? uT : uB;
          if (v >= 0 && j >= 2 && !solidMask[iT-NX] && !hullMask[iT-NX] && Math.abs(uB - uT) > 1e-11) uF = uT + 0.5 * vanLeer((uT - u[iT-NX]) / (uB - uT)) * (uB - uT);
          else if (v < 0 && j <= NY - 2 && !solidMask[iB+NX] && !hullMask[iB+NX] && Math.abs(uT - uB) > 1e-11) uF = uB + 0.5 * vanLeer((uB - u[iB+NX]) / (uT - uB)) * (uT - uB);
          const dF = (2 * dEffCell[iT] * dEffCell[iB]) / (dEffCell[iT] + dEffCell[iB] + 1e-9);
          const fl = v * uF - dF * (uB - uT) * invDx;
          du[iT] -= fl * invDx; du[iB] += fl * invDx;
        }
      }

      const sigIto = st.turb * 0.0045 * Math.sqrt(dt);
      for (let k = 0; k < N; k++) {
        if (solidMask[k]) {
          if (kBeach > 0 || uShore[k] > 0) {
            const seep = kSeep * uShore[k];
            st.totalSeepedKg += seep * CELL_AREA * dt;
            uShore[k] = Math.max(0, uShore[k] + dt * (dShore[k] - seep));
          }
          uNext[k] = 0; continue;
        }
        if (hullMask[k]) { uNext[k] = 0; continue; }
        let uk = u[k], rate = du[k];
        if (debrisPhi[k] < 0.999) {
          const dq = kAds * uk * Math.max(0, 1 - qSorb[k] / qMax) - kDes * qSorb[k];
          qSorb[k] = Math.max(0, qSorb[k] + dt * dq);
          rate -= rhoP * dq;
        }
        const A = iceConc[k], lam = oilP.evap * (1 - 0.85 * A) + oilP.disp * (1 - A) * (1 - A) + lamPropCell[k];
        st.totalDecayedKg += lam * uk * CELL_AREA * dt;
        let val = uk + dt * (rate - lam * uk);
        if (sigIto > 0 && val > 1e-5) val += sigIto * Math.sqrt(val) * (Math.random() + Math.random() - 1.0) * 1.732;
        uNext[k] = val > 0 ? val : 0;
      }
      const tmp = u; u = uNext; uNext = tmp;
    }

    const sq2Dt = Math.sqrt(2 * dtFrameSim);
    for (let p of drifters) {
      const gi = Math.max(0, Math.min(NX - 1, Math.floor(p.x / DX))), gj = Math.max(0, Math.min(NY - 1, Math.floor(p.y / DX)));
      const vx = 0.5 * (vxFace[gj * sx + gi] + vxFace[gj * sx + gi + 1]);
      const vy = 0.5 * (vyFace[gj * NX + gi] + vyFace[(gj + 1) * NX + gi]);
      const sd = Math.sqrt(dEffCell[gj * NX + gi]) * sq2Dt;
      const nx = p.x + vx * dtFrameSim + sd * (Math.random() + Math.random() + Math.random() - 1.5) * 1.15;
      const ny = p.y + vy * dtFrameSim + sd * (Math.random() + Math.random() + Math.random() - 1.5) * 1.15;
      const ni = Math.floor(nx / DX), nj = Math.floor(ny / DX);
      if (ni >= 0 && ni < NX && nj >= 0 && nj < NY && !solidMask[nj * NX + ni] && !hullMask[nj * NX + ni]) { p.x = nx; p.y = ny; }
    }
    drifters = drifters.filter(p => p.x >= 0 && p.x < NX * DX && p.y >= 0 && p.y < NY * DX);
  }

  function injectSpill(cxM, cyM, rM, peak, resetRms = false) {
    const inv = 1.0 / (2 * rM * rM);
    for (let j = 0; j < NY; j++) {
      const y = (j + 0.5) * DX, row = j * NX;
      for (let i = 0; i < NX; i++) {
        const idx = row + i;
        if (solidMask[idx] || hullMask[idx]) continue;
        const d2 = ((i + 0.5) * DX - cxM) ** 2 + (y - cyM) ** 2;
        if (d2 < rM * rM * 9) { const add = peak * Math.exp(-d2 * inv); u[idx] += add; st.totalInjectedKg += add * CELL_AREA; }
      }
    }
    for (let k = 0; k < 45 && drifters.length < 220; k++) {
      const a = Math.random() * 6.283, rr = rM * Math.sqrt(-2 * Math.log(Math.max(1e-4, Math.random()))) * 0.65;
      const px = cxM + Math.cos(a) * rr, py = cyM + Math.sin(a) * rr;
      const gi = Math.floor(px / DX), gj = Math.floor(py / DX);
      if (gi >= 0 && gi < NX && gj >= 0 && gj < NY && !solidMask[gj * NX + gi]) drifters.push({ x: px, y: py });
    }
    if (resetRms) { st.spillStartTime = st.simTime; st.r0Initial = Math.sqrt(2) * rM; }
  }

  function addIsland(ci, cj, rC) {
    for (let j = Math.max(1, cj - rC - 1); j <= Math.min(NY - 2, cj + rC + 1); j++) {
      for (let i = Math.max(1, ci - rC - 1); i <= Math.min(NX - 2, ci + rC + 1); i++) {
        const dx = i - ci, dy = j - cj, w = 0.94 + 0.06 * Math.sin(Math.atan2(dy, dx) * 3 + ci * 0.3);
        if (dx * dx + dy * dy <= (rC * w) ** 2) { const k = j * NX + i; solidMask[k] = 1; u[k] = 0; debrisPhi[k] = 1; }
      }
    }
    st.flowDirty = true;
  }
  function addDebris(ci, cj, rC, phiV) {
    for (let j = Math.max(1, cj - rC); j <= Math.min(NY - 2, cj + rC); j++) {
      for (let i = Math.max(1, ci - rC); i <= Math.min(NX - 2, ci + rC); i++) {
        if ((i - ci) ** 2 + (j - cj) ** 2 <= rC * rC && !solidMask[j * NX + i]) debrisPhi[j * NX + i] = Math.min(debrisPhi[j * NX + i], phiV);
      }
    }
  }
  function addIce(xM, yM, rM, A) {
    const verts = [], nV = 7 + ((Math.random() * 4) | 0);
    for (let k = 0; k < nV; k++) {
      const a = (k / nV) * 6.283 + (Math.random() - 0.5) * 0.25, rr = rM * (0.76 + Math.random() * 0.34);
      verts.push({ dx: Math.cos(a) * rr, dy: Math.sin(a) * rr });
    }
    iceFloes.push({ x: xM, y: yM, r: rM, A, verts });
  }
  function resetAll() {
    u.fill(0); uNext.fill(0); uShore.fill(0); dShore.fill(0); qSorb.fill(0);
    solidMask.fill(0); hullMask.fill(0); debrisPhi.fill(1); iceConc.fill(0);
    ships = []; iceFloes = []; drifters = [];
    st.simTime = 0; st.spillStartTime = 0; st.totalInjectedKg = 0; st.totalSeepedKg = 0;
    st.totalDecayedKg = 0; st.totalOutflowKg = 0; st.buoyHist = []; st.buoyAvg = []; st.flowDirty = true;
  }

  function setSliders(cx, cy, wx, wy, d0, turb, tC, phi, oil) {
    document.getElementById('slCurX').value = cx; document.getElementById('slCurY').value = cy;
    document.getElementById('slWindX').value = wx; document.getElementById('slWindY').value = wy;
    document.getElementById('slDiff').value = d0; document.getElementById('slTurb').value = turb;
    document.getElementById('slTemp').value = tC; document.getElementById('slPhi').value = phi;
    document.getElementById('selOilType').value = oil; updateParam();
  }

  window.loadScenario = function(sc) {
    resetAll(); st.scenario = sc;
    document.querySelectorAll('.sb').forEach(b => b.classList.toggle('active', b.dataset.sc === sc));
    const titles = {
      open: 'Kịch bản 1: Biển thoáng — Kiểm chứng quy luật loang √t (D₀ = 10 m²/s)',
      islands: 'Kịch bản 2: Eo biển hai đảo (~320 m) — Tăng tốc Venturi (~2.8×) & Biên tấp bờ Robin',
      ship: 'Kịch bản 3: Tàu container cắt ngang vệt dầu — Rẽ dầu, Sóng đuôi & Chân vịt',
      debris: 'Kịch bản 4: Thảm rác biển xốp ven bờ — Cản dòng Darcy-Brinkman & Hấp phụ PP/PE',
      ice: 'Kịch bản 5: Vùng băng trôi MIZ Bắc Cực — Quy luật 80/30 & Độ nhớt lạnh -1.8 °C'
    };
    document.getElementById('hudScenarioText').textContent = titles[sc];
    document.getElementById('chkShipLeak').checked = false; st.shipLeak = false;

    if (sc === 'open') {
      setSliders(0.45, 0.08, 4.0, 0.5, 10.0, 0.0, 20.0, 0.60, 'medium');
      st.buoyI = 52; st.buoyJ = 42; injectSpill(28 * DX, 40 * DX, 145, 1.2, true);
    } else if (sc === 'islands') {
      setSliders(0.55, 0.0, 4.5, 0.0, 8.0, 0.20, 20.0, 0.60, 'medium'); setShoreBC('robin');
      addIsland(60, 26, 10); addIsland(60, 54, 10); addIsland(94, 42, 7);
      st.buoyI = 60; st.buoyJ = 40; injectSpill(28 * DX, 40 * DX, 210, 1.5, true);
    } else if (sc === 'ship') {
      setSliders(0.18, 0.0, 2.0, 0.0, 8.0, 0.16, 20.0, 0.60, 'medium');
      ships.push({ x: 24*DX, y: 40*DX, vx: 6.2, vy: 0, speed: 6.2, L: 210, B: 50, angle: 0,
        path: [{x:18*DX,y:40*DX},{x:102*DX,y:40*DX},{x:102*DX,y:24*DX},{x:18*DX,y:24*DX}], wpIdx: 1, leaking: false });
      st.buoyI = 60; st.buoyJ = 40; injectSpill(60 * DX, 40 * DX, 260, 1.8, true);
    } else if (sc === 'debris') {
      setSliders(0.50, 0.0, 4.0, 0.5, 10.0, 0.22, 22.0, 0.58, 'medium');
      addDebris(64, 34, 10, 0.58); addDebris(68, 43, 11, 0.55); addDebris(62, 50, 9, 0.62);
      st.buoyI = 68; st.buoyJ = 42; injectSpill(30 * DX, 41 * DX, 210, 1.6, true);
    } else if (sc === 'ice') {
      setSliders(0.25, 0.0, 8.5, -2.0, 10.0, 0.18, -1.8, 0.60, 'medium');
      [[52,22,190,.85],[64,30,220,.9],[58,44,210,.88],[72,54,230,.92],[48,58,180,.65],[78,24,200,.86],
       [85,40,220,.9],[92,58,210,.88],[40,32,140,.52],[44,48,150,.58],[68,16,170,.75],[84,14,180,.8],
       [98,28,210,.9],[104,46,200,.88],[56,66,180,.72],[74,68,195,.82]].forEach(c => addIce(c[0]*DX, c[1]*DX, c[2], c[3]));
      st.buoyI = 60; st.buoyJ = 40; injectSpill(34 * DX, 40 * DX, 195, 1.8, true);
    }
    solvePotentialFlow();
  };

  window.updateParam = function() {
    st.curX = +document.getElementById('slCurX').value; st.curY = +document.getElementById('slCurY').value;
    st.windX = +document.getElementById('slWindX').value; st.windY = +document.getElementById('slWindY').value;
    st.coriolis = document.getElementById('chkCoriolis').checked;
    st.D0 = +document.getElementById('slDiff').value; st.turb = +document.getElementById('slTurb').value;
    st.tempC = +document.getElementById('slTemp').value; st.debrisPhiVal = +document.getElementById('slPhi').value;
    st.oilType = document.getElementById('selOilType').value;
    const wd = getWindDrift(), vr = getAndradeViscRatio();
    document.getElementById('valCurX').textContent = st.curX.toFixed(2) + ' m/s';
    document.getElementById('valCurY').textContent = st.curY.toFixed(2) + ' m/s';
    document.getElementById('valWindX').textContent = st.windX.toFixed(1) + ' m/s';
    document.getElementById('valWindY').textContent = st.windY.toFixed(1) + ' m/s';
    document.getElementById('valCoriolisAngle').textContent = wd.thetaDeg.toFixed(1) + '°';
    document.getElementById('valDiff').textContent = st.D0.toFixed(1) + ' m²/s';
    document.getElementById('valTurb').textContent = st.turb.toFixed(2);
    document.getElementById('valTemp').textContent = st.tempC.toFixed(1) + ' °C (' + vr.toFixed(2) + '× μ)';
    document.getElementById('valPhi').textContent = 'φ = ' + st.debrisPhiVal.toFixed(2);
    for (let k = 0; k < N; k++) if (debrisPhi[k] < 0.999) debrisPhi[k] = st.debrisPhiVal;
    st.flowDirty = true;
  };

  window.setTool = function(t) {
    st.tool = t;
    document.querySelectorAll('.tb').forEach(b => b.classList.toggle('active', b.dataset.tool === t));
    const h = {
      spill: '<b>🛢️ Đổ dầu:</b> Click lên biển tạo điểm tràn dầu mới (kéo chuột để rò rỉ liên tục).',
      buoy: '<b>📡 Đặt phao:</b> Click vị trí bất kỳ để dời Phao BAOAC và vẽ đồ thị mật độ u(t).',
      island: '<b>🏝️ Vẽ đảo:</b> Click hoặc kéo để tạo đảo chắn dòng (tự giải lại trường Venturi).',
      ship: '<b>🚢 Thả tàu:</b> Click trên biển để thả tàu cắt ngang vệt dầu tạo sóng đuôi & chân vịt.',
      debris: '<b>♻️ Vẽ bãi rác:</b> Kéo chuột tạo vùng thảm rác xốp cản dòng Darcy-Brinkman & hấp phụ.',
      ice: '<b>🧊 Thả băng:</b> Click thả mảng băng trôi MIZ (tự trôi theo luật Nansen & quy luật 80/30).'
    };
    document.getElementById('toolHint').innerHTML = h[t];
  };
  window.setShoreBC = function(bc) {
    st.shoreBC = bc;
    document.getElementById('btnBcNeumann').className = 'pb ' + (bc === 'neumann' ? 'at' : '');
    document.getElementById('btnBcRobin').className = 'pb ' + (bc === 'robin' ? 'at' : '');
    document.getElementById('bcBadge').textContent = bc === 'robin' ? '∂I: Robin (Tấp bờ)' : '∂I: Neumann (Phản xạ)';
  };
  window.toggleShipLeak = v => { st.shipLeak = v; };
  window.togglePause = () => {
    st.paused = !st.paused;
    const b = document.getElementById('btnPause');
    b.textContent = st.paused ? '▶ Tiếp tục' : '⏸ Đang chạy';
    b.className = 'pb ' + (st.paused ? 'aa' : 'at');
  };
  window.setViewMode = m => {
    st.viewMode = m;
    document.getElementById('btnView2D').classList.toggle('active', m === '2d');
    document.getElementById('btnView3D').classList.toggle('active', m === '3d');
    simCanvas.style.cursor = m === '3d' ? 'grab' : 'crosshair';
  };
  window.clearOil = () => {
    u.fill(0); uNext.fill(0); uShore.fill(0); dShore.fill(0); qSorb.fill(0); drifters = [];
    st.totalInjectedKg = 0; st.totalSeepedKg = 0; st.totalDecayedKg = 0; st.totalOutflowKg = 0; st.buoyHist = []; st.buoyAvg = [];
  };
  window.clearObstacles = () => {
    solidMask.fill(0); hullMask.fill(0); uShore.fill(0); dShore.fill(0); debrisPhi.fill(1); qSorb.fill(0); iceConc.fill(0);
    ships = []; iceFloes = []; st.totalSeepedKg = 0; st.flowDirty = true;
  };

  let drag = false, lx = 0, ly = 0;
  function gCoord(e) {
    const r = simCanvas.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    return { i: Math.max(0, Math.min(NX - 1, Math.floor(x * NX))), j: Math.max(0, Math.min(NY - 1, Math.floor(y * NY))), xM: x * NX * DX, yM: y * NY * DX };
  }
  function applyTool(e, first) {
    if (st.viewMode !== '2d') return;
    const g = gCoord(e);
    if (st.tool === 'spill') injectSpill(g.xM, g.yM, first ? 150 : 95, first ? 1.25 : 0.35, false);
    else if (st.tool === 'buoy' && !solidMask[g.j * NX + g.i]) { st.buoyI = g.i; st.buoyJ = g.j; st.buoyHist = []; st.buoyAvg = []; }
    else if (st.tool === 'island') addIsland(g.i, g.j, 5);
    else if (st.tool === 'debris') addDebris(g.i, g.j, 6, st.debrisPhiVal);
    else if (st.tool === 'ship' && first) {
      const a = Math.atan2(st.curY, st.curX) + (Math.random() - 0.5) * 0.4, spd = 6.0;
      ships.push({ x: g.xM, y: g.yM, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd, speed: spd, L: 200, B: 46, angle: a, path: null, wpIdx: 0, leaking: false });
    } else if (st.tool === 'ice' && first) addIce(g.xM, g.yM, 185 + Math.random() * 55, 0.78 + Math.random() * 0.16);
  }
  simCanvas.addEventListener('mousedown', e => { drag = true; lx = e.clientX; ly = e.clientY; applyTool(e, true); });
  window.addEventListener('mousemove', e => {
    if (!drag) return;
    if (st.viewMode === '3d') {
      st.camYaw += (e.clientX - lx) * 0.008;
      st.camPitch = Math.max(0.28, Math.min(1.25, st.camPitch + (e.clientY - ly) * 0.006));
      lx = e.clientX; ly = e.clientY;
    } else applyTool(e, false);
  });
  window.addEventListener('mouseup', () => { drag = false; });

  function resizeCanvases() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    for (let cv of [simCanvas, chartCanvas]) {
      const r = cv.getBoundingClientRect(), w = Math.round(r.width * dpr), h = Math.round(r.height * dpr);
      if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    }
  }

  function render2D(ts) {
    const W = simCanvas.width, H = simCanvas.height, sX = W / (NX * DX), sY = H / (NY * DX);
    const g = ctx.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, '#041c32'); g.addColorStop(0.55, '#062843'); g.addColorStop(1, '#031526');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);

    ctx.strokeStyle = 'rgba(56,189,248,0.045)'; ctx.lineWidth = 1;
    for (let y = (ts * 0.015) % 44; y < H; y += 44) {
      ctx.beginPath();
      for (let x = 0; x <= W; x += 48) { const wy = y + Math.sin(x * 0.015 + ts * 0.0012) * 4; x === 0 ? ctx.moveTo(x, wy) : ctx.lineTo(x, wy); }
      ctx.stroke();
    }
    if (document.getElementById('chkGrid').checked) {
      ctx.strokeStyle = 'rgba(148,163,184,0.12)';
      for (let gx = 0; gx <= NX; gx += 15) { ctx.beginPath(); ctx.moveTo(gx*DX*sX, 0); ctx.lineTo(gx*DX*sX, H); ctx.stroke(); }
      for (let gy = 0; gy <= NY; gy += 10) { ctx.beginPath(); ctx.moveTo(0, gy*DX*sY); ctx.lineTo(W, gy*DX*sY); ctx.stroke(); }
    }

    const ph = ts * 0.0018;
    for (let j = 0; j < NY; j++) {
      const row = j * NX;
      for (let i = 0; i < NX; i++) {
        const idx = row + i;
        if (solidMask[idx]) {
          const edge = (i > 0 && !solidMask[idx-1]) || (i < NX-1 && !solidMask[idx+1]) || (j > 0 && !solidMask[idx-NX]) || (j < NY-1 && !solidMask[idx+NX]);
          if (edge) {
            const f = Math.min(1, uShore[idx] / 2.2);
            offBuf32[idx] = f > 0.03 ? packRGBA(Math.round(180*(1-f)+38*f), Math.round(145*(1-f)+22*f), Math.round(92*(1-f)+12*f), 255) : packRGBA(196, 174, 126, 255);
          } else {
            const sh = ((i * 7 + j * 13) & 7) * 3;
            offBuf32[idx] = packRGBA(44 + sh, 102 + sh, 68 + sh, 255);
          }
          continue;
        }
        let col = oilColorBAOAC(u[idx], ph + (i + j) * 0.07);
        if (debrisPhi[idx] < 0.999) {
          const qf = Math.min(1, qSorb[idx] / 1.2), gr = (((i * 31 ^ j * 17) & 15) > 9) ? 28 : 0;
          if (col === 0) col = packRGBA(Math.min(255, Math.round(165*(1-qf)+75*qf+gr)), Math.min(255, Math.round(150*(1-qf)+52*qf+gr*0.7)), Math.round(108*(1-qf)+28*qf), 165);
          else if (qf > 0.05) col = packRGBA(Math.round((col&255)*0.7+120*qf), Math.round(((col>>8)&255)*0.7+72*qf), Math.round(((col>>16)&255)*0.7+20*qf), 235);
        }
        offBuf32[idx] = col;
      }
    }
    offCtx.putImageData(offImg, 0, 0);
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(offCanvas, 0, 0, W, H);

    for (let f of iceFloes) {
      ctx.save(); ctx.translate(f.x * sX, f.y * sY);
      ctx.beginPath(); f.verts.forEach((v, k) => k ? ctx.lineTo(v.dx*1.12*sX, v.dy*1.12*sY) : ctx.moveTo(v.dx*1.12*sX, v.dy*1.12*sY)); ctx.closePath();
      ctx.fillStyle = `rgba(34,211,238,${0.18 + 0.16 * f.A})`; ctx.fill();
      ctx.beginPath(); f.verts.forEach((v, k) => k ? ctx.lineTo(v.dx*sX, v.dy*sY) : ctx.moveTo(v.dx*sX, v.dy*sY)); ctx.closePath();
      ctx.fillStyle = `rgba(226,244,255,${0.52 + 0.36 * f.A})`; ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 1.4; ctx.stroke(); ctx.restore();
    }

    if (document.getElementById('chkVectors').checked) {
      const sx = NX + 1, vRef = Math.max(0.25, Math.hypot(st.curX + st.windX * 0.03, st.curY + st.windY * 0.03));
      ctx.lineWidth = 1.3;
      for (let j = 3; j < NY - 2; j += 5) {
        for (let i = 3; i < NX - 2; i += 6) {
          const idx = j * NX + i; if (solidMask[idx] || hullMask[idx]) continue;
          const vx = 0.5 * (vxFace[j*sx+i] + vxFace[j*sx+i+1]), vy = 0.5 * (vyFace[j*NX+i] + vyFace[(j+1)*NX+i]), spd = Math.hypot(vx, vy);
          if (spd < 0.03) continue;
          const len = Math.min(22, 6 + spd * 14), x0 = (i+0.5)*DX*sX, y0 = (j+0.5)*DX*sY, dx = (vx/spd)*len, dy = (vy/spd)*len;
          ctx.strokeStyle = (spd / vRef) > 1.45 ? 'rgba(251,191,36,0.78)' : 'rgba(45,212,191,0.45)';
          ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x0+dx, y0+dy); ctx.lineTo(x0+dx-(dy+dx)*0.28, y0+dy+(dx-dy)*0.28); ctx.stroke();
        }
      }
    }

    if (document.getElementById('chkDrifters').checked && drifters.length) {
      ctx.fillStyle = 'rgba(254,240,138,0.85)';
      for (let p of drifters) { ctx.beginPath(); ctx.arc(p.x * sX, p.y * sY, 2.2, 0, 6.283); ctx.fill(); }
    }

    for (let s of ships) {
      ctx.save(); ctx.translate(s.x * sX, s.y * sY); ctx.rotate(s.angle);
      const sL = s.L * sX, sB = s.B * sY;
      const wg = ctx.createLinearGradient(-sL*0.5, 0, -sL*3.8, 0);
      wg.addColorStop(0, 'rgba(186,230,253,0.55)'); wg.addColorStop(1, 'rgba(56,189,248,0)');
      ctx.fillStyle = wg;
      ctx.beginPath(); ctx.moveTo(-sL*0.48, -sB*0.35); ctx.lineTo(-sL*3.8, -sB*1.45); ctx.lineTo(-sL*3.8, sB*1.45); ctx.lineTo(-sL*0.48, sB*0.35); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(224,242,254,0.55)'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(sL*0.5, 0); ctx.lineTo(-sL*2.2, -sB*1.7); ctx.moveTo(sL*0.5, 0); ctx.lineTo(-sL*2.2, sB*1.7); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(sL*0.55, 0); ctx.quadraticCurveTo(sL*0.3, -sB*0.52, -sL*0.45, -sB*0.48); ctx.lineTo(-sL*0.52, -sB*0.32);
      ctx.lineTo(-sL*0.52, sB*0.32); ctx.lineTo(-sL*0.45, sB*0.48); ctx.quadraticCurveTo(sL*0.3, sB*0.52, sL*0.55, 0); ctx.closePath();
      ctx.fillStyle = (st.shipLeak || s.leaking) ? '#991b1b' : '#475569'; ctx.fill();
      ctx.strokeStyle = '#e2e8f0'; ctx.lineWidth = 1.4; ctx.stroke();
      ctx.fillStyle = '#0ea5e9'; ctx.fillRect(-sL*0.22, -sB*0.28, sL*0.45, sB*0.56);
      ctx.fillStyle = '#f8fafc'; ctx.fillRect(-sL*0.42, -sB*0.30, sL*0.14, sB*0.60);
      ctx.restore();
    }

    const bx = (st.buoyI + 0.5) * DX * sX, by = (st.buoyJ + 0.5) * DX * sY;
    ctx.strokeStyle = 'rgba(251,191,36,0.85)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(bx, by, 7 + 3.5 * Math.sin(ts * 0.006), 0, 6.283); ctx.stroke();
    ctx.fillStyle = '#fbbf24'; ctx.beginPath(); ctx.arc(bx, by, 4.2, 0, 6.283); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = 'bold 11px sans-serif'; ctx.fillText('Phao BAOAC', bx + 10, by - 6);
  }

  function render3D() {
    const W = simCanvas.width, H = simCanvas.height;
    const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#020617'); g.addColorStop(1, '#082036');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    const cx = W * 0.5, cy = H * 0.55, sc = Math.min(W, H) * 0.0086;
    const cY = Math.cos(st.camYaw), sY = Math.sin(st.camYaw), cP = Math.cos(st.camPitch), sP = Math.sin(st.camPitch);
    const proj = (gi, gj, zH) => {
      const x = gi - NX * 0.5, y = gj - NY * 0.5, rx = x * cY - y * sY, ry = x * sY + y * cY;
      return { sx: cx + rx * sc, sy: cy + (ry * sP - zH * cP) * sc, d: ry };
    };
    const step = 2, tiles = [];
    for (let j = 0; j < NY - step; j += step) for (let i = 0; i < NX - step; i += step) tiles.push({ i, j, idx: j*NX+i, d: proj(i+1, j+1, 0).d });
    tiles.sort((a, b) => a.d - b.d);
    for (let t of tiles) {
      const idx = t.idx; let zH = 0, fill = '#0b3558', stroke = 'rgba(56,189,248,0.08)';
      if (solidMask[idx]) { zH = 7.5 + 2.5 * Math.sin(t.i*0.3 + t.j*0.25); fill = uShore[idx] > 0.15 ? '#5c3416' : '#2d7a4f'; stroke = 'rgba(20,45,30,0.35)'; }
      else if (hullMask[idx]) { zH = 6.0; fill = '#cbd5e1'; stroke = '#334155'; }
      else if (iceConc[idx] > 0.25) { zH = 2.6 + iceConc[idx] * 2.2; fill = `rgba(218,242,255,${0.65+0.3*iceConc[idx]})`; stroke = 'rgba(125,211,252,0.5)'; }
      else if (u[idx] > 0.002) {
        zH = Math.log10(1 + u[idx] * 18) * 10.5;
        const hUm = (u[idx] / RHO_OIL) * 1e6;
        fill = hUm < 5 ? '#38bdf8' : hUm < 50 ? '#d97706' : hUm < 200 ? '#7c2d12' : '#1c1917';
        stroke = 'rgba(251,191,36,0.25)';
      } else if (debrisPhi[idx] < 0.999) { zH = 1.1; fill = '#a18c5f'; stroke = 'rgba(250,204,21,0.25)'; }
      const p1 = proj(t.i, t.j, zH), p2 = proj(t.i+step, t.j, zH), p3 = proj(t.i+step, t.j+step, zH), p4 = proj(t.i, t.j+step, zH);
      ctx.beginPath(); ctx.moveTo(p1.sx, p1.sy); ctx.lineTo(p2.sx, p2.sy); ctx.lineTo(p3.sx, p3.sy); ctx.lineTo(p4.sx, p4.sy); ctx.closePath();
      ctx.fillStyle = fill; ctx.fill(); ctx.strokeStyle = stroke; ctx.lineWidth = 0.6; ctx.stroke();
    }
    const b0 = proj(st.buoyI, st.buoyJ, 0), b1 = proj(st.buoyI, st.buoyJ, 14);
    ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(b0.sx, b0.sy); ctx.lineTo(b1.sx, b1.sy); ctx.stroke();
    ctx.fillStyle = '#fbbf24'; ctx.beginPath(); ctx.arc(b1.sx, b1.sy, 4.5, 0, 6.283); ctx.fill();
  }

  function updateAnalytics() {
    let mSea = 0, mShore = st.totalSeepedKg, mSorb = 0, sumX = 0, sumY = 0;
    for (let j = 0; j < NY; j++) {
      const y = (j + 0.5) * DX, row = j * NX;
      for (let i = 0; i < NX; i++) {
        const idx = row + i, uk = u[idx];
        if (uk > 1e-6) { mSea += uk * CELL_AREA; sumX += uk * (i + 0.5) * DX; sumY += uk * y; }
        if (uShore[idx] > 0) mShore += uShore[idx] * CELL_AREA;
        if (qSorb[idx] > 0) mSorb += 1.2 * qSorb[idx] * CELL_AREA;
      }
    }
    let rRmsStr = '--', rExStr = '--';
    if (mSea > 10) {
      const uSum = mSea / CELL_AREA, cx = sumX / uSum, cy = sumY / uSum; let vS = 0;
      for (let j = 0; j < NY; j++) {
        const dy = (j + 0.5) * DX - cy, row = j * NX;
        for (let i = 0; i < NX; i++) { const uk = u[row + i]; if (uk > 1e-6) vS += uk * (((i+0.5)*DX - cx)**2 + dy*dy); }
      }
      rRmsStr = Math.sqrt(vS / uSum).toFixed(0) + ' m';
      rExStr = Math.sqrt(st.r0Initial**2 + 4 * st.D0 * Math.max(0, st.simTime - st.spillStartTime)).toFixed(0) + ' m';
    }
    document.getElementById('hudTime').textContent = (st.simTime / 3600).toFixed(2) + ' h';
    document.getElementById('hudRms').textContent = rRmsStr;
    document.getElementById('hudRmsExact').textContent = rExStr;
    document.getElementById('cflBadge').textContent = `CFL Ổn định (N_sub=${st.nSubLast})`;
    document.getElementById('mbVenturi').textContent = `|v_max| = ${st.vMaxAbs.toFixed(2)} m/s`;

    const mTot = Math.max(1, mSea + mShore + mSorb + st.totalDecayedKg + st.totalOutflowKg);
    const pS = 100*mSea/mTot, pSh = 100*mShore/mTot, pSo = 100*mSorb/mTot, pD = 100*st.totalDecayedKg/mTot, pO = 100*st.totalOutflowKg/mTot;
    document.getElementById('mbTotal').textContent = (st.totalInjectedKg / 1000).toFixed(1) + ' tấn';
    document.getElementById('mbSea').style.width = pS.toFixed(1) + '%'; document.getElementById('pctSea').textContent = pS.toFixed(1) + '%';
    document.getElementById('mbShore').style.width = pSh.toFixed(1) + '%'; document.getElementById('pctShore').textContent = pSh.toFixed(1) + '%';
    document.getElementById('mbSorb').style.width = pSo.toFixed(1) + '%'; document.getElementById('pctSorb').textContent = pSo.toFixed(1) + '%';
    document.getElementById('mbDecay').style.width = pD.toFixed(1) + '%'; document.getElementById('pctDecay').textContent = pD.toFixed(1) + '%';
    document.getElementById('mbOut').style.width = pO.toFixed(1) + '%'; document.getElementById('pctOut').textContent = pO.toFixed(1) + '%';

    const bI = st.buoyJ * NX + st.buoyI, bU = u[bI] * 1000, bH = (u[bI] / RHO_OIL) * 1e6, cls = classifyBAOAC(bH);
    document.getElementById('buoyPos').textContent = `(${((st.buoyI+0.5)*DX/1000).toFixed(2)}, ${((st.buoyJ+0.5)*DX/1000).toFixed(2)}) km`;
    document.getElementById('buoyU').textContent = bU.toFixed(1);
    document.getElementById('buoyH').textContent = bH.toFixed(1);
    const el = document.getElementById('buoyCode'); el.textContent = cls.name; el.style.background = cls.bg; el.style.color = cls.fg;
    document.getElementById('buoyLocal').textContent = `D_eff = ${dEffCell[bI].toFixed(2)} m²/s • A_ice = ${(iceConc[bI]*100).toFixed(0)}%`;

    if (!st.paused) {
      st.buoyHist.push(bU); if (st.buoyHist.length > 160) st.buoyHist.shift();
      const win = Math.min(12, st.buoyHist.length); let s = 0;
      for (let k = st.buoyHist.length - win; k < st.buoyHist.length; k++) s += st.buoyHist[k];
      st.buoyAvg.push(s / win); if (st.buoyAvg.length > 160) st.buoyAvg.shift();
    }
    drawChart();
  }

  function drawChart() {
    const W = chartCanvas.width, H = chartCanvas.height;
    chartCtx.fillStyle = '#020617'; chartCtx.fillRect(0, 0, W, H);
    const pL = 46, pR = 12, pT = 14, pB = 22, pw = W - pL - pR, ph = H - pT - pB, data = st.buoyHist;
    let yM = 50; for (let v of data) if (v > yM) yM = v * 1.15;
    chartCtx.strokeStyle = 'rgba(51,65,85,0.5)'; chartCtx.lineWidth = 1; chartCtx.fillStyle = '#64748b'; chartCtx.font = '10px monospace';
    for (let g = 0; g <= 4; g++) {
      const y = pT + ph * (1 - g / 4);
      chartCtx.beginPath(); chartCtx.moveTo(pL, y); chartCtx.lineTo(W - pR, y); chartCtx.stroke();
      chartCtx.fillText((yM * g / 4).toFixed(0), 6, y + 3);
    }
    if (data.length < 2) return;
    chartCtx.beginPath();
    data.forEach((v, k) => { const x = pL + (k/(data.length-1))*pw, y = pT + ph*(1 - Math.min(1, v/yM)); k ? chartCtx.lineTo(x, y) : chartCtx.moveTo(x, y); });
    chartCtx.strokeStyle = '#38bdf8'; chartCtx.lineWidth = 2; chartCtx.stroke();
    chartCtx.setLineDash([4, 3]); chartCtx.beginPath();
    st.buoyAvg.forEach((v, k) => { const x = pL + (k/(st.buoyAvg.length-1))*pw, y = pT + ph*(1 - Math.min(1, v/yM)); k ? chartCtx.lineTo(x, y) : chartCtx.moveTo(x, y); });
    chartCtx.strokeStyle = '#fbbf24'; chartCtx.lineWidth = 1.6; chartCtx.stroke(); chartCtx.setLineDash([]);
  }

  let lastTs = performance.now(), fpsN = 0, fpsT = 0, tick = 0;
  function animate(ts) {
    resizeCanvases();
    const dtR = Math.min(0.05, (ts - lastTs) / 1000); lastTs = ts;
    fpsN++; fpsT += dtR;
    if (fpsT >= 0.5) { document.getElementById('fpsBadge').textContent = Math.round(fpsN / fpsT) + ' FPS'; fpsN = 0; fpsT = 0; }
    if (!st.paused) stepPhysics(dtR * 360.0);
    if (st.viewMode === '2d') render2D(ts); else render3D();
    if ((tick++ % 3) === 0) updateAnalytics();
    requestAnimationFrame(animate);
  }

  loadScenario('open');
  requestAnimationFrame(animate);
})();

export {};
