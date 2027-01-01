import { THREE } from '../../lib/three.js';

let scene, camera, renderer, controls;
let waterPlane, waterGrid, volumeMesh;
const clock = new THREE.Clock();
const raycaster = new THREE.Raycaster();
const mouse = new THREE.Vector2();

// Quản lý trạng thái nguồn
const MAX_SOURCES = 20;
let sourceMarkers = [];
const state = {
    isPlacingMode: false,
    isPaused: false,
    numSources: 0,
    sources: new Float32Array(MAX_SOURCES * 3),
    sourceTimes: new Float32Array(MAX_SOURCES),
    sourceAdvections: new Float32Array(MAX_SOURCES * 2),
    sourceDiffusions: new Float32Array(MAX_SOURCES)
};

// Quản lý chuyển đổi góc nhìn 3D / 2D
let is2DMode = false;
let isTransitioningCamera = false;
let cameraTransitionStart = 0;
const transitionDuration = 0.8;
const startCamPos = new THREE.Vector3();
const targetCamPos = new THREE.Vector3();
const startCamTarget = new THREE.Vector3();
const targetCamTarget = new THREE.Vector3();
const saved3DPos = new THREE.Vector3(60, 40, 120);
const saved3DTarget = new THREE.Vector3(0, 0, 0);

const simulationParams = {
    flowX: 1.5, flowZ: 0.5,
    windX: -2.0, windZ: 1.0,
    diff: 2.0, turb: 4.3
};

let lastTime = 0;
let simulationTime = 0; // Thời gian ảo cho Pause/Play
let globalAdvection = new THREE.Vector2(0, 0);
let globalDiffusion = 0;

// Cấu hình Hệ Hạt (Particle System)
const MAX_PARTICLES = 5000;
let particleMesh;
const particleData = [];
let currentParticleIdx = 0;

// Uniforms cho Volumetric Raymarching Shader
const uniforms = {
    u_time: { value: 0.0 },
    u_cameraPos: { value: new THREE.Vector3() },

    u_numSources: { value: 0 },
    u_sources: { value: state.sources },
    u_sourceTimes: { value: state.sourceTimes },

    u_globalAdvection: { value: globalAdvection },
    u_globalDiffusion: { value: globalDiffusion },
    u_sourceAdvections: { value: state.sourceAdvections },
    u_sourceDiffusions: { value: state.sourceDiffusions },
    u_turbulence: { value: 4.3 },

    // Giới hạn vùng tính toán Raymarching - sát mặt nước vì dầu nổi
    u_boxMin: { value: new THREE.Vector3(-200, -20, -200) },
    u_boxMax: { value: new THREE.Vector3(200, 5, 200) }
};

const vertexShader = `
    varying vec3 vWorldPosition;
    void main() {
        vec4 worldPosition = modelMatrix * vec4(position, 1.0);
        vWorldPosition = worldPosition.xyz;
        gl_Position = projectionMatrix * viewMatrix * worldPosition;
    }
`;

