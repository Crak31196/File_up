export function injectReplyButton(): void {
  const existing = document.querySelector('[data-rfai-reply-button="true"]');
  if (existing) return;

  const button = document.createElement('button');
  button.dataset.rfaiReplyButton = 'true';
  button.textContent = 'AI Reply';
  button.type = 'button';
  button.style.position = 'fixed';
  button.style.bottom = '16px';
  button.style.right = '16px';
  button.title = 'Open manual reply assistant, screenshot tools, and media actions';
  document.body.appendChild(button);
}
