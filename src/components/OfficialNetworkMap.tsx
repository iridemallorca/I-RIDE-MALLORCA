import { useEffect, useRef, useState } from 'react';
import { ExternalLink, Minus, Plus, Maximize2 } from 'lucide-react';
import { officialRoutes, regions, grades } from '@/data/official-cycling-routes';
import { mapSheets, type MapSheet } from '@/data/official-map-sheets';

// Official PDF sheets: original mapped roads, not an estimated GPS overlay.
const pdfModule = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/4.10.38/pdf.min.mjs';
const workerModule = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/4.10.38/pdf.worker.min.mjs';

function MapViewer({ sheet }: { sheet: MapSheet }) {
  const container = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [page, setPage] = useState<any>(null);
  const [width, setWidth] = useState(0);
  const [zoom, setZoom] = useState(1);
  const [visible, setVisible] = useState(false);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [fallbackLoaded, setFallbackLoaded] = useState(false);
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
        task = pdf.getDocument({ url: sheet.proxy, isEvalSupported: false, disableAutoFetch: true, disableStream: true });
        const document = await task.promise;
        const firstPage = await document.getPage(sheet.page);
        if (!disposed) { setPage(firstPage); setFailed(false); }
      } catch { if (!disposed) setFailed(true); }
      finally { if (timer !== undefined) window.clearTimeout(timer); }
    })();
    return () => { disposed = true; if (timer !== undefined) window.clearTimeout(timer); task?.destroy(); };
  }, [visible, sheet]);

  useEffect(() => {
    if (!page || !canvas.current || width < 1) return;
    let disposed = false;
    const base = page.getViewport({ scale: 1 });
    const fitWidth = Math.min(Math.max(1, width - 2), Math.max(220, window.innerHeight * 0.75 - 4) * base.width / base.height);
    const displayWidth = fitWidth * zoom;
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
  const canZoom = (ready && !failed) || (failed && fallbackLoaded);
  return <>
    <div className="mt-4 flex flex-wrap items-center gap-2" aria-label="Map zoom controls">
      <button className={control} type="button" disabled={!canZoom || zoom <= 1} onClick={() => setZoom(v => Math.max(1, v - 0.5))} aria-label="Zoom out"><Minus className="h-4 w-4" aria-hidden="true" /></button>
      <span className="min-w-[3.5rem] text-center text-sm font-semibold" aria-live="polite">{Math.round(zoom * 100)}%</span>
      <button className={control} type="button" disabled={!canZoom || zoom >= 5} onClick={() => setZoom(v => Math.min(5, v + 0.5))} aria-label="Zoom in"><Plus className="h-4 w-4" aria-hidden="true" /></button>
      <button className={control} type="button" disabled={!canZoom} onClick={reset}><Maximize2 className="h-4 w-4" aria-hidden="true" /> Fit map</button>
      <span className="text-xs text-neutral-600">Zoom in and scroll or swipe to explore.</span>
    </div>
    <div ref={container} className="relative mt-3 max-h-[75vh] min-h-[220px] overflow-auto rounded-xl border bg-neutral-100" style={{ overscrollBehavior: 'contain' }}>
      {!ready && !failed && <div role="status" className="flex min-h-[300px] items-center justify-center p-5 text-center text-sm text-neutral-600">Loading selected map…</div>}
      <canvas ref={canvas} role="img" aria-label={sheet.title + " — official cycling map"} className={ready && !failed ? 'mx-auto block max-w-none' : 'hidden'} />
      {failed && (sheet.fallbackImage ? <div><p role="status" className="p-3 text-sm text-neutral-700">Showing the regional map from MallorcaBike. The official PDF is available above.</p><img src={sheet.fallbackImage} onLoad={() => setFallbackLoaded(true)} alt={sheet.title + " — four regional routes"} style={{ width: Math.max(1, width - 2) * zoom + 'px', maxWidth: 'none' }} className="block mx-auto" /></div> : <div className="p-4"><p role="status" className="mb-3 text-sm text-neutral-700">The interactive preview could not load. Open the full-size original above.</p><iframe src={sheet.source + '#view=Fit'} title={sheet.title + " official PDF"} className="h-[60vh] min-h-[300px] w-full rounded border bg-white" /></div>)}
    </div>
    <p className="mt-3 text-xs text-neutral-600">Source: <a href={sheet.source} className="text-red-700 underline">Consell de Mallorca — Pla de Vies Ciclistes</a>{failed && sheet.fallbackImage ? <>; regional preview: <a href={sheet.fallbackImage} className="text-red-700 underline">MallorcaBike</a></> : null}. Published cartography, not live road-status information.</p>
  </>;
}

export default function OfficialNetworkMap({ selection, onSelectionChange }: { selection: string; onSelectionChange: (value: string) => void }) {
  const sheet = mapSheets[selection] ?? mapSheets.all;
  const region = selection === 'all' ? '' : selection[0];
  const route = officialRoutes.find(item => item.code === selection);
  const options = officialRoutes.filter(item => !region || item.region === region);
  return <section id="network-map" className="mt-8 scroll-mt-6 rounded-2xl border bg-white p-4 shadow-sm md:p-6" aria-labelledby="network-map-heading">
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div><h2 id="network-map-heading" className="text-2xl font-bold">Complete cycling network map</h2><p className="mt-1 text-sm text-neutral-600">Select a riding area or a route to show only its published map.</p></div>
      <a href={sheet.source} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-xl bg-red-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-800"><ExternalLink className="h-4 w-4" aria-hidden="true" /> Open selected map (PDF)</a>
    </div>
    <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Map areas">
      <button type="button" onClick={() => onSelectionChange('all')} aria-pressed={!region} className={'rounded-full border px-4 py-2 text-sm font-semibold ' + (!region ? 'bg-red-700 border-red-700 text-white' : 'bg-white hover:border-red-600')}>All Mallorca</button>
      {Object.entries(regions).map(([key, name]) => <button key={key} type="button" onClick={() => onSelectionChange(key)} aria-pressed={region === key} className={'rounded-full border px-4 py-2 text-sm font-semibold ' + (region === key ? 'bg-red-700 border-red-700 text-white' : 'bg-white hover:border-red-600')}>{name}</button>)}
    </div>
    <label className="mt-4 block text-sm font-medium">Select an individual route
      <select value={route?.code ?? ''} onChange={event => onSelectionChange(event.target.value || region || 'all')} className="mt-2 block w-full max-w-xl rounded-xl border border-neutral-300 bg-white px-3 py-2.5">
        <option value="">All routes in {region ? regions[region as keyof typeof regions] : 'Mallorca'}</option>
        {options.map(item => <option key={item.code} value={item.code}>{item.code} — {item.name}</option>)}
      </select>
    </label>
    <div className="mt-4 flex flex-wrap items-center gap-2 rounded-xl bg-neutral-50 p-3" aria-live="polite">
      <span className="font-semibold">{sheet.title}</span><span className="text-sm text-neutral-600">· {sheet.count} {sheet.count === 1 ? 'route' : 'routes'}</span>
      {route && <><span className={'rounded-full px-3 py-1 text-xs font-semibold ' + grades[route.grade].style}>{grades[route.grade].label}</span><span className="text-sm font-medium">{route.distance} km · +{route.ascent.toLocaleString('en-GB')} m</span></>}
    </div>
    <MapViewer key={selection} sheet={sheet} />
  </section>;
}
