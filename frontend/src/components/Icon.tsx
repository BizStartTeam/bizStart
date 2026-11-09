import type { ReactNode } from "react";

export type IconName =
  | "home"
  | "plans"
  | "book"
  | "arrow"
  | "plus"
  | "close"
  | "trash"
  | "sprout"
  | "sun"
  | "globe"
  | "pin"
  | "calculator"
  | "check"
  | "device"
  | "shop"
  | "fish"
  | "sparkles"
  | "leaf";
const paths: Record<IconName, ReactNode> = {
  home: <path d="m3 10 9-7 9 7v11h-6v-7H9v7H3Z" />,
  plans: (
    <>
      <rect x="5" y="4" width="14" height="17" rx="2" />
      <path d="M9 4V2h6v2M9 9h6M9 13h6M9 17h3" />
    </>
  ),
  book: (
    <path d="M12 5v16M3 3c4-1 7 0 9 2 2-2 5-3 9-2v15c-4-1-7 0-9 3-2-3-5-4-9-3Z" />
  ),
  arrow: <path d="M4 12h15m-6-6 6 6-6 6" />,
  plus: <path d="M12 5v14M5 12h14" />,
  close: <path d="m6 6 12 12M6 18 18 6" />,
  trash: <path d="M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7M14 10v7" />,
  sprout: (
    <path d="M12 21v-9M12 14C5 14 3 9 3 4c6 0 9 3 9 8M12 12c0-6 3-9 9-9 0 6-3 9-9 9" />
  ),
  sun: (
    <>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 1v2M12 21v2M1 12h2M21 12h2M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2" />
    </>
  ),
  globe: (
    <>
      <circle cx="12" cy="12" r="9" />
      <ellipse cx="12" cy="12" rx="4" ry="9" />
      <path d="M3 12h18" />
    </>
  ),
  pin: (
    <>
      <path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0Z" />
      <circle cx="12" cy="10" r="2" />
    </>
  ),
  calculator: (
    <>
      <rect x="5" y="2" width="14" height="20" rx="2" />
      <path d="M8 6h8M8 11h1M12 11h1M16 11h.1M8 15h1M12 15h1M16 15v4M8 19h1M12 19h1" />
    </>
  ),
  check: <path d="m5 12 4 4L19 6" />,
  device: (
    <>
      <rect x="7" y="2" width="10" height="20" rx="2" />
      <path d="M11 18h2" />
    </>
  ),
  shop: (
    <path d="M4 10v11h16V10M3 10l2-7h14l2 7M3 10c1 3 4 3 5 0 1 3 4 3 5 0 1 3 4 3 5 0 1 3 3 3 3 0M9 21v-6h6v6" />
  ),
  fish: (
    <>
      <path d="M3 12s4-7 9-7 8 7 8 7-3 7-8 7-9-7-9-7Zm17 0 3-5v10l-3-5M7 7l3-4 3 2" />
      <circle cx="15" cy="10" r=".6" />
    </>
  ),
  sparkles: (
    <path d="m12 3 2.5 6.5L21 12l-6.5 2.5L12 21l-2.5-6.5L3 12l6.5-2.5ZM20 2v4M18 4h4" />
  ),
  leaf: <path d="M20 3C8 2 2 8 5 16s17 7 15-13ZM3 22 16 9M8 17v-5M12 13h5" />,
};
export function Icon({ name, size = 20 }: { name: IconName; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths[name]}
    </svg>
  );
}
