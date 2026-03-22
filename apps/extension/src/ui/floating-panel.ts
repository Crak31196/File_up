export class FloatingPanel {
  private panel: HTMLDivElement | null = null;
  private isVisible = false;
  currentTweetText = "";

  init(): void {
    this.createPanel();
  }

  private createPanel(): void {
    const container = document.createElement("div");
    container.id = "replyforge-panel-container";
    container.style.cssText = `
      position: fixed;
      bottom: 20px;
      right: 20px;
      width: 400px;
      max-height: 600px;
      background: white;
      border-radius: 12px;
      box-shadow: 0 10px 40px rgba(0, 0, 0, 0.2);
      z-index: 999999;
      display: none;
      flex-direction: column;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
    `;

    container.innerHTML = `
      <div style="
        padding: 16px;
        border-bottom: 1px solid #e5e5e5;
        display: flex;
        justify-content: space-between;
        align-items: center;
      ">
        <h3 style="margin: 0; font-size: 16px; font-weight: 700;">
          ReplyForgeAI
        </h3>
        <button id="replyforge-close" style="
          background: none;
          border: none;
          font-size: 20px;
          cursor: pointer;
          color: #666;
        ">×</button>
      </div>
      <div id="replyforge-content" style="
        flex: 1;
        overflow-y: auto;
        padding: 16px;
      ">
        <div style="text-align: center; color: #999;">
          Loading...
        </div>
      </div>
      <div style="
        padding: 12px 16px;
        border-top: 1px solid #e5e5e5;
        display: flex;
        gap: 8px;
      ">
        <button id="replyforge-generate" style="
          flex: 1;
          padding: 10px;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
          border: none;
          border-radius: 6px;
          cursor: pointer;
          font-weight: 600;
          font-size: 14px;
        ">Generate</button>
        <button id="replyforge-dismiss" style="
          flex: 1;
          padding: 10px;
          background: #f0f0f0;
          color: #333;
          border: none;
          border-radius: 6px;
          cursor: pointer;
          font-weight: 600;
          font-size: 14px;
        ">Dismiss</button>
      </div>
    `;

    document.body.appendChild(container);
    this.panel = container;

    const closeBtn = container.querySelector("#replyforge-close");
    const dismissBtn = container.querySelector("#replyforge-dismiss");
    const generateBtn = container.querySelector("#replyforge-generate");

    closeBtn?.addEventListener("click", () => this.hide());
    dismissBtn?.addEventListener("click", () => this.hide());
    generateBtn?.addEventListener("click", () => this.generateReplies());
  }

  show(tweetText: string): void {
    if (!this.panel) return;
    this.currentTweetText = tweetText;
    this.panel.style.display = "flex";
    this.isVisible = true;
    this.updateContent(`Analyzing: "${tweetText.substring(0, 50)}..."`);
  }

  hide(): void {
    if (!this.panel) return;
    this.panel.style.display = "none";
    this.isVisible = false;
  }

  private updateContent(text: string): void {
    const content = this.panel?.querySelector("#replyforge-content");
    if (content) {
      content.textContent = text;
    }
  }

  private updateContentHTML(container: HTMLElement): void {
    const content = this.panel?.querySelector("#replyforge-content");
    if (content) {
      content.replaceChildren(container);
    }
  }

  private async generateReplies(): Promise<void> {
    if (!this.currentTweetText) return;

    this.updateContent("Generating replies...");

    try {
      const response = await chrome.runtime.sendMessage({
        type: "GENERATE_REPLY",
        payload: {
          context: {
            postText: this.currentTweetText
          }
        }
      });

      if (response.success && response.data?.replies) {
        const replies = response.data.replies;
        const wrapper = document.createElement("div");

        replies.forEach((reply: { angle: string; text: string; rationale: string }, idx: number) => {
          const card = document.createElement("div");
          card.style.cssText = "margin-bottom: 12px; padding: 12px; background: #f5f5f5; border-radius: 8px; border-left: 3px solid #667eea;";

          const angleDiv = document.createElement("div");
          angleDiv.style.cssText = "font-size: 12px; color: #999; margin-bottom: 4px;";
          angleDiv.textContent = reply.angle.replace(/_/g, " ").toUpperCase();

          const textDiv = document.createElement("div");
          textDiv.style.cssText = "font-size: 14px; margin-bottom: 8px;";
          textDiv.textContent = reply.text;

          const btn = document.createElement("button");
          btn.style.cssText = "width: 100%; padding: 6px; background: #667eea; color: white; border: none; border-radius: 4px; cursor: pointer; font-size: 12px; font-weight: 600;";
          btn.textContent = "Insert to Reply Box";
          btn.addEventListener("click", () => {
            this.insertToReplyBox(reply.text);
          });

          card.appendChild(angleDiv);
          card.appendChild(textDiv);
          card.appendChild(btn);
          wrapper.appendChild(card);
        });

        this.updateContentHTML(wrapper);
      } else {
        this.updateContent(response.error || "Failed to generate replies");
      }
    } catch (error) {
      this.updateContent("Failed to generate replies. Please try again.");
    }
  }

  private insertToReplyBox(text: string): void {
    const replyBox = document.querySelector('[data-testid="tweetTextarea"]') as HTMLTextAreaElement;
    if (replyBox) {
      replyBox.value = text;
      replyBox.focus();
      replyBox.dispatchEvent(new Event("input", { bubbles: true }));
      this.hide();
    }
  }
}
