import { setupMutationObserver } from "./dom-observer";
import { FloatingPanel } from "../ui/floating-panel";

const floatingPanel = new FloatingPanel();

document.addEventListener("DOMContentLoaded", () => {
  floatingPanel.init();
  setupMutationObserver(floatingPanel);
  console.log("ReplyForgeAI content script ready");
});

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", () => {
    floatingPanel.init();
    setupMutationObserver(floatingPanel);
  });
} else {
  floatingPanel.init();
  setupMutationObserver(floatingPanel);
}