const fragmentShader = `
    precision highp float;
    varying vec3 vWorldPosition;

    uniform vec3 u_cameraPos;
    uniform float u_time;
    uniform int u_numSources;
    uniform vec3 u_sources[${MAX_SOURCES}];
    uniform float u_sourceTimes[${MAX_SOURCES}];

    uniform vec2 u_globalAdvection;
    uniform float u_globalDiffusion;
    uniform vec2 u_sourceAdvections[${MAX_SOURCES}];
    uniform float u_sourceDiffusions[${MAX_SOURCES}];

    uniform float u_turbulence;

    uniform vec3 u_boxMin; uniform vec3 u_boxMax;

    // Hàm tạo nhiễu ngẫu nhiên 3D (Value Noise cơ bản cho tốc độ)
    float hash(vec3 p) {
        p = fract(p * 0.3183099 + .1);
        p *= 17.0;
        return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
    }
    float noise(in vec3 x) {
        vec3 i = floor(x);
        vec3 f = fract(x);
        f = f*f*(3.0-2.0*f);
        return mix(mix(mix(hash(i+vec3(0,0,0)), hash(i+vec3(1,0,0)),f.x),
                       mix(hash(i+vec3(0,1,0)), hash(i+vec3(1,1,0)),f.x),f.y),
                   mix(mix(hash(i+vec3(0,0,1)), hash(i+vec3(1,0,1)),f.x),
                       mix(hash(i+vec3(0,1,1)), hash(i+vec3(1,1,1)),f.x),f.y),f.z);
    }
    // Fractal Brownian Motion (FBM) để tạo Turbulance
    float fbm(vec3 p) {
        float f = 0.0; float amp = 0.5;
        for(int i=0; i<2; i++) {
            f += amp * noise(p);
            p *= 2.0; amp *= 0.5;
        }
        return f;
    }

    // Giao cắt khối hộp (AABB)
    vec2 intersectAABB(vec3 ro, vec3 rd, vec3 boxMin, vec3 boxMax) {
        vec3 tMin = (boxMin - ro) / rd;
        vec3 tMax = (boxMax - ro) / rd;
        vec3 t1 = min(tMin, tMax);
        vec3 t2 = max(tMin, tMax);
        float tNear = max(max(t1.x, t1.y), t1.z);
        float tFar = min(min(t2.x, t2.y), t2.z);
        return vec2(tNear, tFar);
    }

    // Mật độ của dầu tại một điểm (Sát với thực tế: Nổi và Khuếch tán Random Walk)
    float getDensity(vec3 p) {
        float totalDensity = 0.0;

        // 1. TẠO CUỘN RỐI (TURBULENCE / STOCHASTIC NOISE)
        vec3 warp = vec3(
            fbm(p * 0.03 + u_time * 0.2),
            fbm(p * 0.03 + vec3(12.3, 45.6, 78.9) - u_time * 0.1),
            fbm(p * 0.03 + vec3(98.7, 65.4, 32.1) + u_time * 0.15)
        );
        warp = (warp - 0.5) * 2.0;
        vec3 pWarp = p + warp * u_turbulence * 2.5;

        // 2. ĐỐI LƯU & KHUẾCH TÁN (TÍCH PHÂN TỪ JAVASCRIPT ĐỂ GIỮ TRẠNG THÁI)
        for(int i=0; i<${MAX_SOURCES}; i++) {
            if (i >= u_numSources) break;

            float age = max(0.0, u_time - u_sourceTimes[i]);
            if (age <= 0.0) continue;

            vec3 sourceOrigin = u_sources[i];

            // Tính độ dời tích phân từ lúc nguồn được tạo
            vec2 advOffset = u_globalAdvection - u_sourceAdvections[i];
            vec3 currentEnd = sourceOrigin + vec3(advOffset.x, 0.0, advOffset.y);

            // Tính khoảng cách tới dải trôi
            vec3 pa = pWarp - sourceOrigin;
            vec3 ba = currentEnd - sourceOrigin;
            float ba2 = dot(ba, ba);

            // Nếu dải trôi quá ngắn (không có dòng chảy), dầu tụ lại thành hình cầu lớn (h = 1.0)
            float h = (ba2 > 0.0001) ? clamp(dot(pa, ba)/ba2, 0.0, 1.0) : 1.0;

            // 3. KHUẾCH TÁN (DIFFUSION - RANDOM WALK TÍCH PHÂN)
            float diffArea = max(0.0, u_globalDiffusion - u_sourceDiffusions[i]);
            float radius = 1.0 + sqrt(diffArea * h) * 0.8;

            float dist = length(pa - ba*h);

            // Viền mềm mại
            float density = smoothstep(radius, radius * 0.1, dist);

            // 4. ĐỘ NỔI (BUOYANCY)
            // Dầu nhẹ hơn nước nên nổi trên bề mặt, phân rã mạnh theo độ sâu Y
            float depthDecay = exp(-abs(p.y) * 0.5); // Giảm nhanh khi chìm xuống
            density *= depthDecay;

            // Phai nhạt hóa chất theo thời gian (Bay hơi / Phân tán)
            density *= exp(-age * 0.005);

            totalDensity += density;
        }

        return clamp(totalDensity, 0.0, 1.0);
    }

    void main() {
        vec3 rayDir = normalize(vWorldPosition - u_cameraPos);
        vec3 rayOrigin = u_cameraPos;

        vec2 tHit = intersectAABB(rayOrigin, rayDir, u_boxMin, u_boxMax);
        if (tHit.x > tHit.y || tHit.y < 0.0) discard;

        float t0 = max(tHit.x, 0.0);
        float t1 = tHit.y;

        const int MAX_STEPS = 20;
        float stepSize = (t1 - t0) / float(MAX_STEPS);
        vec3 p = rayOrigin + rayDir * t0;

        vec3 col = vec3(0.0);
        float alpha = 0.0;

        for(int i = 0; i < MAX_STEPS; i++) {
            float d = getDensity(p);
            if (d > 0.01) {
                // Màu dầu: Lõi đen/nâu sẫm, viền mỏng có hiệu ứng óng ánh (iridescence)
                vec3 oilDark = vec3(0.05, 0.04, 0.03); 
                vec3 oilEdge = vec3(0.3, 0.25, 0.15);

                // Ánh vệt màng mỏng (thin film interference)
                vec3 iridescence = 0.6 + 0.4 * cos(u_time * 0.5 + p.x * 0.1 + vec3(0, 2, 4));

                vec3 particleColor = mix(oilEdge, oilDark, smoothstep(0.0, 0.6, d));

                if(d < 0.3 && p.y > -2.0) { // Cầu vồng nhẹ ở lớp mỏng bề mặt
                    particleColor = mix(iridescence, particleColor, smoothstep(0.05, 0.3, d));
                }

                float stepAlpha = d * 0.25; 

                col += particleColor * stepAlpha * (1.0 - alpha);
                alpha += stepAlpha * (1.0 - alpha);
            }
            if (alpha > 0.99) break; 

            p += rayDir * stepSize;
        }

        if (alpha < 0.01) discard;
        gl_FragColor = vec4(col, alpha);
    }
`;

