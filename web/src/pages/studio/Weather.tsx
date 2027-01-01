import { useEffect } from 'react';
import WeatherSimulation from '../../WeatherSimulation';
// Sets the chosen palette and light/dark on this page, and follows changes from the hub.
import '../../engines/theme.js';
import '../../styles/design-system.css';
import '../../styles.css';

export default function Weather() {
  useEffect(() => {
    document.title = 'Quỹ Đạo Bão 3D';
  }, []);

  return (
    <main className="studio">
      <a className="back" href="/">← Thư viện</a>
      <WeatherSimulation />
    </main>
  );
}
