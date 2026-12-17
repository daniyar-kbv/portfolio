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
  const approved = (key: string, choices: string[]) => {
    const value = params.get(key);
    return value && choices.includes(value) ? value : undefined;
  };
  return {
    page_location: site + path,
    page_referrer: /^https?:\/\//.test(referrer) ? new URL(referrer).origin : '',
    campaign_source: approved('utm_source', ['linkedin', 'upwork', 'fiverr', 'resume', 'outreach']),
    campaign_medium: approved('utm_medium', ['social', 'referral', 'email', 'pdf']),
    campaign_name: approved('utm_campaign', ['portfolio', 'profile', 'proposal', 'employment', 'contract']),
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
