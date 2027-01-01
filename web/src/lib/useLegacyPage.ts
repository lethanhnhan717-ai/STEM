import { useEffect } from 'react';

interface PageOptions {
  title: string;
  accent: string;
  className: string;
}

let started = false;

const documentLoaded = () => new Promise<void>((resolve) => {
  if (document.readyState === 'complete') resolve();
  else window.addEventListener('load', () => resolve(), { once: true });
});

/**
 * Boots the imperative engines of a page once its JSX is in the DOM.
 * Every route is a full document load, so one document only ever runs one set of engines.
 */
export function useLegacyPage({ title, accent, className }: PageOptions, engines: (() => Promise<unknown>)[]) {
  useEffect(() => {
    if (started) return;
    started = true;
    document.title = title;
    if (accent) document.body.dataset.accent = accent;
    if (className) document.body.className = className;

    (async () => {
      await documentLoaded();
      for (const load of engines) await load();
      // The engines initialise from these events, which already fired before they were imported.
      document.dispatchEvent(new Event('DOMContentLoaded', { bubbles: true }));
      window.dispatchEvent(new Event('load'));
    })();
  }, [title, accent, className, engines]);
}
