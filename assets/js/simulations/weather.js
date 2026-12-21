// Cập nhật giá trị hiển thị trên thanh trượt
function updateVal(inputId, displayId) {
    document.getElementById(displayId).innerText = document.getElementById(inputId).value;
}

// Khởi tạo Trái Đất 3D bằng Globe.gl
const globeContainer = document.getElementById('globeViz');
const world = Globe()
    (globeContainer)
    .globeImageUrl('https://unpkg.com/three-globe/example/img/earth-blue-marble.jpg')
    .bumpImageUrl('https://unpkg.com/three-globe/example/img/earth-topology.png')
    .backgroundColor('#0e131b');

function syncGlobeSize() {
    if (!globeContainer) return;
    const w = globeContainer.clientWidth || window.innerWidth;
    const h = globeContainer.clientHeight || (window.innerHeight - 52);
    world.width(w).height(h);
}
window.addEventListener('DOMContentLoaded', syncGlobeSize);
setTimeout(syncGlobeSize, 60);

// Định dạng cấu trúc hiển thị đường đi (Paths)
world.pathPoints('coords')
    .pathPointLat(p => p[0])
    .pathPointLng(p => p[1])
    .pathPointAlt(p => p[2])
    .pathColor('color')
    .pathStroke(1.5)
    .pathDashLength(0.1) // Tạo hiệu ứng đứt đoạn
    .pathDashGap(0.02)
    .pathDashAnimateTime(6000); // Hoạt ảnh di chuyển mượt mà

// Định dạng cấu trúc tâm bão (Labels)
world.labelLat(d => d.lat)
    .labelLng(d => d.lng)
    .labelText(() => '●')
    .labelSize(2.0)
    .labelColor(() => '#ef4444')
    .labelDotRadius(0.45);

// Lưu trữ dữ liệu bão
let stormsPathsData = [];
let stormCentersData = [];

// Hàm tạo số ngẫu nhiên theo phân bố chuẩn Gauss (Box-Muller Transform)
function randomNormal(mean = 0, stdev = 1) {
    let u = 1 - Math.random();
    let v = Math.random();
    let z = Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2.0 * Math.PI * v);
    return z * stdev + mean;
}

// Bắt sự kiện người dùng Click lên hình cầu
world.onGlobeClick((...args) => {
    let lat, lng;
    if (typeof args[0] === 'object' && args[0] !== null) {
        lat = args[0].lat;
        lng = args[0].lng;
    } else {
        lat = args[0];
        lng = args[1];
    }
    // Lấy thông số từ thanh trượt
    const windSpeed = parseFloat(document.getElementById('windSpeed').value);
    const coriolis = parseFloat(document.getElementById('coriolis').value);
    const noise = parseFloat(document.getElementById('noise').value);
    const numSims = parseInt(document.getElementById('numSims').value);
    const steps = parseInt(document.getElementById('steps').value);
    const dt = 1.0;

    // Chạy mô phỏng Monte Carlo (tạo nhiều kịch bản cho 1 điểm click)
    for (let i = 0; i < numSims; i++) {
        let currentLat = lat;
        let currentLon = lng;
        let path = [[currentLat, currentLon, 0.01]]; // 0.01 là cao độ (Alt) so với mặt đất

        for (let t = 1; t < steps; t++) {
            // 1. Tính toán thành phần Đối lưu (Drift/Advection)
            // Gió Mậu dịch (Trade winds) thổi Đông-Tây, Tây ôn đới thổi Tây-Đông
            let windDir = Math.abs(currentLat) < 30 ? -1 : 1; 
            let driftLon = windSpeed * windDir;

            // Hiệu ứng Coriolis đẩy bão dạt về cực (xa xích đạo)
            let driftLat = coriolis * Math.sign(currentLat) * Math.abs(Math.sin(currentLat * Math.PI / 180));

            // 2. Tính toán Nhiễu ngẫu nhiên (Wiener Process)
            let noiseLon = randomNormal(0, noise);
            let noiseLat = randomNormal(0, noise);

            // 3. Cập nhật vị trí bằng phương trình Euler-Maruyama cho SDE
            currentLon += driftLon * dt + noiseLon * Math.sqrt(dt);
            currentLat += driftLat * dt + noiseLat * Math.sqrt(dt);

            // 4. Chuẩn hóa giới hạn địa lý
            currentLat = Math.max(-90, Math.min(90, currentLat)); // Không vượt quá 2 cực
            currentLon = ((currentLon + 180) % 360 + 360) % 360 - 180; // Vòng quanh kinh tuyến

            path.push([currentLat, currentLon, 0.01]);
        }

        // Lưu lại kịch bản đường đi, tạo màu ngẫu nhiên sắc Đỏ/Cam/Vàng cho đẹp mắt
        const opacity = 0.3 + Math.random() * 0.4;
        stormsPathsData.push({ 
            coords: path, 
            color: `rgba(${200 + Math.random()*55}, ${50 + Math.random()*150}, 0, ${opacity})` 
        });
    }

    // Gắn cờ tại tâm bão ban đầu
    stormCentersData.push({ lat: lat, lng: lng });

    // Cập nhật lại bản đồ bằng mảng mới để trigger reactivity
    world.pathsData([...stormsPathsData]);
    world.labelsData([...stormCentersData]);
});

// Hàm xóa toàn bộ bão
function clearStorms() {
    stormsPathsData = [];
    stormCentersData = [];
    world.pathsData([...stormsPathsData]);
    world.labelsData([...stormCentersData]);
}

// Tự động điều chỉnh kích thước khi thay đổi màn hình
function toggleWeatherSidebar() {
  const ws = document.getElementById('weatherWorkspace');
  const btn = document.getElementById('btn-toggle-weather-panel');
  if (!ws) return;
  const collapsed = ws.classList.toggle('sidebar-collapsed');
  if (btn) btn.classList.toggle('active', collapsed);
  syncGlobeSize();
  setTimeout(syncGlobeSize, 120);
}

window.addEventListener('resize', syncGlobeSize);