function init() {
    const container = document.getElementById('canvas-container');
    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || (window.innerHeight - 60);

    scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x0b0f19, 0.002);

    camera = new THREE.PerspectiveCamera(45, width / height, 1, 1000);
    camera.position.set(60, 40, 120);

    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    container.appendChild(renderer.domElement);

    controls = new THREE.OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.maxPolarAngle = Math.PI / 2 + 0.1; // Nhìn ngang mặt nước
    controls.minDistance = 20;
    controls.maxDistance = 500;

    setupEnvironment();
    setupVolume();
    setupParticles();
    setupInteraction();

    window.addEventListener('resize', onWindowResize);

    // Ẩn loading
    setTimeout(() => {
        const loader = document.getElementById('loading');
        loader.style.opacity = '0';
        setTimeout(() => loader.style.display = 'none', 500);
    }, 500);

    animate();
}

function setupEnvironment() {
    // Mặt nước nhấp nhô (Nhiều segments để tạo sóng)
    const waterGeo = new THREE.PlaneGeometry(600, 600, 30, 30);
    waterGeo.rotateX(-Math.PI / 2);

    // Chất liệu mặt nước
    const waterMat = new THREE.MeshBasicMaterial({ 
        color: 0x0ea5e9, 
        transparent: true, 
        opacity: 0.15,
        depthWrite: false
    });
    waterPlane = new THREE.Mesh(waterGeo, waterMat);
    scene.add(waterPlane);

    // Lưới trên mặt biển (Grid lưới) dùng chung geometry với mặt nước
    const gridMat = new THREE.MeshBasicMaterial({
        color: 0x38bdf8,
        wireframe: true,
        transparent: true,
        opacity: 0.15,
        depthWrite: false
    });
    waterGrid = new THREE.Mesh(waterGeo, gridMat);
    scene.add(waterGrid);
}

function setupParticles() {
    // Ánh sáng cho hạt
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.7);
    scene.add(ambientLight);
    const dirLight = new THREE.DirectionalLight(0xffffff, 0.8);
    dirLight.position.set(20, 50, 20);
    scene.add(dirLight);

    // InstancedMesh cho hạt dầu
    const particleGeo = new THREE.SphereGeometry(0.6, 8, 8);
    const particleMat = new THREE.MeshStandardMaterial({
        color: 0x111111,
        roughness: 0.3,
        metalness: 0.8
    });
    particleMesh = new THREE.InstancedMesh(particleGeo, particleMat, MAX_PARTICLES);
    scene.add(particleMesh);

    for(let i=0; i<MAX_PARTICLES; i++) {
        particleData.push({ active: false, pos: new THREE.Vector3(), age: 0 });
        particleMesh.setMatrixAt(i, new THREE.Matrix4().makeScale(0,0,0));
    }
    particleMesh.instanceMatrix.needsUpdate = true;
}

