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
  { id: "custom", experimental: true, hidden: true },
];

/** Available widget color schemes. */
export const colorSchemes: string[] = [
  "dark",
  "faceit",
  "ctp-latte",
  "ctp-frappe",
  "ctp-macchiato",
  "ctp-mocha",
  "custom",
];
