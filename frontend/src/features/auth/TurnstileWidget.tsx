import { useEffect, useRef, useState } from "react";

type TurnstileApi = {
  render: (target: HTMLElement, options: {
    sitekey: string;
    action: "register" | "login";
    callback: (token: string) => void;
    "expired-callback": () => void;
    "error-callback": () => void;
    "timeout-callback": () => void;
    size?: "normal";
    theme?: "dark";
  }) => string;
  reset: (id: string) => void;
  remove: (id: string) => void;
};

declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

let scriptPromise: Promise<TurnstileApi> | null = null;

function loadTurnstile(): Promise<TurnstileApi> {
  if (window.turnstile) return Promise.resolve(window.turnstile);
  if (!scriptPromise) {
    scriptPromise = new Promise<TurnstileApi>((resolve, reject) => {
      const existing = document.querySelector<HTMLScriptElement>("script[data-shiori-turnstile]");
      const script = existing ?? document.createElement("script");
      const loaded = () => window.turnstile ? resolve(window.turnstile) : reject(new Error("Turnstile unavailable"));
      const failed = () => { script.remove(); reject(new Error("Turnstile unavailable")); };
      script.addEventListener("load", loaded, { once: true });
      script.addEventListener("error", failed, { once: true });
      if (!existing) {
        script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
        script.async = true;
        script.defer = true;
        script.dataset.shioriTurnstile = "true";
        document.head.append(script);
      }
      if (window.turnstile) loaded();
    }).catch((error: unknown) => {
      scriptPromise = null;
      throw error;
    });
  }
  return scriptPromise!;
}

interface TurnstileWidgetProps {
  action: "register" | "login";
  resetKey: number;
  verified: boolean;
  onToken: (token: string | null) => void;
  onUnavailable: () => void;
}

export function TurnstileWidget({ action, resetKey, verified, onToken, onUnavailable }: TurnstileWidgetProps) {
  const host = useRef<HTMLDivElement>(null);
  const widgetId = useRef<string | null>(null);
  const [retry, setRetry] = useState(0);
  const [unavailable, setUnavailable] = useState(false);
  const configuredSiteKey = import.meta.env.VITE_TURNSTILE_SITE_KEY?.trim() ?? "";
  const siteKey = configuredSiteKey || (import.meta.env.DEV
    ? "1x00000000000000000000AA"
    : "");

  useEffect(() => {
    const target = host.current;
    if (!target || !siteKey) {
      onUnavailable();
      return;
    }
    let disposed = false;
    let api: TurnstileApi | null = null;
    let id: string | null = null;
    onToken(null);
    setUnavailable(false);
    void loadTurnstile().then((turnstile) => {
      if (disposed || !target.isConnected) return;
      api = turnstile;
      id = turnstile.render(target, {
        sitekey: siteKey,
        action,
        size: "normal",
        theme: "dark",
        callback: (token) => { if (!disposed) { setUnavailable(false); onToken(token); } },
        "expired-callback": () => { if (!disposed) onToken(null); },
        "error-callback": () => { if (!disposed) { onToken(null); setUnavailable(true); onUnavailable(); } },
        "timeout-callback": () => { if (!disposed) onToken(null); },
      });
      widgetId.current = id;
    }).catch(() => { if (!disposed) { setUnavailable(true); onUnavailable(); } });
    return () => {
      disposed = true;
      onToken(null);
      if (api && id) api.remove(id);
      if (widgetId.current === id) widgetId.current = null;
    };
  }, [action, onToken, onUnavailable, retry, siteKey]);

  useEffect(() => {
    if (resetKey === 0) return;
    onToken(null);
    if (widgetId.current && window.turnstile) window.turnstile.reset(widgetId.current);
  }, [resetKey, onToken]);

  return (
    <div className="prism-turnstile-wrap" data-verified={verified ? "true" : "false"}>
      {siteKey ? <div ref={host} className="prism-turnstile" aria-label="Bot protection verification" /> : null}
      <p className="prism-turnstile-status prism-help" role="status" aria-live="polite">
        {!siteKey
          ? "Secure verification is not configured. Sign in and account creation are unavailable."
          : unavailable ? "The security check could not load. Retry to continue."
            : verified ? "Security check complete."
              : "Complete the security check to continue."}
      </p>
      {unavailable && siteKey && (
        <button type="button" className="prism-text-button prism-turnstile-retry" onClick={() => { onToken(null); setUnavailable(false); setRetry((value) => value + 1); }}>
          Retry security check
        </button>
      )}
    </div>
  );
}
