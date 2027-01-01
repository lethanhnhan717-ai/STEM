import { Suspense, lazy, type ComponentType } from 'react';
import { createRoot } from 'react-dom/client';
import './app.css';

const pages: Record<string, () => Promise<{ default: ComponentType }>> = {
  '/': () => import('./pages/Portal'),
  '/studio/cooking': () => import('./pages/studio/Cooking'),
  '/studio/drunk': () => import('./pages/studio/Drunk'),
  '/studio/dust': () => import('./pages/studio/Dust'),
  '/studio/fire': () => import('./pages/studio/Fire'),
  '/studio/oil': () => import('./pages/studio/Oil'),
  '/studio/oil-n': () => import('./pages/studio/OilN'),
  '/studio/weather': () => import('./pages/studio/Weather'),
  '/classroom/teacher_cooking': () => import('./pages/classroom/TeacherCooking'),
  '/classroom/teacher_drunk': () => import('./pages/classroom/TeacherDrunk'),
  '/classroom/student_cooking': () => import('./pages/classroom/StudentCooking'),
  '/classroom/student_drunk': () => import('./pages/classroom/StudentDrunk')
};

// URLs of the old standalone pages (bookmarks, printed QR codes, the server's lesson registry).
const aliases: Record<string, string> = {
  '/index.html': '/',
  '/simulations/Cooking.html': '/studio/cooking',
  '/simulations/Drunk.html': '/studio/drunk',
  '/simulations/Dust.html': '/studio/dust',
  '/simulations/Fire.html': '/studio/fire',
  '/simulations/Oil.html': '/studio/oil',
  '/simulations/Oil-N.html': '/studio/oil-n',
  '/simulations/WeatherForecast.html': '/studio/weather'
};

const path = aliases[location.pathname] ?? (location.pathname.replace(/\.html$/, '').replace(/(.)\/$/, '$1') || '/');
const Page = lazy(pages[path] ?? pages['/']);

createRoot(document.getElementById('root')!).render(<Suspense fallback={null}><Page /></Suspense>);
