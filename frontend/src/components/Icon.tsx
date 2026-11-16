import type { ReactNode } from "react";

export type IconName =
  | "home"
  | "plans"
  | "book"
  | "arrow"
  | "back"
  | "plus"
  | "minus"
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
  | "leaf"
  | "bulb"
  | "wallet"
  | "coins"
  | "truck"
  | "water"
  | "bolt"
  | "food"
  | "people"
  | "box"
  | "wrench"
  | "dots"
  | "speaker"
  | "smile"
  | "sad"
  | "calendar"
  | "scissors"
  | "carrot"
  | "pot"
  | "battery"
  | "tag"
  | "layers";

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
  back: <path d="M20 12H5m6-6-6 6 6 6" />,
  plus: <path d="M12 5v14M5 12h14" />,
  minus: <path d="M5 12h14" />,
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
      <path d="M2 12s4-6 10-6c4 0 7 3 8 6-1 3-4 6-8 6-6 0-10-6-10-6Zm18 0 2-4v8l-2-4" />
      <circle cx="15" cy="11" r=".8" fill="currentColor" />
    </>
  ),
  sparkles: (
    <path d="m12 3 2.5 6.5L21 12l-6.5 2.5L12 21l-2.5-6.5L3 12l6.5-2.5ZM20 2v4M18 4h4" />
  ),
  leaf: <path d="M20 3C8 2 2 8 5 16s17 7 15-13ZM3 22 16 9M8 17v-5M12 13h5" />,
  bulb: (
    <path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.5c.8.8 1 1.5 1 2.5h6c0-1 .2-1.7 1-2.5A6 6 0 0 0 12 3Z" />
  ),
  wallet: (
    <>
      <path d="M3 7a2 2 0 0 1 2-2h12v4M3 7v11a2 2 0 0 0 2 2h15V9H5a2 2 0 0 1-2-2Z" />
      <circle cx="16" cy="14.5" r="1.2" fill="currentColor" />
    </>
  ),
  coins: (
    <>
      <ellipse cx="9" cy="7" rx="6" ry="3" />
      <path d="M3 7v4c0 1.7 2.7 3 6 3s6-1.3 6-3V7M3 11v4c0 1.7 2.7 3 6 3 1 0 2-.1 2.8-.4" />
      <circle cx="17" cy="16" r="4" />
    </>
  ),
  truck: (
    <>
      <path d="M2 5h11v11H2ZM13 9h4l4 4v3h-8" />
      <circle cx="6" cy="18" r="2" />
      <circle cx="17" cy="18" r="2" />
    </>
  ),
  water: <path d="M12 3s7 7.5 7 12a7 7 0 0 1-14 0c0-4.5 7-12 7-12Z" />,
  bolt: <path d="M13 2 4 14h7l-1 8 9-12h-7Z" />,
  food: <path d="M3 11h18a9 9 0 0 1-18 0ZM8 7c0-2 2-2 2-4M13 7c0-2 2-2 2-4" />,
  people: (
    <>
      <circle cx="9" cy="8" r="3" />
      <path d="M3 20c0-3.5 2.7-6 6-6s6 2.5 6 6" />
      <circle cx="17" cy="9" r="2.5" />
      <path d="M16.5 14c2.7 0 4.5 2 4.5 5" />
    </>
  ),
  box: (
    <>
      <path d="m12 3 8 4.5v9L12 21l-8-4.5v-9Z" />
      <path d="m4 7.5 8 4.5 8-4.5M12 12v9" />
    </>
  ),
  wrench: (
    <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.8-3.8a6 6 0 0 1-7.9 7.9l-6.9 6.9a2.1 2.1 0 0 1-3-3l6.9-6.9a6 6 0 0 1 7.9-7.9Z" />
  ),
  dots: (
    <>
      <circle cx="5" cy="12" r="1.6" fill="currentColor" />
      <circle cx="12" cy="12" r="1.6" fill="currentColor" />
      <circle cx="19" cy="12" r="1.6" fill="currentColor" />
    </>
  ),
  speaker: (
    <path d="M4 9h4l5-4v14l-5-4H4ZM16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12" />
  ),
  smile: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M8 14.5c1 1.5 2.3 2 4 2s3-.5 4-2" />
      <circle cx="9" cy="9.5" r="1" fill="currentColor" />
      <circle cx="15" cy="9.5" r="1" fill="currentColor" />
    </>
  ),
  sad: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M8 16.5c1-1.5 2.3-2 4-2s3 .5 4 2" />
      <circle cx="9" cy="9.5" r="1" fill="currentColor" />
      <circle cx="15" cy="9.5" r="1" fill="currentColor" />
    </>
  ),
  calendar: (
    <>
      <rect x="3" y="5" width="18" height="16" rx="2" />
      <path d="M3 10h18M8 3v4M16 3v4" />
    </>
  ),
  scissors: (
    <>
      <circle cx="6" cy="6" r="3" />
      <circle cx="6" cy="18" r="3" />
      <path d="M8.1 8.1 20 20M8.1 15.9 20 4" />
    </>
  ),
  carrot: (
    <path d="M2.3 21.7s9.9-3.5 12.7-6.4a4.5 4.5 0 0 0-6.4-6.3C5.8 11.8 2.3 21.7 2.3 21.7ZM8.6 14l-2-2M15.3 15l-2.4-2.5M22 9s-1.3-2-3.5-2C16.9 7 15 9 15 9s1.3 2 3.5 2S22 9 22 9ZM15 2s-2 1.3-2 3.5S15 9 15 9s2-1.8 2-3.5C17 3.3 15 2 15 2Z" />
  ),
  pot: (
    <path d="M4 10h16v6a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4ZM2 10h20M9 7c0-1.5 1-1.5 1-3M14 7c0-1.5 1-1.5 1-3" />
  ),
  battery: (
    <>
      <rect x="2" y="7" width="17" height="10" rx="2" />
      <path d="M22 11v2M11 9l-2 3h4l-2 3" />
    </>
  ),
  tag: (
    <>
      <path d="M3 12V4a1 1 0 0 1 1-1h8l9 9-9 9Z" />
      <circle cx="7.5" cy="7.5" r="1.5" />
    </>
  ),
  layers: <path d="m12 3 9 5-9 5-9-5ZM3 13l9 5 9-5" />,
};

export function Icon({
  name,
  size = 20,
  stroke = 2,
}: {
  name: IconName;
  size?: number;
  stroke?: number;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={stroke}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths[name]}
    </svg>
  );
}

/** A coloured round tile holding an icon – the main visual building block. */
export function IconTile({
  name,
  tone,
  size = "md",
}: {
  name: IconName;
  tone: string;
  size?: "sm" | "md" | "lg" | "xl";
}) {
  const px = { sm: 18, md: 24, lg: 34, xl: 52 }[size];
  return (
    <span className={`icon-tile tile-${size} tone-${tone}`}>
      <Icon name={name} size={px} stroke={size === "xl" ? 1.8 : 2} />
    </span>
  );
}
