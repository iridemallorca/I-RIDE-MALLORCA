import JerseyPromo from './JerseyPromo';
import { mtbRoutesPath, gravelRoutesPath } from '@/data/offroad-routes';
import { useState } from 'react';
import OfficialNetworkMap from './OfficialNetworkMap';
import { Bike, Download, Mountain, Map, ArrowUpRight } from 'lucide-react';
import { cyclingGuidePath } from '@/data/cycling-guide';
import { officialRoutes, officialPlan, officialMap, trackDirectory, regions, grades } from '@/data/official-cycling-routes';

const field = 'mt-2 w-full rounded-xl border border-neutral-300 bg-white px-3 py-2.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-red-600';
const normalize = (value: string) => value.toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu, '');

export default function OfficialCyclingRoutes() {
  const [query, setQuery] = useState('');
  const [region, setRegion] = useState('');
  const [grade, setGrade] = useState('');
  const [mapSelection, setMapSelection] = useState('all');
  const showOnMap = (code: string) => { setMapSelection(code); document.getElementById('network-map')?.scrollIntoView({ behavior: 'smooth', block: 'start' }); };
  const matches = officialRoutes.filter(route => (!region || route.region === region) && (!grade || route.grade === grade) && normalize(route.code + ' ' + route.name + ' ' + route.description).includes(normalize(query.trim())));
  return <>
    <nav aria-label="Breadcrumb" className="mb-6 text-sm text-neutral-600"><a href="/" className="hover:underline">Home</a> / <a className="hover:underline" href={cyclingGuidePath}>Cycling Guide</a> / <span aria-current="page">Official Cycling Routes</span></nav>
    <h1 className="text-3xl font-bold md:text-5xl">Mallorca Official Cycling Routes</h1>
    <div aria-hidden="true" className="mt-4 h-1 w-24 rounded bg-gradient-to-r from-red-500 to-yellow-400" />
    <p className="mt-5 max-w-3xl text-lg leading-relaxed text-neutral-700">Discover Mallorca’s 16 signposted cycling itineraries, from quiet village roads and lighthouse rides to hilltop sanctuaries and the iconic Serra de Tramuntana. The Consell de Mallorca’s cycling network covers approximately 1,732 km. These are road cycling itineraries, often shared with motor traffic, not exclusively protected cycle paths.</p>
    <div className="mt-6 flex flex-wrap gap-3">
      <a href={officialMap} className="inline-flex items-center gap-2 rounded-xl bg-red-700 px-5 py-3 font-semibold text-white hover:bg-red-800"><Map className="h-4 w-4" aria-hidden="true" /> Official network map (PDF)</a>
      <a href={officialPlan} className="inline-flex items-center gap-2 rounded-xl border bg-white px-5 py-3 font-semibold hover:border-red-600">Official cycling plan <ArrowUpRight className="h-4 w-4" aria-hidden="true" /></a>
    </div>
    <nav aria-label="Other route types" className="mt-5 flex flex-wrap gap-2"><a href={mtbRoutesPath} className="rounded-full border bg-white px-4 py-2 text-sm font-semibold hover:border-red-600">MTB Routes</a><a href={gravelRoutesPath} className="rounded-full border bg-white px-4 py-2 text-sm font-semibold hover:border-red-600">Gravel Routes</a></nav>
    <JerseyPromo />
    <OfficialNetworkMap selection={mapSelection} onSelectionChange={setMapSelection} />
    <section className="mt-8 rounded-2xl border bg-white p-4 shadow-sm md:p-6" aria-labelledby="difficulty-ranking">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div><h2 id="difficulty-ranking" className="text-2xl font-bold">All 16 routes ranked by difficulty</h2><p className="mt-1 text-sm text-neutral-600">Official difficulty colours; ascending elevation gain within each group.</p></div>
        <a href="/cycling-guide/difficulty-ranking.svg" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold hover:border-red-600"><ArrowUpRight className="h-4 w-4" aria-hidden="true" /> Open full-size graphic</a>
      </div>
      <a href="/cycling-guide/difficulty-ranking.svg" target="_blank" rel="noopener noreferrer" className="mt-4 block rounded-xl border bg-white">
        <img src="/cycling-guide/difficulty-ranking.svg" alt="All 16 routes ranked by official difficulty and ascending ascent within each category. Distance and ascent are listed for every route." width="1000" height="1116" loading="lazy" className="mx-auto h-auto w-full max-w-[850px]" />
      </a>
      <p className="mt-3 text-xs text-neutral-600">Ranking within each colour is editorial; distance, gradients and riding conditions also affect difficulty.</p>
    </section>
    <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {Object.entries(grades).map(([key, value]) => <button key={key} onClick={() => setGrade(grade === key ? '' : key)} aria-pressed={grade === key} className={'rounded-xl border bg-white p-4 text-left shadow-sm hover:border-red-600 ' + (grade === key ? 'ring-2 ring-red-600' : '')}><span className={'inline-block rounded-full px-3 py-1 text-xs font-semibold ' + value.style}>{value.label}</span><span className="mt-2 block font-semibold">{value.theme}</span></button>)}
    </div>
    <p className="mt-3 text-sm text-neutral-600">Difficulty colours are relative to the official itinerary network; even green routes can be long and hilly.</p>
    <div className="mt-8 grid gap-3 sm:grid-cols-3">
      <label className="text-sm font-medium">Search routes<input type="search" className={field} value={query} onChange={e => setQuery(e.target.value)} placeholder="e.g. A2 or Formentor" /></label>
      <label className="text-sm font-medium">Riding area<select value={region} onChange={e => { setRegion(e.target.value); setMapSelection(e.target.value || 'all'); }} className={field}><option value="">All areas</option>{Object.entries(regions).map(([key, name]) => <option key={key} value={key}>{name}</option>)}</select></label>
      <label className="text-sm font-medium">Difficulty<select value={grade} onChange={e => setGrade(e.target.value)} className={field}><option value="">All levels</option>{Object.entries(grades).map(([key, value]) => <option key={key} value={key}>{value.label}</option>)}</select></label>
    </div>
    <p role="status" className="mt-5 text-sm text-neutral-600">{matches.length} of {officialRoutes.length} routes</p>
    {matches.length === 0 && <p className="mt-4 rounded-xl border bg-white p-5">No routes match. Try clearing your filters.</p>}
    <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {matches.map(route => <article id={route.code.toLowerCase()} key={route.code} className="flex flex-col rounded-2xl border bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-center gap-2"><span className="rounded-md bg-neutral-100 px-2.5 py-1 font-bold">{route.code}</span><span className={'rounded-full px-3 py-1 text-xs font-semibold ' + grades[route.grade].style}>{grades[route.grade].label}</span></div>
        <p className="mt-3 text-xs font-semibold uppercase tracking-wide text-neutral-500">{regions[route.region]}</p>
        <h2 className="mt-1 text-xl font-bold">{route.name}</h2>
        <dl className="mt-4 grid grid-cols-2 gap-2 rounded-xl bg-neutral-50 p-3"><div><dt className="flex items-center gap-1 text-xs text-neutral-600"><Bike className="h-4 w-4" aria-hidden="true" /> Distance</dt><dd className="mt-1 font-bold">{route.distance.toLocaleString('en-GB')} km</dd></div><div><dt className="flex items-center gap-1 text-xs text-neutral-600"><Mountain className="h-4 w-4" aria-hidden="true" /> Ascent</dt><dd className="mt-1 font-bold">+{route.ascent.toLocaleString('en-GB')} m</dd></div></dl>
        <p className="mb-4 mt-4 leading-relaxed text-neutral-700">{route.description}</p>
        <div className="mt-auto space-y-2">
          <button type="button" onClick={() => showOnMap(route.code)} className="flex w-full items-center justify-center gap-2 rounded-xl border border-red-700 px-3 py-2.5 text-sm font-semibold text-red-700 hover:bg-red-50"><Map className="h-4 w-4" aria-hidden="true" /> Show on map</button>
          {route.gpx && <a href={route.gpx} className="flex items-center justify-center gap-2 rounded-xl bg-red-700 px-3 py-2.5 text-sm font-semibold text-white hover:bg-red-800"><Download className="h-4 w-4" aria-hidden="true" /> GPX (external source)</a>}
          <a href={route.archive} className="flex items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-sm font-semibold hover:border-red-600"><Download className="h-4 w-4" aria-hidden="true" /> GPS track archive (ZIP)</a>
          <p className="text-xs leading-relaxed text-neutral-600">{route.gpx ? 'Independent GPX reconstruction, not an official file. ' : ''}External archive contents not independently verified.</p>
        </div>
      </article>)}
    </div>
    <section className="mt-10 flex justify-center rounded-2xl border border-red-100 bg-red-50 p-5 sm:p-7">
      <a className="inline-flex w-full items-center justify-center gap-3 rounded-xl bg-red-700 px-6 py-4 text-center text-lg font-bold text-white shadow-sm transition-colors hover:bg-red-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-700 sm:w-auto sm:px-10" href="/routes/">Explore our Iconic Routes <ArrowUpRight className="h-5 w-5 shrink-0" aria-hidden="true" /></a>
    </section>
    <section className="mt-5 rounded-xl border border-neutral-200 bg-white/70 px-4 py-3 text-xs leading-relaxed text-neutral-600">
      <h2 className="text-sm font-semibold text-neutral-700">Route data &amp; downloads</h2>
      <p className="mt-1.5">The published distances and accumulated ascent come from the Consell de Mallorca’s <a href={officialPlan} className="text-red-700 underline">Pla de Vies Ciclistes</a>, rather than the external files. GPX reconstructions can differ from the signposted itinerary. Individual track archives are supplied by <a className="text-red-700 underline" href={trackDirectory}>MallorcaBike</a>; direct GPX files are linked from <a href="https://mallorcavelo.com/" className="text-red-700 underline">MallorcaVelo</a>. Files are hosted by their respective providers, not by I Ride Mallorca.</p>
      <p className="mt-1.5">Compare your downloaded track with the official map before riding. Check current road access, seasonal restrictions (particularly Cap de Formentor), traffic and weather. GPX files do not establish current road access or safety.</p>
    </section>
  </>;
}
