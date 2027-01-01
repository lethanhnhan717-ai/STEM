import React, { useEffect, useRef, useState } from 'react';
import Globe from 'globe.gl';
import { forecastStorm, type StormPath, type WeatherParameters } from './weather-model';
import './weather.css';

const initial: WeatherParameters = { windSpeed: 1.5, coriolis: 0.5, noise: 1, steps: 40, numSims: 30 };
const controls: { key: keyof WeatherParameters; label: string; min: number; max: number; step: number }[] = [
  { key: 'windSpeed', label: 'Tốc độ gió dẫn hướng', min: 0.1, max: 5, step: 0.1 },
  { key: 'coriolis', label: 'Độ lệch hướng về phía cực', min: 0, max: 3, step: 0.1 },
  { key: 'noise', label: 'Độ bất định thời tiết', min: 0.1, max: 4, step: 0.1 },
  { key: 'steps', label: 'Số ngày dự báo', min: 10, max: 100, step: 5 },
  { key: 'numSims', label: 'Số đường dự báo mỗi cơn bão', min: 5, max: 150, step: 5 }
];

export default function WeatherSimulation() {
  const globeElement = useRef<HTMLDivElement>(null);
  const globe = useRef<InstanceType<typeof Globe> | null>(null);
  const parameters = useRef(initial);
  const paths = useRef<StormPath[]>([]);
  const centers = useRef<{ lat: number; lng: number }[]>([]);
  const [values, setValues] = useState(initial);
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => { parameters.current = values; }, [values]);

  useEffect(() => {
    const element = globeElement.current;
    if (!element) return;
    const world = new Globe(element)
      .globeImageUrl('https://unpkg.com/three-globe/example/img/earth-blue-marble.jpg')
      .bumpImageUrl('https://unpkg.com/three-globe/example/img/earth-topology.png')
      .backgroundColor('#0e131b')
      .pathPoints('coords')
      .pathPointLat((point: [number, number, number]) => point[0])
      .pathPointLng((point: [number, number, number]) => point[1])
      .pathPointAlt((point: [number, number, number]) => point[2])
      .pathColor('color')
      .pathStroke(1.5)
      .pathDashLength(0.1)
      .pathDashGap(0.02)
      .pathDashAnimateTime(6000)
      .labelLat((point: object) => (point as { lat: number }).lat)
      .labelLng((point: object) => (point as { lng: number }).lng)
      .labelText(() => '●')
      .labelSize(2)
      .labelColor(() => '#ef4444')
      .labelDotRadius(0.45);
    globe.current = world;
    const resize = () => world.width(element.clientWidth).height(element.clientHeight);
    const observer = new ResizeObserver(resize);
    observer.observe(element);
    resize();
    world.onGlobeClick(({ lat, lng }) => {
      paths.current = [...paths.current, ...forecastStorm(lat, lng, parameters.current)];
      centers.current = [...centers.current, { lat, lng }];
      world.pathsData(paths.current).labelsData(centers.current);
    });
    return () => {
      observer.disconnect();
      world.onGlobeClick(() => {});
      world._destructor?.();
      globe.current = null;
      element.replaceChildren();
    };
  }, []);

  function clearStorms() {
    paths.current = [];
    centers.current = [];
    globe.current?.pathsData([]).labelsData([]);
  }

  return <section className="react-weather">
    <div className="react-weather-top"><div><span className="eyebrow">Mô phỏng khí tượng</span><h2>Quỹ Đạo Bão 3D</h2><p>Xoay quả địa cầu và nhấp vào vùng đại dương để tạo tâm bão.</p></div><button onClick={() => setCollapsed(!collapsed)}>{collapsed ? 'Mở điều khiển' : 'Ẩn điều khiển'}</button></div>
    <div className={`react-weather-grid ${collapsed ? 'collapsed' : ''}`}>
      {!collapsed && <aside className="react-weather-controls"><h3>Điều kiện khí quyển</h3>{controls.map(({ key, label, min, max, step }) => <label key={key}><span>{label}<b>{values[key]}</b></span><input type="range" min={min} max={max} step={step} value={values[key]} onChange={(event) => setValues({ ...values, [key]: Number(event.target.value) })} /></label>)}<button className="clear" onClick={clearStorms}>Xóa toàn bộ bão</button><p>Mỗi lần nhấp, mô hình tạo một chùm đường đi ngẫu nhiên để thể hiện độ bất định của dự báo.</p></aside>}
      <div className="react-weather-globe"><div ref={globeElement} className="react-weather-canvas"/><div className="react-weather-hint">Kéo để xoay · Cuộn để phóng to · Nhấp để tạo bão</div></div>
    </div>
  </section>;
}
