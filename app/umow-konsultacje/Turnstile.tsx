"use client";

import Script from "next/script";
import { useEffect, useRef, useState } from "react";

type Api = {
  render: (el: HTMLElement, o: { sitekey: string; callback: (token: string) => void; "expired-callback": () => void; "response-field": boolean }) => string;
  remove: (id: string) => void;
};
const api = () => (window as unknown as { turnstile?: Api }).turnstile;

/** The Turnstile check. A token works once, so a new `attempt` (the last submit's result) draws a new check. */
export function Turnstile({ siteKey, attempt }: { siteKey: string; attempt: unknown }) {
  const box = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  const [token, setToken] = useState("");

  useEffect(() => {
    if (!ready || !box.current) return;
    const id = api()!.render(box.current, { sitekey: siteKey, callback: setToken, "expired-callback": () => setToken(""), "response-field": false });
    return () => {
      api()?.remove(id);
      setToken("");
    };
  }, [ready, siteKey, attempt]);

  return (
    <>
      <Script src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit" onReady={() => setReady(true)} />
      <div ref={box} className="mt-6" />
      <input type="hidden" name="captcha" value={token} />
    </>
  );
}
