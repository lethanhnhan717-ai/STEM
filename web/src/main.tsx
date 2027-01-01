import React, { Suspense, lazy, useEffect, useMemo, useState, type CSSProperties } from 'react';
import { createRoot } from 'react-dom/client';
import LegacySimulationHost from './LegacySimulationHost';
import './styles.css';

const WeatherSimulation = lazy(() => import('./WeatherSimulation'));

const lessons = [
  { id: 'dust', title: 'Bụi Mịn PM2.5 Tại TP.HCM', file: 'Dust.html', category: 'Môi trường', topic: 'Khuếch tán đô thị', icon: '◌', accent: '#287e70', description: 'Theo dõi bụi mịn qua gió, mưa, cao ốc và nguồn xe di động.' },
  { id: 'fire', title: 'Cháy Rừng 2D & 3D', file: 'Fire.html', category: 'Môi trường', topic: 'Lan truyền phi tuyến', icon: '♨', accent: '#b94e29', description: 'Khám phá tác động của gió, địa hình và nhiên liệu đến đám cháy.' },
  { id: 'cooking', title: 'Đun Nước & Chuyển Động Hạt', file: 'Cooking.html', category: 'Vật lý', topic: 'Nhiệt học', icon: '◍', accent: '#b88142', description: 'Quan sát truyền nhiệt và chuyển động Brown trong mô hình hạt 3D.' },
  { id: 'drunk', title: 'Bước Đi Ngẫu Nhiên', file: 'Drunk.html', category: 'Xác suất', topic: 'Random walk', icon: '⌁', accent: '#7565bf', description: 'So sánh quỹ đạo đơn lẻ với quy luật thống kê của nhiều mẫu.' },
  { id: 'oil', title: 'Vết Dầu Loang Trên Biển', file: 'Oil.html', category: 'Môi trường', topic: 'Dòng chảy biển', icon: '≈', accent: '#247b97', description: 'Thử các điều kiện gió và dòng chảy để xem dầu lan rộng.' },
  { id: 'weather', title: 'Quỹ Đạo Bão 3D', file: 'WeatherForecast.html', category: 'Môi trường', topic: 'Khí tượng', icon: '◎', accent: '#5284bd', description: 'Tạo và theo dõi các quỹ đạo bão trên quả địa cầu.' }
];

type Lesson = (typeof lessons)[number];
const lessonById: Record<string, Lesson> = Object.fromEntries(lessons.map((lesson) => [lesson.id, lesson]));
const initialLesson = () => lessonById[location.pathname.match(/^\/studio\/([^/]+)/)?.[1] ?? location.hash.slice(1)]?.id ?? null;

