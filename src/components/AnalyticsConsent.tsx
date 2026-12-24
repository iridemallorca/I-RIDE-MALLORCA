import { useEffect, useState } from 'react';

const ID = 'G-ZGL1HZWRS0';
const KEY = 'irm-analytics-consent-v2';
const LIFETIME = 180 * 24 * 60 * 60 * 1000;
const denied = { analytics_storage: 'denied', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' };
type Choice = 'accepted' | 'rejected';
type AnalyticsWindow = Window & { dataLayer?: unknown[]; gtag?: (...args: unknown[]) => void; 'ga-disable-G-ZGL1HZWRS0'?: boolean };

function readChoice(): Choice | null {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (saved && Date.now() - saved.time >= 0 && Date.now() - saved.time < LIFETIME &&
        (saved.choice === 'accepted' || saved.choice === 'rejected')) return saved.choice;
  } catch { /* Storage is optional; fail closed. */ }
  return null;
}
// Only fixed event names and public catalogue slugs are accepted; no form data or identifiers.
type BusinessEvent = 'generate_lead' | 'newsletter_signup' | 'community_engagement';
type CommunityAction = 'chat_message' | 'ride_post' | 'route_upload';
function analyticsEnabled() {
  return typeof window !== 'undefined' && readChoice() === 'accepted' &&
    ['www.iridemallorca.com', 'iridemallorca.com'].includes(location.hostname) &&
    !!document.getElementById('irm-ga4') && !(window as AnalyticsWindow)['ga-disable-G-ZGL1HZWRS0'];
}
export function trackBusinessEvent(name: BusinessEvent, action?: CommunityAction) {
  if (!analyticsEnabled()) return;
  try {
    (window as AnalyticsWindow).gtag?.('event', name,
      name === 'community_engagement' && action ? { community_action: action } : {});
  } catch { /* Analytics must never interrupt site functionality. */ }
}
// A request is a lead, not a purchase. Allow delivery briefly before navigation.
export function trackOrderRequest(): Promise<void> {
  if (!analyticsEnabled()) return Promise.resolve();
  return new Promise(resolve => {
    const timer = window.setTimeout(resolve, 600);
    const done = () => { window.clearTimeout(timer); resolve(); };
    try {
      (window as AnalyticsWindow).gtag?.('event', 'generate_lead', {
        lead_source: 'jersey_order_request', event_callback: done, event_timeout: 500
      });
    } catch { done(); }
  });
}
function removeAnalyticsCookies() {
  for (const entry of document.cookie.split(';')) {
    const name = entry.split('=')[0].trim();
    if (name !== '_ga' && !name.startsWith('_ga_')) continue;
    for (const domain of ['', '; Domain=' + location.hostname, '; Domain=iridemallorca.com']) {
      document.cookie = name + '=; Max-Age=0; Path=/' + domain + '; SameSite=Lax; Secure';
    }
  }
}

function startAnalytics() {
  // Do not load analytics in previews, development or before an explicit opt-in.
  if (!['www.iridemallorca.com', 'iridemallorca.com'].includes(location.hostname)) return;
  const w = window as AnalyticsWindow;
  if (document.getElementById('irm-ga4')) return;
  w['ga-disable-G-ZGL1HZWRS0'] = false;
  w.dataLayer = w.dataLayer || [];
  w.gtag = function () { w.dataLayer!.push(arguments); };
  const gtag = w.gtag;
  gtag('consent', 'default', denied);
  gtag('consent', 'update', { ...denied, analytics_storage: 'granted' });
  gtag('js', new Date());
  let referrer = '';
  try { if (document.referrer) referrer = new URL(document.referrer).origin + '/'; } catch { /* no referrer */ }
  // Exclude query strings and hashes, including any identifiers entered by users.
  gtag('config', ID, {
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
    page_location: location.origin + location.pathname,
    page_referrer: referrer,
    cookie_expires: LIFETIME / 1000,
    cookie_update: false
  });
  const script = document.createElement('script');
  script.id = 'irm-ga4';
  script.async = true;
  script.src = 'https://www.googletagmanager.com/gtag/js?id=' + ID;
  document.head.appendChild(script);
  const jersey = location.pathname.match(/^\/jerseys\/(sunset|pink|white)\/?$/)?.[1];
  if (jersey) gtag('event', 'view_item', { items: [{ item_id: jersey, item_name: 'Mallorca Cycling Jersey - ' + jersey }] });
}

