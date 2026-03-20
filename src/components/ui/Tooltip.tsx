"use client";

import { useState, ReactNode } from "react";

export default function Tooltip({
  children,
  content,
}: {
  children: ReactNode;
  content: ReactNode;
}) {
  const [show, setShow] = useState(false);
  return (
    <span
      className="relative"
      onMouseEnter={() => setShow(true)}
      onMouseLeave={() => setShow(false)}
    >
      {children}
      <span
        className={`absolute top-3 left-3 p-3 rounded-xl bg-[#111214]/95 backdrop-blur-xl border border-white/[0.06] shadow-xl shadow-black/30 transition-all duration-150 origin-top-left pointer-events-none w-[250px] z-[100] font-normal text-text text-[13px] ${
          show ? "opacity-100 visible translate-y-0" : "opacity-0 invisible -translate-y-1"
        }`}
      >
        {content}
      </span>
    </span>
  );
}
