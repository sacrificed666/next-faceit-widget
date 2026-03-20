import type { Metadata } from "next";
import "@/app/globals.scss";

export const metadata: Metadata = {
  title: "FACEIT Stats Widget",
  robots: { index: false, follow: false },
};

export default function WidgetLayout({ children }: { children: React.ReactNode }) {
  return children;
}
