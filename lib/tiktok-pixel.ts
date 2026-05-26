export type TikTokEventName =
  | "PageView"
  | "ViewContent"
  | "AddToCart"
  | "InitiateCheckout"
  | "CompletePayment"
  | string;

export type TikTokEventPayload = Record<string, unknown>;

export const getTikTokPixelId = () => process.env.NEXT_PUBLIC_TIKTOK_PIXEL_ID ?? "";

const getTtq = () => {
  if (typeof window === "undefined") {
    return undefined;
  }

  return (window as any).ttq as {
    track: (event: string, payload?: Record<string, unknown>) => void;
  } | undefined;
};

export function trackTikTokEvent(event: TikTokEventName, payload: TikTokEventPayload = {}) {
  const ttq = getTtq();
  if (!ttq) {
    return;
  }

  ttq.track(event, payload);
}

export function trackTikTokPageView() {
  trackTikTokEvent("PageView");
}
