import JerseyPromo from './JerseyPromo';
import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowUpRight, Bike, Download, Map as MapIcon, Mountain } from 'lucide-react';
import { cyclingGuidePath } from '@/data/cycling-guide';
import { officialRoutesPath } from '@/data/official-cycling-routes';
import { offroadRoutes, mtbRoutesPath, gravelRoutesPath, type Discipline, type OffroadRoute } from '@/data/offroad-routes';
import { loadLeaflet, readSegments } from './RouteMap';

const grades = { Easy: 'bg-green-100 text-green-800', Moderate: 'bg-amber-100 text-amber-900', Hard: 'bg-red-100 text-red-800' };
const colors = { Easy: '#15803d', Moderate: '#b45309', Hard: '#b91c1c' };
const inputStyle = 'mt-2 block w-full rounded-xl border border-neutral-300 bg-white px-3 py-2.5 focus-visible:outline focus-visible:outline-red-600';
const action = 'inline-flex items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-sm font-semibold hover:border-red-600';
const sourceAction = 'inline-flex items-center justify-center gap-2 rounded-xl bg-red-700 px-3 py-2.5 text-sm font-semibold text-white hover:bg-red-800';

function readElevation(xml: string): number[] {
  const doc = new DOMParser().parseFromString(xml, 'application/xml');
  return Array.from(doc.getElementsByTagNameNS('*','trkpt')).map(p => {
    const value = p.getElementsByTagNameNS('*','ele')[0]?.textContent;
    return value?.trim() ? Number(value) : NaN;
  }).filter(Number.isFinite);
}

function OffroadMap({ routes, selected }: { routes: OffroadRoute[]; selected?: OffroadRoute }) {
  const ref = useRef<HTMLDivElement>(null);
  const fit = useRef<(() => void) | null>(null);
  const [status,setStatus] = useState('Loading route tracks…');
  const [profile,setProfile] = useState<number[]>([]);
  const [mapped,setMapped] = useState(0);
  const [retry,setRetry] = useState(0);
  const mappedRoutes = useMemo(() => (selected ? [selected] : routes).filter(r => r.mapGpx),[routes, selected]);
  useEffect(() => {
    if (!ref.current || !mappedRoutes.length) return;
    let disposed = false;
    let map: any;
    let resize: ResizeObserver | undefined;
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 25000);
    setStatus('Loading route tracks…'); setProfile([]); setMapped(0);
    (async () => {
      try {
        const L = await loadLeaflet();
        if (disposed || !ref.current) return;
        map = L.map(ref.current,{scrollWheelZoom:false}).setView([39.65,3.03],9);
        L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'}).addTo(map);
        resize = new ResizeObserver(()=>map.invalidateSize({pan:false})); resize.observe(ref.current);
        const results = await Promise.allSettled(mappedRoutes.map(async route => {
          const resp = await fetch(route.mapGpx!, {signal:controller.signal,credentials:'omit'});
          if (!resp.ok) throw new Error('Track unavailable');
          const xml = await resp.text();
          return {route, segments:readSegments(xml), elevations:readElevation(xml)};
        }));
        if (disposed) return;
        const layer = L.featureGroup().addTo(map);
        let count = 0;
        for (const result of results) if(result.status === 'fulfilled') {
          const {route,segments,elevations}=result.value;
          L.polyline(segments,{color:'#fff',weight:7,opacity:0.85,interactive:false}).addTo(layer);
          L.polyline(segments,{color:colors[route.grade],weight:4,opacity:0.95}).bindTooltip(route.name).addTo(layer);
          count++;
          if(selected) setProfile(elevations);
        }
        fit.current = () => { if(count) map.fitBounds(layer.getBounds(),{padding:[22,22],maxZoom:15}); };
        fit.current(); setMapped(count);
        setStatus(count === mappedRoutes.length ? '' : count ? 'Some source tracks could not load. Try again or open the source maps below.' : 'Track files are temporarily unavailable. Open the original source maps below.');
      } catch { if(!disposed) setStatus('Interactive map could not load. Open the original source maps below.'); }
      finally {window.clearTimeout(timer);}
    })();
    return () => { disposed=true; controller.abort(); window.clearTimeout(timer); resize?.disconnect(); fit.current=null; map?.remove(); };
  },[mappedRoutes,selected,retry]);
  if(selected?.embed) return <div className="mt-4"><iframe title={selected.name+' — source map and elevation profile'} src={selected.embed} loading="lazy" className="h-[480px] w-full rounded-xl border" /><p className="mt-2 text-xs text-neutral-600">Interactive route and elevation profile supplied by {selected.provider} via Ride with GPS.</p></div>;
  if (!mappedRoutes.length) return <div className="mt-4 rounded-xl border bg-neutral-50 p-5 text-sm">{selected ? <>A combined-map track has not yet been verified. <a className="font-semibold text-red-700 underline" href={selected.source}>Open the publisher’s route guide, map and downloads.</a></> : 'No verified GPX previews in the selected filters. Open the individual source maps below.'}</div>;
  const min=Math.min(...profile), max=Math.max(...profile);
  const graph=profile.length > 1 ? profile.filter((_,i)=>i===profile.length-1||i%Math.max(1,Math.floor(profile.length/200))===0) : [];
  return <>
    <div className="mt-4 flex flex-wrap items-center justify-between gap-2"><p className="text-xs text-neutral-600" role="status">{mapped} of {mappedRoutes.length} available GPX tracks loaded · use +/− or pinch to zoom</p><button type="button" onClick={()=>fit.current?.()} className={action}>Fit routes</button></div>
    <div className="relative isolate mt-2 overflow-hidden rounded-xl border bg-neutral-100"><div ref={ref} role="region" aria-label="Interactive off-road cycling route map" className="h-[420px] w-full md:h-[520px]" style={{zIndex:0}} /></div>
    {status && <p role="status" className="mt-2 text-sm text-neutral-600">{status} <button className="font-semibold text-red-700 underline" type="button" onClick={()=>setRetry(v=>v+1)}>Retry</button></p>}
    <div className="mt-3 flex flex-wrap gap-4 text-xs text-neutral-600">{Object.entries(colors).map(([label,color])=><span key={label}><span style={{color}}>●</span> {label}</span>)}</div>
    {selected && graph.length>1 && <div className="mt-5 rounded-xl border bg-neutral-50 p-4"><h3 className="font-bold">Elevation profile</h3><p className="text-xs text-neutral-600">Recorded elevation: {Math.round(min)}–{Math.round(max)} m · horizontal axis shows track-point progression, not distance.</p><svg viewBox="0 0 600 120" role="img" aria-label="Elevation profile of selected route" className="mt-3 w-full"><polyline fill="none" stroke="#b91c1c" strokeWidth="3" points={graph.map((v,i)=>`${10+i/(graph.length-1)*580},${110-(v-min)/Math.max(1,max-min)*100}`).join(' ')} /></svg></div>}
  </>;
}

