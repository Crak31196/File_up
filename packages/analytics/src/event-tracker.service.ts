export function trackEvent(name: string, payload: Record<string, unknown>): void {
  console.log(JSON.stringify({ name, payload }));
}
