import React from "react";

interface BlogCoverProps {
  src: string;
  alt: string;
  className?: string;
  width?: number;
  height?: number;
  priority?: boolean;
}

/**
 * Renders Medium CDN cover images via wsrv.nl optimization proxy with automatic
 * fallback to the original image URL if the proxy is unreachable.
 */
export function BlogCover({
  src,
  alt,
  className = "",
  width = 960,
  height = 540,
  priority = false,
}: BlogCoverProps) {
  const proxiedSrc = `https://wsrv.nl/?url=${encodeURIComponent(src)}&w=${width}&h=${height}&fit=cover&output=jpg`;

  return (
    <img
      src={proxiedSrc}
      alt={alt}
      loading={priority ? "eager" : "lazy"}
      referrerPolicy="no-referrer"
      className={className}
      onError={(e) => {
        const img = e.currentTarget;
        if (img.dataset.fallback !== "1") {
          img.dataset.fallback = "1";
          img.src = src;
        }
      }}
    />
  );
}

/**
 * Formats an RSS category slug like "product-design" into "Product Design".
 */
export function formatCategoryLabel(tag: string): string {
  const acronyms: Record<string, string> = {
    ui: "UI",
    ux: "UX",
    ios: "iOS",
    "ui-design": "UI Design",
    "ux-design": "UX Design",
    "ux-research": "UX Research",
    "ux-psychology": "UX Psychology",
    "ui-trends": "UI Trends",
  };
  const lower = tag.toLowerCase();
  if (acronyms[lower]) return acronyms[lower];
  return lower
    .split("-")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}