function setupVolume() {
    // Bounding box bọc khu vực tính toán raymarching (Y: -20 đến 5)
    const boxGeo = new THREE.BoxGeometry(400, 25, 400);
    boxGeo.translate(0, -7.5, 0); 

    const shaderMat = new THREE.ShaderMaterial({
        vertexShader: vertexShader,
        fragmentShader: fragmentShader,
        uniforms: uniforms,
        transparent: true,
        side: THREE.BackSide,
        depthWrite: false
    });

    volumeMesh = new THREE.Mesh(boxGeo, shaderMat);
    scene.add(volumeMesh);
}

// Cập nhật giá trị tham số từ UI
window.updateParam = function(key, value) {
    document.getElementById('val-' + key).innerText = parseFloat(value).toFixed(1);
    simulationParams[key] = parseFloat(value);
    if(key === 'turb') uniforms.u_turbulence.value = simulationParams.turb;
};

// Đồng bộ giao diện nút chuyển đổi góc nhìn
function updateViewUI() {
    const viewText = document.getElementById('view-text');
    const viewIcon = document.getElementById('view-icon');
    const btn3d = document.getElementById('btn-mode-3d');
    const btn2d = document.getElementById('btn-mode-2d');

    if (is2DMode) {
        if (viewText) viewText.innerText = 'Xem góc nhìn 3D';
        if (viewIcon) viewIcon.innerText = '';
        if (btn3d) btn3d.classList.remove('active');
        if (btn2d) btn2d.classList.add('active');
    } else {
        if (viewText) viewText.innerText = 'Xem bản đồ 2D';
        if (viewIcon) viewIcon.innerText = '';
        if (btn3d) btn3d.classList.add('active');
        if (btn2d) btn2d.classList.remove('active');
    }
}

// Chuyển đổi qua lại giữa 3D và 2D
window.toggleCameraView = function() {
    setCameraView(!is2DMode);
};

// Thiết lập góc nhìn cụ thể (3D hoặc 2D)
window.setCameraView = function(to2D) {
    if (is2DMode === to2D && !isTransitioningCamera) return;

    is2DMode = to2D;
    updateViewUI();

    isTransitioningCamera = true;
    cameraTransitionStart = performance.now();
    startCamPos.copy(camera.position);
    startCamTarget.copy(controls.target);

    if (is2DMode) {
        // Lưu lại trạng thái camera 3D trước khi đổi
        saved3DPos.copy(camera.position);
        saved3DTarget.copy(controls.target);

        // Góc 2D: Chiếu thẳng đứng từ trên xuống (Top-down)
        // z + 0.001 để tránh hiện tượng suy biến (gimbal lock) với up vector (0, 1, 0)
        targetCamPos.set(controls.target.x, 240, controls.target.z + 0.001);
        targetCamTarget.copy(controls.target);
    } else {
        // Khôi phục góc nhìn 3D
        const offset = new THREE.Vector3().subVectors(saved3DPos, saved3DTarget);
        if (offset.length() < 10) offset.set(60, 40, 120);
        targetCamTarget.copy(controls.target);
        targetCamPos.copy(controls.target).add(offset);
    }
};

function applyCameraControlsMode() {
    if (is2DMode) {
        controls.enableRotate = false;
        controls.screenSpacePanning = true;
        controls.mouseButtons = {
            LEFT: THREE.MOUSE.PAN,
            MIDDLE: THREE.MOUSE.DOLLY,
            RIGHT: THREE.MOUSE.ROTATE
        };
    } else {
        controls.enableRotate = true;
        controls.maxPolarAngle = Math.PI / 2 + 0.1;
        controls.mouseButtons = {
            LEFT: THREE.MOUSE.ROTATE,
            MIDDLE: THREE.MOUSE.DOLLY,
            RIGHT: THREE.MOUSE.PAN
        };
    }
    controls.enabled = !state.isPlacingMode;
    controls.update();
}

// Bật/tắt chế độ click mặt nước đặt điểm dầu
window.togglePlaceMode = function() {
    state.isPlacingMode = !state.isPlacingMode;
    const btn = document.getElementById('btn-toggle-place');
    const instruction = document.getElementById('instruction');
    const container = document.getElementById('canvas-container');

    if(state.isPlacingMode) {
        controls.enabled = false;
        instruction.style.display = 'block';
        container.classList.add('placing-mode');
        btn.innerText = 'Xong đặt nguồn';
        btn.classList.add('active');
    } else {
        controls.enabled = !isTransitioningCamera;
        instruction.style.display = 'none';
        container.classList.remove('placing-mode');
        btn.innerText = 'Đặt điểm tràn dầu';
        btn.classList.remove('active');
    }
};

