"use client";

import { createContext, useContext, useEffect, useMemo, useRef, useState } from "react";
import Script from "next/script";
import { usePathname } from "next/navigation";
import {
  getMetaPixelId,
  trackMetaEvent,
  trackMetaPageView,
} from "../lib/meta-pixel";
import {
  getTikTokPixelId,
  trackTikTokEvent,
  trackTikTokPageView,
} from "../lib/tiktok-pixel";

export type PixelEventName = string;
export type PixelEventPayload = Record<string, unknown>;

type PixelContextValue = {
  trackEvent: (event: PixelEventName, payload?: PixelEventPayload) => void;
  trackPageView: () => void;
};

const PixelContext = createContext<PixelContextValue | null>(null);

export function PixelProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [metaPixelId] = useState(getMetaPixelId());
  const [tiktokPixelId] = useState(getTikTokPixelId());
  const firstPageView = useRef(true);

  const trackEvent = (event: PixelEventName, payload: PixelEventPayload = {}) => {
    trackMetaEvent(event, payload);
    trackTikTokEvent(event === "Purchase" ? "CompletePayment" : event, payload);
  };

  const trackPageView = () => {
    trackMetaPageView();
    trackTikTokPageView();
  };

  useEffect(() => {
    if (firstPageView.current) {
      firstPageView.current = false;
      return;
    }

    trackPageView();
  }, [pathname]);

  const pixelScript = useMemo(() => {
    if (!metaPixelId) {
      return "";
    }

    return `!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod? n.callMethod.apply(n,arguments):n.queue.push(arguments);};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s);} (window, document,'script','https://connect.facebook.net/en_US/fbevents.js'); fbq('init', '${metaPixelId}'); fbq('track', 'PageView');`;
  }, [metaPixelId]);

  const tiktokScriptUrl = useMemo(() => {
    if (!tiktokPixelId) {
      return "";
    }

    return `https://analytics.tiktok.com/i18n/pixel/sdk.js?sdkid=${encodeURIComponent(tiktokPixelId)}`;
  }, [tiktokPixelId]);

  return (
    <PixelContext.Provider value={{ trackEvent, trackPageView }}>
      {metaPixelId ? (
        <Script id="meta-pixel" strategy="afterInteractive">{pixelScript}</Script>
      ) : null}
      {tiktokPixelId ? (
        <Script
          strategy="afterInteractive"
          src={tiktokScriptUrl}
          onLoad={() => {
            trackTikTokPageView();
          }}
        />
      ) : null}
      {children}
    </PixelContext.Provider>
  );
}

export function usePixel() {
  const context = useContext(PixelContext);
  if (!context) {
    throw new Error("usePixel must be used within PixelProvider");
  }
  return context;
}
