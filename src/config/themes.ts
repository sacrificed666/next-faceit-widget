/** Available widget visual themes. */
export const styles: {
  id: string;
  hidden?: boolean;
  experimental?: boolean;
}[] = [
  { id: "normal" },
  { id: "compact" },
  { id: "rounded" },
  { id: "rounded-compact" },
  { id: "radar" },
  { id: "classic" },
  { id: "cs16" },
  { id: "custom", experimental: true, hidden: true },
];

/** Available widget fonts. Each `variable` maps to a CSS custom property set in layout.tsx via next/font. */
export const fonts: { id: string; label: string; variable: string; sizeScale?: number }[] = [
  { id: "montserrat", label: "Montserrat", variable: "var(--font-montserrat)" },
  { id: "dm-sans", label: "DM Sans", variable: "var(--font-dm-sans)" },
  { id: "jetbrains-mono", label: "JetBrains Mono", variable: "var(--font-jetbrains-mono)" },
  {
    id: "arial-pixel",
    label: "ArialPixel (CS 1.6)",
    variable: "ArialPixel, monospace",
    sizeScale: 1.2,
  },
];

/** Available widget color schemes. */
export const colorSchemes: string[] = [
  "dark",
  "faceit",
  "ctp-latte",
  "ctp-frappe",
  "ctp-macchiato",
  "ctp-mocha",
  "cs16",
  "custom",
];