function stopAnalytics() {
  const w = window as AnalyticsWindow;
  w['ga-disable-G-ZGL1HZWRS0'] = true;
  w.gtag?.('consent', 'update', denied);
  removeAnalyticsCookies();
  // Reload to completely unload the previously loaded external tag.
  if (document.getElementById('irm-ga4')) location.reload();
}

export default function AnalyticsConsent() {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const choice = readChoice();
    if (choice === 'accepted') startAnalytics();
    else {
      (window as AnalyticsWindow)['ga-disable-G-ZGL1HZWRS0'] = true;
      removeAnalyticsCookies();
      if (!choice) setOpen(true);
    }
    function settings(event: MouseEvent) {
      if (event.target instanceof Element && event.target.closest('[data-analytics-settings]')) setOpen(true);
    }
    function storage(event: StorageEvent) {
      if (event.key !== KEY && event.key !== null) return;
      if (readChoice() === 'accepted') { startAnalytics(); setOpen(false); }
      else { stopAnalytics(); setOpen(!readChoice()); }
    }
    // Only measure clicks on public, static GPX files, not user-uploaded tracks or form data.
    function download(event: MouseEvent) {
      if (!(event.target instanceof Element) || readChoice() !== 'accepted') return;
      const anchor = event.target.closest<HTMLAnchorElement>('a[href]');
      if (!anchor) return;
      const url = new URL(anchor.href, location.origin);
      if (url.origin === location.origin && /^\/routes\/gpx\/[a-z0-9._-]+\.gpx$/i.test(url.pathname)) {
        (window as AnalyticsWindow).gtag?.('event', 'file_download', { file_name: url.pathname.split('/').pop(), file_extension: 'gpx' });
      }
    }
    document.addEventListener('click', settings);
    document.addEventListener('click', download);
    window.addEventListener('storage', storage);
    return () => {
      document.removeEventListener('click', settings);
      document.removeEventListener('click', download);
      window.removeEventListener('storage', storage);
    };
  }, []);
  function choose(choice: Choice) {
    try { localStorage.setItem(KEY, JSON.stringify({ choice, time: Date.now() })); }
    catch { /* The preference may not persist if browser storage is blocked. */ }
    setOpen(false);
    if (choice === 'accepted') startAnalytics();
    else stopAnalytics();
  }
  if (!open) return null;
  return <section aria-label="Analytics cookie choices" className="fixed inset-x-0 bottom-0 z-[100] border-t border-neutral-200 bg-white p-4 shadow-xl sm:p-5">
    <div className="mx-auto flex max-w-6xl flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="max-w-2xl">
        <h2 className="text-lg font-bold text-neutral-900">Analytics cookies</h2>
        <p className="mt-1 text-sm leading-relaxed text-neutral-700">With your permission, we use Google Analytics to understand site visits, public route downloads, jersey interest and completed interactions (order requests, newsletter signups and community activity). No advertising cookies. You can change your choice in the footer. <a className="underline" href="/cookies/">Cookie notice</a>.</p>
      </div>
      <div className="flex flex-wrap gap-2 sm:shrink-0">
        <button type="button" className="rounded-lg border border-neutral-800 bg-white px-4 py-2 text-sm font-semibold text-neutral-900 hover:bg-neutral-100 focus-visible:ring-2 focus-visible:ring-red-700" onClick={() => choose('rejected')}>Reject analytics</button>
        <button type="button" className="rounded-lg border border-neutral-800 bg-white px-4 py-2 text-sm font-semibold text-neutral-900 hover:bg-neutral-100 focus-visible:ring-2 focus-visible:ring-red-700" onClick={() => choose('accepted')}>Accept analytics</button>
      </div>
    </div>
  </section>;
}
