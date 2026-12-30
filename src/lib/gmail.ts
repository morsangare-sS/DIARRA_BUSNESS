/**
 * Builds a reliable Gmail Web compose URL without `fs=1` (standalone popup mode),
 * which avoids Gmail auto-closing tabs or looping across multi-account sessions.
 * Signed-out users are automatically redirected by Google to sign in first.
 */
export function buildGmailComposeUrl(
  to: string,
  subject?: string,
  body?: string
): string {
  const cleanTo = to.trim();
  const params: string[] = ['view=cm', `to=${encodeURIComponent(cleanTo).replace(/%40/g, '@')}`];

  if (subject && subject.trim()) {
    params.push(`su=${encodeURIComponent(subject.trim().slice(0, 200))}`);
  }

  if (body && body.trim()) {
    params.push(`body=${encodeURIComponent(body.trim().slice(0, 1200))}`);
  }

  return `https://mail.google.com/mail/u/0/?${params.join('&')}`;
}
