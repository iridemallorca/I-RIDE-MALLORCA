import { useEffect, useRef, useState } from 'react';
import { ExternalLink, Minus, Plus, Maximize2 } from 'lucide-react';
import { officialMap } from '@/data/official-cycling-routes';

// Public, original cartography from Consell de Mallorca. The same-origin proxy is
// restricted to this one PDF; no route geometry is estimated or redrawn.
const pdfPath = '/cycling-guide/official-network-map.pdf';
const pdfModule = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/4.10.38/pdf.min.mjs';
const workerModule = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/4.10.38/pdf.worker.min.mjs';

export default function OfficialNetworkMap() {
  const container = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [page, setPage] = useState<any>(null);
  const [width, setWidth] = useState(0);
  const [zoom, setZoom] = useState(1);
  const [visible, setVisible] = useState(false);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    const element = container.current;
    if (!element) return;
    const measure = () => setWidth(element.clientWidth);
    measure();
    const resize = new ResizeObserver(measure);
    resize.observe(element);
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) {
        setVisible(true);
        observer.disconnect();
      }
    }, { rootMargin: '300px' });
    observer.observe(element);
    return () => { resize.disconnect(); observer.disconnect(); };
  }, []);
  useEffect(() => {
    if (!visible) return;
    let disposed = false;
    let task: any;
    let timer: number | undefined;
    (async () => {
      try {
        timer = window.setTimeout(() => { if (!disposed) setFailed(true); }, 35000);
        const pdf = await import(/* @vite-ignore */ pdfModule);
        if (disposed) return;
        pdf.GlobalWorkerOptions.workerSrc = workerModule;
        task = pdf.getDocument({ url: pdfPath, isEvalSupported: false });
        const document = await task.promise;
        const firstPage = await document.getPage(1);
        if (!disposed) { setPage(firstPage); setFailed(false); }
      } catch { if (!disposed) setFailed(true); }
      finally { if (timer !== undefined) window.clearTimeout(timer); }
    })();
    return () => { disposed = true; if (timer !== undefined) window.clearTimeout(timer); task?.destroy(); };
  }, [visible]);

  useEffect(() => {
    if (!page || !canvas.current || width < 1) return;
    let disposed = false;
    const base = page.getViewport({ scale: 1 });
    const displayWidth = Math.max(1, width - 2) * zoom;
    const scale = displayWidth / base.width;
    const viewport = page.getViewport({ scale });
    // High-DPI rendering with a bounded bitmap size.
    const ratio = Math.min(window.devicePixelRatio || 1, 2, 5200 / Math.max(viewport.width, viewport.height));
    const target = canvas.current;
    const ctx = target.getContext('2d');
    if (!ctx) { setFailed(true); return; }
    target.width = Math.max(1, Math.floor(viewport.width * ratio));
    target.height = Math.max(1, Math.floor(viewport.height * ratio));
    target.style.width = viewport.width + 'px';
    target.style.height = viewport.height + 'px';
    const render = page.render({ canvasContext: ctx, viewport, transform: [ratio, 0, 0, ratio, 0, 0] });
    render.promise.then(() => { if (!disposed) { setReady(true); setFailed(false); } }).catch((error: Error) => {
      if (!disposed && error.name !== 'RenderingCancelledException') setFailed(true);
    });
    return () => { disposed = true; render.cancel(); };
  }, [page, width, zoom]);

  function reset() {
    setZoom(1);
    container.current?.scrollTo({ top: 0, left: 0 });
  }
  const control = 'inline-flex items-center justify-center gap-1 rounded-lg border bg-white px-3 py-2 text-sm font-semibold hover:border-red-600 disabled:opacity-40';
  return <section className="mt-8 rounded-2xl border bg-white p-4 shadow-sm md:p-6" aria-labelledby="network-map-heading">
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div><h2 id="network-map-heading" className="text-2xl font-bold">Complete cycling network map</h2><p className="mt-1 text-sm text-neutral-600">The original official map shows all 16 signposted routes and their route codes.</p></div>
      <a href={officialMap} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-xl bg-red-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-800"><ExternalLink className="h-4 w-4" aria-hidden="true" /> Open full-size PDF</a>
    </div>
    <div className="mt-4 flex flex-wrap items-center gap-2" aria-label="Map zoom controls">
      <button className={control} type="button" disabled={!ready || zoom <= 1} onClick={() => setZoom(v => Math.max(1, v - 0.5))} aria-label="Zoom out"><Minus className="h-4 w-4" aria-hidden="true" /></button>
      <span className="min-w-[3.5rem] text-center text-sm font-semibold" aria-live="polite">{Math.round(zoom * 100)}%</span>
      <button className={control} type="button" disabled={!ready || zoom >= 5} onClick={() => setZoom(v => Math.min(5, v + 0.5))} aria-label="Zoom in"><Plus className="h-4 w-4" aria-hidden="true" /></button>
      <button className={control} type="button" disabled={!ready} onClick={reset}><Maximize2 className="h-4 w-4" aria-hidden="true" /> Fit map</button>
      <span className="text-xs text-neutral-600">Zoom in and scroll or swipe to explore.</span>
    </div>
    <div ref={container} className="relative mt-3 max-h-[75vh] min-h-[220px] overflow-auto rounded-xl border bg-neutral-100" style={{ overscrollBehavior: 'contain' }}>
      {!ready && !failed && <div role="status" className="flex min-h-[300px] items-center justify-center p-5 text-center text-sm text-neutral-600">Loading the official network map…</div>}
      <canvas ref={canvas} role="img" aria-label="Official Mallorca map showing all 16 signposted cycling itineraries" className={ready && !failed ? 'block max-w-none' : 'hidden'} />
      {failed && <div className="p-4"><p role="status" className="mb-3 text-sm text-neutral-700">The interactive preview could not load. View the official PDF below or open the full-size original.</p><iframe src={officialMap + '#view=Fit'} title="Official Mallorca cycling network PDF map" className="h-[60vh] min-h-[300px] w-full rounded border bg-white" /></div>}
    </div>
    <p className="mt-3 text-xs text-neutral-600">Source: <a href={officialMap} className="text-red-700 underline">Consell de Mallorca — Pla de Vies Ciclistes, official network cartography</a>. Map is the original published plan, not live road-status information.</p>
  </section>;
}
