interface MessageRequest {
  type: "GENERATE_REPLY" | "SCORE_REPLY" | "OPTIMIZE_REPLY";
  payload: {
    context: {
      postText: string;
      authorName?: string;
      authorHandle?: string;
    };
    draftReply?: string;
  };
}

interface MessageResponse {
  success: boolean;
  data?: unknown;
  error?: string;
}

const API_BASE = "http://localhost:4000/api/v1";

chrome.runtime.onMessage.addListener(
  (
    request: MessageRequest,
    _sender: chrome.runtime.MessageSender,
    sendResponse: (response: MessageResponse) => void
  ) => {
    handleMessage(request, sendResponse).catch((error: Error) => {
      sendResponse({
        success: false,
        error: error.message
      });
    });
    return true;
  }
);

async function handleMessage(
  request: MessageRequest,
  sendResponse: (response: MessageResponse) => void
): Promise<void> {
  const { type, payload } = request;

  try {
    let endpoint = "";
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    let body: any = {};

    switch (type) {
      case "GENERATE_REPLY":
        endpoint = "/content/reply/generate";
        body = {
          context: payload.context
        };
        break;

      case "SCORE_REPLY":
        endpoint = "/scoring/reply";
        body = {
          context: payload.context,
          draftReply: payload.draftReply
        };
        break;

      case "OPTIMIZE_REPLY":
        endpoint = "/optimization/reply";
        body = {
          context: payload.context,
          draftReply: payload.draftReply
        };
        break;

      default:
        throw new Error(`Unknown message type: ${type}`);
    }

    const response = await fetch(`${API_BASE}${endpoint}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(body)
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error?.message ?? "API request failed");
    }

    const data = await response.json();
    sendResponse({
      success: true,
      data
    });
  } catch (error) {
    sendResponse({
      success: false,
      error: error instanceof Error ? error.message : "Unknown error"
    });
  }
}

export function registerBackgroundListeners(): void {
  console.log("ReplyForgeAI background worker ready");
}