function App() {
  const [active, setActive] = useState<string | null>(initialLesson);
  const [filter, setFilter] = useState('Tất cả');
  const [query, setQuery] = useState('');
  const [dark, setDark] = useState(() => localStorage.getItem('stem-react-theme') === 'dark');
  const isLocal = ['localhost', '127.0.0.1'].includes(location.hostname) || /^192\.168\.|^10\./.test(location.hostname);

  useEffect(() => {
    const onHash = () => setActive(initialLesson());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  useEffect(() => {
    localStorage.setItem('stem-react-theme', dark ? 'dark' : 'light');
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  }, [dark]);

  const visible = useMemo(() => lessons.filter((lesson) =>
    (filter === 'Tất cả' || lesson.category === filter) &&
    `${lesson.title} ${lesson.topic}`.toLocaleLowerCase('vi').includes(query.toLocaleLowerCase('vi'))
  ), [filter, query]);

  function openLesson(id: string) {
    if (!lessonById[id]) return;
    location.assign(`/studio/${id}`);
  }

  function goHome() {
    location.assign('/');
  }

  const lesson = active ? lessonById[active] : null;
  if (lesson && lesson.id !== 'weather') return <LegacySimulationHost file={lesson.file} title={lesson.title} />;
  return <div className="site-shell">
    <header className="topbar">
      <button className="brand" type="button" onClick={goHome} aria-label="Về trang chủ"><span className="brand-symbol">✳</span><span>STEM Studio<small>Mô phỏng ngẫu nhiên & khuếch tán</small></span></button>
      <nav aria-label="Điều hướng chính"><button className={!lesson ? 'nav-active' : ''} onClick={goHome}>Tổng quan</button><a href="#library" onClick={goHome}>Thư viện mô phỏng</a><a href="/mockups/hcm-district-map-gallery.html">Mockup bản đồ</a></nav>
      <button className="theme-toggle" type="button" onClick={() => setDark(!dark)} aria-label={dark ? 'Bật chế độ sáng' : 'Bật chế độ tối'}>{dark ? '☀ Sáng' : '◐ Tối'}</button>
    </header>

    {!lesson ? <main>
      <section className="hero">
        <div className="hero-copy"><span className="eyebrow">Phòng thí nghiệm STEM · 06 mô phỏng</span><h1>Quan sát quy luật qua từng lần thử.</h1><p>Điều chỉnh mô hình, chạy thí nghiệm và so sánh kết quả ngay trên trình duyệt.</p><div className="hero-actions"><button className="primary" onClick={() => openLesson('dust')}>Mở bài bụi mịn TP.HCM <span>↗</span></button><a className="secondary" href="#library">Xem thư viện ↓</a></div></div>
        <div className="hero-art" aria-hidden="true"><div className="art-grid"/><div className="art-glow"/><div className="art-ring ring-one"/><div className="art-ring ring-two"/><span className="art-label art-label-a">PM2.5 <b>33.3</b></span><span className="art-label art-label-b">Khuếch tán <b>↗</b></span><span className="art-caption">Từ chuyển động hạt đến môi trường đô thị</span></div>
      </section>
      <section className="library" id="library"><div className="section-head"><div><span className="eyebrow">Khám phá & kiểm chứng</span><h2>Thư viện mô phỏng</h2></div><span>{visible.length} / 6 bài học</span></div><div className="library-tools"><div className="filters" role="group" aria-label="Lọc chủ đề">{['Tất cả', 'Môi trường', 'Vật lý', 'Xác suất'].map((name) => <button key={name} className={filter === name ? 'selected' : ''} onClick={() => setFilter(name)}>{name}</button>)}</div><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Tìm mô phỏng..." aria-label="Tìm mô phỏng" /></div><div className="lesson-grid">{visible.map((item, index) => <article className="lesson-card" key={item.id} style={{ '--lesson-accent': item.accent } as CSSProperties}><div className="card-top"><span className="lesson-icon">{item.icon}</span><span className="lesson-number">{String(index + 1).padStart(2, '0')} / 06</span></div><div className="card-body"><span className="card-category">{item.category} · {item.topic}</span><h3>{item.title}</h3><p>{item.description}</p></div><button onClick={() => openLesson(item.id)}>Mở mô phỏng <span>→</span></button></article>)}</div></section>
      <section className="classroom"><div><span className="eyebrow">Lớp học trực tiếp</span><h2>Giáo viên và học sinh cùng quan sát.</h2><p>Phần đồng bộ dùng Python/WebSocket trên mạng LAN. Các mô phỏng vẫn chạy độc lập trên bản web này.</p></div>{isLocal ? <div className="class-links"><a href="/classroom/teacher_cooking.html">Giáo viên · Đun nước ↗</a><a href="/classroom/teacher_drunk.html">Giáo viên · Bước đi ↗</a></div> : <span className="lan-note">Chạy <code>python server.py</code> trên mạng LAN để dùng phòng học.</span>}</section>
    </main> : <main className="studio"><div className="studio-head"><div><button className="back" onClick={goHome}>← Thư viện</button><span className="eyebrow">{lesson.category} / {lesson.topic}</span><h1>{lesson.title}</h1></div><a className="open-new" href={`/simulations/${lesson.file}`} target="_blank" rel="noreferrer">Mở trang riêng ↗</a></div><div className="studio-toolbar"><label htmlFor="lesson-select">Bài học</label><select id="lesson-select" value={lesson.id} onChange={(event) => openLesson(event.target.value)}>{lessons.map((item) => <option value={item.id} key={item.id}>{item.title}</option>)}</select></div><Suspense fallback={<p>Đang tải quả địa cầu…</p>}><WeatherSimulation /></Suspense></main>}

    <footer className="footer"><span>STEM Studio · Mô phỏng tương tác</span><span>React + Vite</span></footer>
  </div>;
}

createRoot(document.getElementById('root')!).render(<App />);
