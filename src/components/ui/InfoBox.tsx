"use client";

import { ReactNode } from "react";
import { AlertTriangleIcon, InfoCircleIcon, ExclamationCircleIcon } from "@/components/icons";

const variants = {
  info: { bg: "bg-accent/[0.05] border-accent/[0.08]", icon: "size-3.5 min-w-3.5 text-accent/70" },
  warn: {
    bg: "bg-warning/[0.05] border-warning/[0.08]",
    icon: "size-3.5 min-w-3.5 text-warning/70",
  },
  severe: {
    bg: "bg-danger/[0.05] border-danger/[0.08]",
    icon: "size-3.5 min-w-3.5 text-danger/70",
  },
};

const icons = {
  info: InfoCircleIcon,
  warn: AlertTriangleIcon,
  severe: ExclamationCircleIcon,
};

export default function InfoBox({
  content,
  style,
}: {
  content: ReactNode;
  style: "info" | "warn" | "severe";
}) {
  const Icon = icons[style];
  return (
    <div
      className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl my-1.5 border ${variants[style].bg}`}
    >
      <Icon className={variants[style].icon} />
      <span className="text-[13px] text-text-muted leading-snug">{content}</span>
    </div>
  );
}
