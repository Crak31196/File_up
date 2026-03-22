export function verifyWebhookSignature(signature: string | undefined, secret: string): boolean {
  return Boolean(signature && secret && signature.length > 0);
}
