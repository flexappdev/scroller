"use client";

import { useEffect, useRef, useState } from "react";
import { FULL, THUMB, canResize, sized } from "@/lib/img";

type Props = {
  src: string;
  /** Used if both the small and the original picture fail. */
  fallbackSrc?: string;
  alt: string;
  className?: string;
  /** "thumb" stays small. "full" shows the small one first, then the sharp one. */
  size?: "thumb" | "full";
  priority?: boolean;
  hideOnError?: boolean;
  onReady?: () => void;
};

/** Small picture first, then the sharp one, with a shimmer until there is something to see. */
export default function SmartImg(props: Props) {
  return <Img key={props.src} {...props} />;
}

function Img({ src, fallbackSrc, alt, className = "", size = "thumb", priority = false, hideOnError = false, onReady }: Props) {
  const ref = useRef<HTMLImageElement>(null);
  const sources = [...new Set([sized(src, size === "full" ? FULL : THUMB), src, ...(fallbackSrc ? [fallbackSrc] : [])])];
  const [step, setStep] = useState(0);
  const [ready, setReady] = useState(false);
  const failed = step >= sources.length;

  function done() {
    setReady(true);
    onReady?.();
  }

  function next() {
    if (step + 1 >= sources.length) done();
    setStep((value) => value + 1);
  }

  // The picture can finish, or fail, before React is listening.
  useEffect(() => {
    const img = ref.current;
    if (!img?.complete) return;
    if (img.naturalWidth > 0) done();
    else next();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (failed) return hideOnError ? null : <span role={alt ? "img" : undefined} aria-label={alt || undefined} className={`${className} block bg-[var(--surface-hover)]`} />;

  const preview = size === "full" && !ready && canResize(src) ? { backgroundImage: `url("${sized(src, THUMB)}")`, backgroundSize: "cover", backgroundPosition: "center" } : undefined;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      ref={ref}
      src={sources[step]}
      alt={alt}
      className={`${className} ${ready || preview ? "" : "img-loading"}`}
      style={preview}
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : "auto"}
      decoding="async"
      onLoad={done}
      onError={next}
    />
  );
}
