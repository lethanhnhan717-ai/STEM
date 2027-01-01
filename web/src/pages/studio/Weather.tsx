import { useEffect } from 'react';
import WeatherSimulation from '../../WeatherSimulation';
import '../../styles.css';

export default function Weather() {
  useEffect(() => {
    document.title = 'Quỹ Đạo Bão 3D';
    const theme = localStorage.getItem('stem-studio-theme');
    if (theme) document.documentElement.dataset.theme = theme;
  }, []);

  return (
    <main className="studio">
      <a className="back" href="/">← Thư viện</a>
      <WeatherSimulation />
    </main>
  );
}
