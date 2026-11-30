"use client";

import { useEffect, useRef } from "react";

export function HeroVideo() {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (!motionPreference.matches) {
      void video.play().catch(() => {});
    }

    const handleMotionChange = (event: MediaQueryListEvent) => {
      if (event.matches) {
        video.pause();
      } else {
        void video.play().catch(() => {});
      }
    };

    motionPreference.addEventListener("change", handleMotionChange);
    return () => motionPreference.removeEventListener("change", handleMotionChange);
  }, []);

  return (
    <div className="hero-video absolute inset-0 z-0 overflow-hidden bg-panel">
      <video
        ref={videoRef}
        className="absolute inset-0 h-full w-full object-cover"
        src="/videos/multi-character-rig.mp4"
        poster="/images/luma/luma-viewport-rock.png"
        muted
        loop
        playsInline
        preload="metadata"
        aria-hidden="true"
      />
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(90deg,rgba(7,9,11,.96)_0%,rgba(7,9,11,.82)_31%,rgba(7,9,11,.42)_64%,rgba(7,9,11,.2)_100%),linear-gradient(0deg,#0a0c0f_0%,transparent_32%,rgba(7,9,11,.16)_100%)]" />
      <div className="pointer-events-none absolute bottom-8 right-5 hidden text-right sm:block lg:right-12">
        <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-luma">Luma Engine · Character tools</p>
        <p className="mt-2 text-sm font-medium text-white/85">Multi-character rig</p>
      </div>
      <div className="pointer-events-none absolute right-5 top-6 flex items-center gap-2 rounded-full border border-white/15 bg-black/30 px-3 py-1.5 text-[10px] font-medium uppercase tracking-[0.14em] text-white/85 backdrop-blur sm:right-8 sm:top-8">
        <span className="h-1.5 w-1.5 rounded-full bg-luma shadow-[0_0_10px_var(--luma)]" />
        Real-time preview
      </div>
    </div>
  );
}
