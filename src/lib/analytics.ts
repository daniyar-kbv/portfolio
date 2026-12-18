import campaigns from '../data/campaigns.json';

const site = 'https://dankurman.com';

export function analyticsEnabled(saved: string | null): boolean {
  if (saved === null) return true;
  try {
    return JSON.parse(saved)?.value === 'yes';
  } catch {
    return false;
  }
}

export function pageContext(path: string, search: string, referrer: string) {
  const params = new URLSearchParams(search);
  const single = (key: string) => {
    const values = params.getAll('utm_' + key);
    return values.length === 1 && /^[a-z_]+$/.test(values[0]) ? values[0] : undefined;
  };
  const source = single('source');
  const medium = single('medium');
  const campaign = single('campaign');
  const content = single('content');
  const key = [source, medium, campaign].join(':');
  const allowed: string[] | undefined = campaigns[key as keyof typeof campaigns];
  return {
    page_location: site + path,
    page_referrer: /^https?:\/\//.test(referrer) ? new URL(referrer).origin : '',
    campaign_source: allowed ? source : undefined,
    campaign_medium: allowed ? medium : undefined,
    campaign_name: allowed ? campaign : undefined,
    campaign_content: content && allowed?.includes(content) ? content : undefined,
  };
}

export function linkEvent(url: URL, placement: string): [string, Record<string, string>] | undefined {
  if (placement === 'privacy') return;
  if (url.protocol === 'mailto:') return ['contact_click', { method: 'email', placement }];
  if (!['http:', 'https:'].includes(url.protocol)) return;
  if (placement === 'contact' && url.hostname === 'www.linkedin.com') {
    return ['contact_click', { method: 'linkedin', placement }];
  }
  if (url.origin !== site || url.pathname.endsWith('.pdf')) {
    return ['resource_click', { destination: url.pathname.endsWith('.pdf') ? 'pdf' : url.hostname, placement }];
  }
  return ['navigation_click', { destination: url.hash === '#contact' ? 'contact' : url.pathname, placement }];
}
