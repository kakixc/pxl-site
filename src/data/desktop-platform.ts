export function detectDesktopPlatform() {
  const hints = navigator as Navigator & { userAgentData?: { platform?: string } };
  const client = hints.userAgentData?.platform || navigator.userAgent;
  if (/Android|CrOS|iPhone|iPad|Windows Phone/i.test(client)) return '';
  if (/Windows/i.test(client)) return 'Windows';
  return /Linux/i.test(client) ? 'Linux' : '';
}