window.togglePause = function() {
    state.isPaused = !state.isPaused;
    const btn = document.getElementById('btn-pause');
    if (state.isPaused) {
        btn.innerText = 'Tiếp tục';
        btn.classList.add('active');
    } else {
        btn.innerText = 'Tạm dừng';
        btn.classList.remove('active');
    }
};

// Xóa mọi nguồn dầu
window.clearSources = function() {
    state.numSources = 0;
    uniforms.u_numSources.value = 0;
    sourceMarkers.forEach(m => scene.remove(m));
    sourceMarkers = [];

    // Xóa tất cả hạt
    for(let i=0; i<MAX_PARTICLES; i++) {
        particleData[i].active = false;
        particleMesh.setMatrixAt(i, new THREE.Matrix4().makeScale(0,0,0));
    }
    particleMesh.instanceMatrix.needsUpdate = true;
};

function setupInteraction() {
    // Ngăn chặn sự kiện pointerdown từ các thành phần giao diện (UI) làm kích hoạt raycaster xuống biển
    const uiPanel = document.querySelector('.controls-panel');
    if (uiPanel) {
        uiPanel.addEventListener('pointerdown', (e) => e.stopPropagation());
    }
    const headerElem = document.querySelector('header');
    if (headerElem) {
        headerElem.addEventListener('pointerdown', (e) => e.stopPropagation());
    }
    const viewBadge = document.querySelector('.view-switch-badge');
    if (viewBadge) {
        viewBadge.addEventListener('pointerdown', (e) => e.stopPropagation());
    }

    // Phím tắt phím 'V' để đổi nhanh góc nhìn
    window.addEventListener('keydown', (e) => {
        if (e.key === 'v' || e.key === 'V') {
            toggleCameraView();
        }
    });

    // Lắng nghe pointerdown TRỰC TIẾP trên canvas thay vì window
    // Đảm bảo chỉ khi click thực sự vào mặt biển mới tạo vết dầu (không bị click nhầm khi bấm nút)
    renderer.domElement.addEventListener('pointerdown', (event) => {
        if (!state.isPlacingMode || event.button !== 0) return;
        if (event.target !== renderer.domElement) return;

        const rect = renderer.domElement.getBoundingClientRect();
        mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
        mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

        raycaster.setFromCamera(mouse, camera);
        const intersects = raycaster.intersectObject(waterPlane);

        if (intersects.length > 0 && state.numSources < MAX_SOURCES) {
            const p = intersects[0].point;
            const idx = state.numSources;

            state.sources[idx * 3] = p.x;
            state.sources[idx * 3 + 1] = 0.0;
            state.sources[idx * 3 + 2] = p.z;

            state.sourceTimes[idx] = clock.getElapsedTime();

            state.sourceAdvections[idx * 2] = globalAdvection.x;
            state.sourceAdvections[idx * 2 + 1] = globalAdvection.y;
            state.sourceDiffusions[idx] = globalDiffusion;

            state.numSources++;
            uniforms.u_numSources.value = state.numSources;

            // Marker nhỏ màu cam trên mặt nước
            const markerGeo = new THREE.SphereGeometry(1.5, 16, 16);
            const markerMat = new THREE.MeshBasicMaterial({ color: 0xf59e0b });
            const marker = new THREE.Mesh(markerGeo, markerMat);
            marker.position.set(p.x, 0.2, p.z);
            scene.add(marker);
            sourceMarkers.push(marker);
        }
    });
}

function onWindowResize() {
    const container = document.getElementById('canvas-container');
    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || (window.innerHeight - 60);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height);
}