export default function OffroadRoutes({discipline}:{discipline:Discipline}) {
  const mtb = discipline === 'mtb';
  const all = useMemo(()=>offroadRoutes.filter(r=>r.disciplines.includes(discipline)),[discipline]);
  const [region,setRegion]=useState('');
  const [grade,setGrade]=useState('');
  const [query,setQuery]=useState('');
  const [selection,setSelection]=useState('');
  const normalize=(v:string)=>v.toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu,'');
  const matches = useMemo(()=>all.filter(r=>(!region||r.region===region)&&(!grade||r.grade===grade)&&normalize(r.name+' '+r.description+' '+r.surface).includes(normalize(query.trim()))),[all,region,grade,query]);
  const selected = matches.find(r=>r.id===selection);
  const label = mtb ? 'MTB Routes' : 'Gravel Routes';
  function show(id:string){setSelection(id);document.getElementById('offroad-map')?.scrollIntoView({behavior:'smooth',block:'start'});}
  return <>
    <nav aria-label="Breadcrumb" className="mb-6 text-sm text-neutral-600"><a href="/">Home</a> / <a href={cyclingGuidePath}>Cycling Guide</a> / <span aria-current="page">{label}</span></nav>
    <h1 className="text-3xl font-bold md:text-5xl">Mallorca {label}</h1><div className="mt-4 h-1 w-24 rounded bg-gradient-to-r from-red-500 to-yellow-400" />
    <p className="mt-5 max-w-3xl text-lg leading-relaxed text-neutral-700">{mtb?'Discover Mallorca beyond asphalt: coastal tracks, woodland trails and challenging mountain terrain. Compare a curated collection of tourism-published MTB itineraries.':'Explore the quiet countryside on mixed surfaces, from the former railway greenway to longer gravel adventures in the north and central Mallorca.'}</p>
    <nav aria-label="Route types" className="mt-6 flex flex-wrap gap-2">{[[officialRoutesPath,'Official Cycling Routes'],[mtbRoutesPath,'MTB Routes'],[gravelRoutesPath,'Gravel Routes']].map(([path,name])=><a key={path} href={path} aria-current={name===label?'page':undefined} className={'rounded-full border px-4 py-2 text-sm font-semibold '+(name===label?'border-red-700 bg-red-700 text-white':'bg-white hover:border-red-600')}>{name}</a>)}</nav>
    <JerseyPromo />
    <div className="mt-8 grid gap-3 sm:grid-cols-3">
      <label className="text-sm font-semibold">Search routes<input className={inputStyle} type="search" placeholder="Search name or terrain" value={query} onChange={e=>{setQuery(e.target.value);setSelection('');}} /></label>
      <label className="text-sm font-semibold">Riding area<select className={inputStyle} value={region} onChange={e=>{setRegion(e.target.value);setSelection('');}}><option value="">All areas</option>{[...new Set(all.map(r=>r.region))].map(r=><option key={r}>{r}</option>)}</select></label>
      <label className="text-sm font-semibold">Difficulty<select className={inputStyle} value={grade} onChange={e=>{setGrade(e.target.value);setSelection('');}}><option value="">All levels</option>{Object.keys(grades).map(g=><option key={g}>{g}</option>)}</select></label>
    </div>
    <section id="offroad-map" className="mt-6 scroll-mt-6 rounded-2xl border bg-white p-4 shadow-sm md:p-6">
      <h2 className="text-2xl font-bold">Interactive {mtb?'MTB':'gravel'} route map</h2><p className="mt-1 text-sm text-neutral-600">Select a region above or an individual route below. The combined map displays verified GPX previews only; other routes link to their original publisher maps.</p>
      <label className="mt-4 block text-sm font-semibold">Select an individual route<select className={inputStyle} value={selected?.id??''} onChange={e=>setSelection(e.target.value)}><option value="">All mapped routes in selection</option>{matches.map(r=><option value={r.id} key={r.id}>{r.name}{r.mapGpx?'':r.embed?' — source interactive map':' — source map'}</option>)}</select></label>
      <OffroadMap key={selected?.id??'all'} routes={matches} selected={selected}/>
      <p className="mt-3 text-xs text-neutral-600">Route sources: {mtb?'Visit Capdepera, Artà Travel and Spain by Bike':'Spain by Bike, Visit Capdepera and Mallorca Gravel'}. Not live access or trail-status information.</p>
    </section>
    <p role="status" className="mt-6 text-sm text-neutral-600">{matches.length} of {all.length} routes · difficulty is editorial, based on publisher grade, terrain and distance.</p>
    {matches.length===0&&<p className="mt-4 rounded-xl border bg-white p-5">No routes match. Clear your filters.</p>}
    <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {matches.map(r=><article key={r.id} className="flex flex-col rounded-2xl border bg-white p-5 shadow-sm">
        <div className="flex items-center justify-between gap-2"><span className="text-xs font-semibold uppercase tracking-wide text-neutral-500">{r.region}</span><span className={'rounded-full px-3 py-1 text-xs font-bold '+grades[r.grade]}>{r.grade}</span></div>
        <h2 className="mt-3 text-xl font-bold">{r.name}</h2>
        <dl className="mt-4 grid grid-cols-2 gap-2 rounded-xl bg-neutral-50 p-3"><div><dt className="flex items-center gap-1 text-xs text-neutral-600"><Bike className="h-4 w-4"/>Distance</dt><dd className="mt-1 font-bold">{r.distance} km</dd></div><div><dt className="flex items-center gap-1 text-xs text-neutral-600"><Mountain className="h-4 w-4"/>Ascent</dt><dd className="mt-1 font-bold">{r.ascent!==undefined? '+'+r.ascent+' m':'Not verified'}</dd></div></dl>
        <p className="mt-3 text-sm font-semibold">{r.surface}</p><p className="mb-4 mt-2 leading-relaxed text-neutral-700">{r.description}</p>
        <div className="mt-auto flex flex-col gap-2"><button className={action+' text-red-700'} onClick={()=>show(r.id)}><MapIcon className="h-4 w-4"/>{r.mapGpx||r.embed?'Show on map':'View source map options'}</button>
        {r.gpx?<a className={sourceAction} href={r.gpx} download={r.gpx.startsWith('/')?true:undefined}><Download className="h-4 w-4"/>Download GPX {r.gpx.startsWith('/')?'':'(source)'}</a>:<a className={sourceAction} href={r.source}><Download className="h-4 w-4"/> GPX &amp; map at source</a>}
        <a href={r.source} className="mt-1 text-xs text-neutral-600 underline">{r.provider} · Original route information</a></div>
      </article>)}
    </div>
    <section className="mt-8 rounded-xl border bg-amber-50 p-5 text-sm leading-relaxed text-neutral-800"><h2 className="font-bold">Before you ride</h2><p className="mt-2">This is a curated collection, not an island-wide signposted MTB network. Local routes may cross private or protected land: follow signs, check current permissions, and never cross locked gates or ride prohibited paths. In the <a className="text-red-700 underline" href="https://www.caib.es/sites/espaisnaturalsprotegits/es/parque_natural_de_la_peninsula_de_levante/">Llevant Natural Park</a>, use only permitted routes. Yield to walkers and check weather, surfaces and your equipment. Publisher distances and ascent may differ from GPS readings. GPX downloads are supplied by the original providers except Via Verde, converted from Spain by Bike’s published route coordinates.</p></section>
    <section className="mt-8 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-red-100 bg-red-50 p-5"><div><h2 className="text-xl font-bold">Explore more of Mallorca</h2><p className="mt-1 text-sm text-neutral-700">Find your next ride and wear the memory.</p></div><a href="/routes/" className={sourceAction}>Explore our Iconic Routes <ArrowUpRight className="h-4 w-4"/></a></section>
  </>;
}
