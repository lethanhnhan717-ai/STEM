import { useEffect, useRef, useState } from 'react';

interface LegacySimulationHostProps {
  file: string;
  title: string;
}

function resolveAsset(reference: string, pageUrl: string) {
  return new URL(reference, pageUrl).href;
}

function loadScript(source: HTMLScriptElement, pageUrl: string) {
  return new Promise<HTMLScriptElement>((resolve, reject) => {
    const script = document.createElement('script');
    for (const attribute of source.attributes) {
      if (attribute.name === 'src') continue;
      script.setAttribute(attribute.name, attribute.value);
    }
    script.async = false;
    if (source.src || source.getAttribute('src')) {
      script.src = resolveAsset(source.getAttribute('src')!, pageUrl);
      script.onload = () => resolve(script);
      script.onerror = () => reject(new Error(`Không tải được script: ${script.src}`));
      document.body.appendChild(script);
    } else {
      script.textContent = source.textContent;
      document.body.appendChild(script);
      resolve(script);
    }
  });
}

export default function LegacySimulationHost({ file, title }: LegacySimulationHostProps) {
  const container = useRef<HTMLDivElement>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    const added: Element[] = [];
    let cancelled = false;
    const pageUrl = new URL(`/simulations/${file}`, location.origin).href;

    async function mount() {
      const response = await fetch(pageUrl);
      if (!response.ok) throw new Error(`Không tải được mô phỏng: HTTP ${response.status}`);
      const page = new DOMParser().parseFromString(await response.text(), 'text/html');
      if (cancelled || !container.current) return;
      document.title = page.title || title;
      document.body.dataset.accent = page.body.dataset.accent || '';

      for (const link of page.head.querySelectorAll<HTMLLinkElement>('link[rel="stylesheet"]')) {
        const clone = document.createElement('link');
        clone.rel = 'stylesheet';
        clone.href = resolveAsset(link.getAttribute('href')!, pageUrl);
        document.head.appendChild(clone);
        added.push(clone);
      }

      // React owns this mount point; each scientific engine owns the DOM within it.
      // Route changes reload the document so engines with global listeners cannot overlap.
      const body = page.body.cloneNode(true) as HTMLElement;
      body.querySelectorAll('script').forEach((script) => script.remove());
      container.current.replaceChildren(...Array.from(body.childNodes));

      const scripts = [...page.head.querySelectorAll('script'), ...page.body.querySelectorAll('script')];
      for (const source of scripts) {
        if (cancelled) return;
        added.push(await loadScript(source, pageUrl));
      }
      document.dispatchEvent(new Event('DOMContentLoaded'));
      window.dispatchEvent(new Event('load'));
    }

    mount().catch((cause: unknown) => setError(cause instanceof Error ? cause.message : 'Không tải được mô phỏng.'));
    return () => {
      cancelled = true;
      for (const element of added) element.remove();
      container.current?.replaceChildren();
    };
  }, [file, title]);

  return <>{error && <div role="alert" className="legacy-error">{error} <a href={`/simulations/${file}`}>Mở trang gốc</a></div>}<div ref={container} className="legacy-simulation" /></>;
}
