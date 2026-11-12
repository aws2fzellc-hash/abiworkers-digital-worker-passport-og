// Remembers where the visitor came from when they first open the app, so it can be saved on their application.
const KEY = 'aw_source';
const TAGS = { facebook: 'Facebook', fb: 'Facebook', tiktok: 'TikTok', agency: 'Agency', referral: 'Referral', direct: 'Direct' };

export function captureSource() {
  if (sessionStorage.getItem(KEY)) return;
  const q = new URLSearchParams(window.location.search);
  const tag = (q.get('source') || q.get('utm_source') || '').toLowerCase();
  const from = document.referrer;
  const guess = q.has('fbclid') || /facebook\.com|fb\.me/.test(from) ? 'Facebook' : q.has('ttclid') || /tiktok\.com/.test(from) ? 'TikTok' : 'Direct';
  sessionStorage.setItem(KEY, TAGS[tag] || guess);
}

export const appliedFrom = () => ({ applied_via: window.location.hostname, source: sessionStorage.getItem(KEY) || 'Direct' });