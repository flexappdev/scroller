"use client";

import { useEffect, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { Loader } from "./Loader";

/** Says "Opening …" from the moment something is picked until its page is there. */
export default function OpeningBar() {
  const pathname = usePathname();
  const search = useSearchParams();
  const [name, setName] = useState<string | null>(null);

  useEffect(() => setName(null), [pathname, search]);

  useEffect(() => {
    if (name === null) return;
    const timer = window.setTimeout(() => setName(null), 15_000);
    return () => window.clearTimeout(timer);
  }, [name]);

  useEffect(() => {
    function onClick(event: MouseEvent) {
      if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = (event.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!link || (link.target && link.target !== "_self") || link.hasAttribute("download")) return;
      const to = new URL(link.href, window.location.href);
      if (to.origin !== window.location.origin || (to.pathname === window.location.pathname && to.search === window.location.search)) return;
      const words = link.dataset.name || link.querySelector("h1,h2,h3")?.textContent || link.getAttribute("aria-label") || link.textContent || "";
      setName(words.replace(/\s+/g, " ").trim().slice(0, 48));
    }
    const onOpening = (event: Event) => setName(String((event as CustomEvent<string>).detail || ""));
    document.addEventListener("click", onClick, true);
    window.addEventListener("scroller:opening", onOpening);
    return () => {
      document.removeEventListener("click", onClick, true);
      window.removeEventListener("scroller:opening", onOpening);
    };
  }, []);

  if (name === null) return null;
  return (
    <div className="pointer-events-none fixed inset-x-0 top-0 z-[90]" data-testid="opening">
      <div className="opening-bar h-[3px]" />
      <div className="mt-[4.25rem] flex justify-center px-4">
        <Loader label={name ? `Opening ${name}` : "Opening"} className="loader-pill max-w-full rounded-full px-4 py-2" />
      </div>
    </div>
  );
}