function animate() {
    requestAnimationFrame(animate);

    let realTime = clock.getElapsedTime();
    let dt = realTime - lastTime;
    if (dt > 0.1) dt = 0.1; 
    lastTime = realTime;

    if (!state.isPaused) {
        simulationTime += dt;

        // Tích phân vận tốc và độ khuếch tán để tạo mô phỏng động tĩnh
        globalAdvection.x += (simulationParams.flowX + simulationParams.windX * 0.8) * dt;
        globalAdvection.y += (simulationParams.flowZ + simulationParams.windZ * 0.8) * dt;
        globalDiffusion += Math.max(0, simulationParams.diff) * dt;

        uniforms.u_globalDiffusion.value = globalDiffusion;
        uniforms.u_time.value = simulationTime;

        // Cấp phát hạt liên tục
        for (let s = 0; s < state.numSources; s++) {
            for(let k=0; k<2; k++) { // 2 hạt / frame / nguồn
                let p = particleData[currentParticleIdx];
                p.active = true;
                p.pos.set(state.sources[s*3], state.sources[s*3+1], state.sources[s*3+2]);
                p.age = 0;
                currentParticleIdx = (currentParticleIdx + 1) % MAX_PARTICLES;
            }
        }
    }

    // Cập nhật Hệ Hạt (SDE: Advection + Random Walk)
    const dummy = new THREE.Object3D();
    for(let i=0; i<MAX_PARTICLES; i++) {
        let p = particleData[i];
        if(!p.active) continue;

        if(!state.isPaused) {
            p.age += dt;

            // Advection
            p.pos.x += (simulationParams.flowX + simulationParams.windX * 0.8) * dt;
            p.pos.z += (simulationParams.flowZ + simulationParams.windZ * 0.8) * dt;

            // Random Walk (Diffusion) sử dụng Box-Muller transform tạo Gauss Noise
            let diffAmt = simulationParams.diff * 0.8;
            let u1 = Math.random(), u2 = Math.random();
            if(u1 < 1e-6) u1 = 1e-6; // Tránh log(0)
            let z0 = Math.sqrt(-2.0 * Math.log(u1)) * Math.cos(2.0 * Math.PI * u2);
            let z1 = Math.sqrt(-2.0 * Math.log(u1)) * Math.sin(2.0 * Math.PI * u2);

            p.pos.x += diffAmt * z0 * Math.sqrt(dt);
            p.pos.z += diffAmt * z1 * Math.sqrt(dt);
        }

        // Nổi trên sóng biển
        p.pos.y = Math.sin(p.pos.x * 0.04 + simulationTime) * Math.cos(p.pos.z * 0.04 + simulationTime) * 1.5;

        // Scale (nhỏ dần)
        let scale = Math.max(0, 1.0 - p.age / 20.0);
        if (scale === 0) {
            p.active = false;
            dummy.scale.set(0,0,0);
        } else {
            dummy.position.copy(p.pos);
            dummy.scale.set(scale, scale, scale);
        }
        dummy.updateMatrix();
        particleMesh.setMatrixAt(i, dummy.matrix);
    }
    if(particleMesh) particleMesh.instanceMatrix.needsUpdate = true;

    // Mô phỏng sóng biển (Cập nhật Vertex của mặt nước)
    if (waterPlane && waterPlane.geometry) {
        const positions = waterPlane.geometry.attributes.position;
        for (let i = 0; i < positions.count; i++) {
            const x = positions.getX(i);
            const z = positions.getZ(i);
            const y = Math.sin(x * 0.04 + simulationTime) * Math.cos(z * 0.04 + simulationTime) * 1.5;
            positions.setY(i, y);
        }
        positions.needsUpdate = true;
    }

    // Chuyển động mượt mà khi đổi giữa 3D và 2D
    if (isTransitioningCamera) {
        const now = performance.now();
        const elapsed = (now - cameraTransitionStart) / 1000;
        const t = Math.min(1.0, elapsed / transitionDuration);
        const ease = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

        camera.position.lerpVectors(startCamPos, targetCamPos, ease);
        controls.target.lerpVectors(startCamTarget, targetCamTarget, ease);
        camera.lookAt(controls.target);

        if (t >= 1.0) {
            isTransitioningCamera = false;
            camera.position.copy(targetCamPos);
            controls.target.copy(targetCamTarget);
            applyCameraControlsMode();
        }
    } else if (controls.enabled) {
        controls.update();
    }

    uniforms.u_cameraPos.value.copy(camera.position);
    renderer.render(scene, camera);
}

window.toggleOilSidebar = function() {
    const ws = document.getElementById('oilWorkspace');
    const btn = document.getElementById('btn-toggle-oil-panel');
    if (!ws) return;
    const collapsed = ws.classList.toggle('sidebar-collapsed');
    if (btn) btn.classList.toggle('active', collapsed);
    onWindowResize();
    setTimeout(onWindowResize, 120);
};

window.onload = init;


Object.assign(window, {
  init,
  setupEnvironment,
  setupParticles,
  setupVolume,
  updateViewUI,
  applyCameraControlsMode,
  setupInteraction,
  onWindowResize,
  animate
});
