export type MetaEventName =
  | "PageView"
  | "ViewContent"
  | "AddToCart"
  | "InitiateCheckout"
  | "Purchase"
  | string;

export type MetaEventPayload = Record<string, unknown>;

export const getMetaPixelId = () => process.env.NEXT_PUBLIC_META_PIXEL_ID ?? "";

const getFbq = () => {
  if (typeof window === "undefined") {
    return undefined;
  }

  return (window as any).fbq as ((event: string, action: string, payload?: Record<string, unknown>) => void) | undefined;
};

export function trackMetaEvent(event: MetaEventName, payload: MetaEventPayload = {}) {
  const fbq = getFbq();
  if (!fbq) {
    return;
  }

  fbq("track", event, payload);
}

export function trackMetaPageView() {
  trackMetaEvent("PageView");
}
