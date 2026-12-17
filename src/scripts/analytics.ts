import { analyticsEnabled, linkEvent, pageContext } from '../lib/analytics';

const footer = document.querySelector<HTMLElement>('#privacy')!;
const toggle = document.querySelector<HTMLInputElement>('#analytics-enabled')!;
const error = document.getElementById('privacy-error')!;
const key = 'portfolio-analytics-v1';
const measurementId = import.meta.env.PUBLIC_GA_MEASUREMENT_ID;
const local = ['localhost', '127.0.0.1'].includes(location.hostname);
const enabled = location.origin === 'https://dankurman.com' && measurementId && import.meta.env.PUBLIC_FIREBASE_API_KEY;
const path = footer.dataset.path!;
const context = pageContext(path, location.search, document.referrer);
let active = false;
let session: AbortController | undefined;
const ownerKey = 'portfolio-exclude-browser';
function excluded() {
  try {
    if (location.hash === '#exclude-my-visits') localStorage.setItem(ownerKey, 'yes');
    if (location.hash === '#include-my-visits') localStorage.removeItem(ownerKey);
    return localStorage.getItem(ownerKey) === 'yes';
  } catch { return true; }
}

function preferenceAllowsAnalytics() {
  try {
    return analyticsEnabled(localStorage.getItem(key));
  } catch {
    return false;
  }
}

function stop() {
  active = false;
  session?.abort();
  if (measurementId) Reflect.set(window, 'ga-disable-' + measurementId, true);
  for (const cookie of document.cookie.split(';')) {
    const name = cookie.split('=')[0].trim();
    if (/^_ga($|_)/.test(name)) {
      document.cookie = name + '=; Max-Age=0; Path=/';
      document.cookie = name + '=; Max-Age=0; Path=/; Domain=dankurman.com';
    }
  }
}

if (excluded()) {
  stop();
} else if (local || enabled) {
  footer.querySelector('details')!.hidden = false;
  toggle.checked = preferenceAllowsAnalytics();
  toggle.onchange = () => {
    error.hidden = true;
    try {
      localStorage.setItem(key, JSON.stringify({ value: toggle.checked ? 'yes' : 'no' }));
    } catch {
      stop();
      toggle.checked = false;
      error.hidden = false;
      return;
    }
    if (toggle.checked) void start();
    else {
      stop();
      // Unload the SDK and its automatic listeners after withdrawal.
      if (!local) location.reload();
    }
  };
  function syncPreference() {
    if (excluded() || active !== preferenceAllowsAnalytics()) {
      stop();
      location.reload();
    } else {
      toggle.checked = active;
    }
  }
  window.addEventListener('storage', event => {
    if (event.key === key || event.key === ownerKey || event.key === null) syncPreference();
  });
  window.addEventListener('pageshow', event => {
    if (event.persisted) syncPreference();
    else toggle.checked = active;
  });
  if (toggle.checked) void start();
  else stop();
}

async function start() {
  if (active) return;
  active = true;
  const controller = new AbortController();
  session = controller;
  const { signal } = controller;
  const allowed = () => active && !signal.aborted && preferenceAllowsAnalytics();
  let send = (name: string, data: Record<string, unknown>) => {
    if (local) console.debug('[analytics preview]', name, data);
  };
  if (!local) {
    try {
      const [{ initializeApp }, analytics] = await Promise.all([import('firebase/app'), import('firebase/analytics')]);
      if (!allowed() || !await analytics.isSupported() || !allowed()) return;
      Reflect.set(window, 'ga-disable-' + measurementId, false);
      analytics.setConsent({ ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' });
      const app = initializeApp({
        projectId: 'dankurman-portfolio',
        appId: '1:912772631452:web:f046f59366cb53ed765659',
        apiKey: import.meta.env.PUBLIC_FIREBASE_API_KEY,
        measurementId,
      });
      const instance = analytics.initializeAnalytics(app, { config: {
        ...context, send_page_view: true, allow_google_signals: false, allow_ad_personalization_signals: false,
      } });
      send = (name, data) => analytics.logEvent(instance, name, data);
    } catch { return; }
  }
  function record(name: string, data: Record<string, unknown> = {}) {
    if (allowed() && !signal.aborted) send(name, { ...context, ...data });
  }
  // Firebase sends the production page view during initialization.
  if (local) send('page_view', context);
  if (path === '/404') record('page_not_found');
  document.addEventListener('click', event => {
    if (!(event.target instanceof Element)) return;
    const link = event.target.closest('a');
    if (link && !footer.contains(link)) {
      const placement = link.closest('[data-privacy-policy]') ? 'privacy'
        : link.closest('#contact') ? 'contact' : link.closest('.site-header-shell') ? 'header'
        : link.closest('.home-hero, .landing-hero') ? 'hero' : link.closest('.project-link-tile') ? 'resource' : 'body';
      const action = linkEvent(new URL(link.getAttribute('href')!, context.page_location), placement);
      if (action) record(...action);
    }
    const slide = event.target.closest<HTMLElement>('[data-banner-slide]');
    if (slide) record('gallery_open', { slide: slide.dataset.bannerIndex });
  }, { signal });
  document.addEventListener('change', event => {
    if (event.target instanceof HTMLInputElement && event.target.name === 'route-layer') {
      record('map_select', { layer: event.target.value });
    }
  }, { signal });
  document.addEventListener('play', event => {
    if (event.target instanceof HTMLVideoElement && event.target.matches('[data-lightbox-video]')) record('video_play');
  }, { capture: true, signal });
  const carousel = new MutationObserver(changes => {
    for (const change of changes) {
      const dot = change.target as HTMLElement;
      if (dot.getAttribute('aria-current') === 'true' && change.oldValue !== 'true') record('gallery_change', { slide: dot.dataset.bannerIndex });
    }
  });
  document.querySelectorAll('[data-banner-dot]').forEach(dot => carousel.observe(dot, { attributeFilter: ['aria-current'], attributeOldValue: true }));
  const contact = document.getElementById('contact');
  const observer = new IntersectionObserver(entries => {
    if (entries.some(entry => entry.isIntersecting)) {
      record('contact_view');
      observer.disconnect();
    }
  });
  if (contact) observer.observe(contact);
  signal.addEventListener('abort', () => {
    carousel.disconnect();
    observer.disconnect();
  });
  const milestones = new Set([25, 50, 75, 90]);
  window.addEventListener('scroll', () => {
    const depth = (scrollY + innerHeight) / document.documentElement.scrollHeight * 100;
    for (const percent of milestones) {
      if (depth >= percent) {
        milestones.delete(percent);
        record('scroll_depth', { percent });
      }
    }
  }, { passive: true, signal });
  const { onCLS, onLCP, onINP } = await import('web-vitals');
  for (const observe of [onCLS, onLCP, onINP]) {
    observe(metric => record('web_vital', { metric_name: metric.name, metric_value: metric.value, rating: metric.rating }));
  }
}
