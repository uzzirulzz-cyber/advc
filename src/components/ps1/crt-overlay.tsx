"use client";

// CRT screen overlay - scanlines, vignette, curvature, chromatic glow
export function CRTOverlay() {
  return (
    <>
      {/* Scanlines - applied to body via class on html */}
      <div className="crt-vignette" aria-hidden />
      <div className="crt-curve" aria-hidden />
      {/* Subtle color noise */}
      <div
        className="fixed inset-0 pointer-events-none z-[9995] opacity-[0.025] mix-blend-overlay"
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='1.2' numOctaves='3' /%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' /%3E%3C/svg%3E\")",
        }}
        aria-hidden
      />
      {/* RGB shift glow on edges */}
      <div
        className="fixed inset-0 pointer-events-none z-[9994]"
        style={{
          background:
            "radial-gradient(circle at 50% 50%, transparent 60%, rgba(0, 229, 255, 0.04) 100%)",
        }}
        aria-hidden
      />
    </>
  );
}
