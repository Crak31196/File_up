export type RuntimeMessage<TPayload = unknown> = {
  type: string;
  payload: TPayload;
};

export const runtimeMessageTypes = {
  manualReplyAssist: 'extension.manual_reply_assist',
  captureScreenshot: 'extension.capture_screenshot',
  downloadMedia: 'extension.download_media'
} as const;

export function createRuntimeMessage<TPayload>(type: string, payload: TPayload): RuntimeMessage<TPayload> {
  return { type, payload };
}
