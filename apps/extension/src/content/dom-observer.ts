import type { FloatingPanel } from "../ui/floating-panel";

const REPLY_BUTTON_SELECTORS = [
  '[data-testid="reply"]',
  '[aria-label="Reply"]',
  "button[title='Reply']"
];

const TWEET_CONTENT_SELECTORS = [
  '[data-testid="tweet"]',
  'article'
];

export function setupMutationObserver(floatingPanel: FloatingPanel): void {
  const observer = new MutationObserver(() => {
    scanAndInjectButtons(floatingPanel);
  });

  observer.observe(document.body, {
    childList: true,
    subtree: true,
    attributes: false,
    characterData: false
  });

  scanAndInjectButtons(floatingPanel);
}

function scanAndInjectButtons(floatingPanel: FloatingPanel): void {
  const tweets = document.querySelectorAll(TWEET_CONTENT_SELECTORS.join(", "));

  tweets.forEach((tweet) => {
    const alreadyHasButton = tweet.querySelector('[data-replyforage="true"]');
    if (alreadyHasButton) return;

    const replyButton = findReplyButton(tweet);
    if (!replyButton) return;

    const button = document.createElement("button");
    button.setAttribute("data-replyforage", "true");
    button.setAttribute("type", "button");
    button.innerText = "✨ AI Reply";
    button.style.cssText = `
      margin-left: 8px;
      padding: 2px 12px;
      font-size: 12px;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      border: none;
      border-radius: 20px;
      cursor: pointer;
      font-weight: 600;
      transition: opacity 0.2s;
    `;

    button.addEventListener("mouseenter", () => {
      button.style.opacity = "0.8";
    });

    button.addEventListener("mouseleave", () => {
      button.style.opacity = "1";
    });

    button.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      const tweetText = extractTweetText(tweet);
      if (tweetText) {
        floatingPanel.show(tweetText);
      }
    });

    const actionBar = replyButton.parentElement;
    if (actionBar) {
      actionBar.insertBefore(button, replyButton.nextSibling);
    }
  });
}

function findReplyButton(tweet: Element): Element | null {
  for (const selector of REPLY_BUTTON_SELECTORS) {
    const button = tweet.querySelector(selector);
    if (button) return button;
  }
  return null;
}

function extractTweetText(tweet: Element): string {
  const textElements = tweet.querySelectorAll("div[lang]");
  let text = "";
  textElements.forEach((el) => {
    text += el.textContent ?? "";
  });
  return text.trim();
}
