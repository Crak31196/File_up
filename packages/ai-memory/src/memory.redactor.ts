export function redactSecrets(text: string): string {
  return text.replace(/sk-[A-Za-z0-9]+/g, '[REDACTED]');
}
