"use client";

import { Suspense } from "react";
import Generator from "@/components/generator/Generator";

export default function Home() {
  return (
    <Suspense>
      <Generator />
    </Suspense>
  );
}
