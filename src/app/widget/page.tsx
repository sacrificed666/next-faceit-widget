"use client";

import { Suspense } from "react";
import Widget from "@/components/widget/Widget";

function WidgetContent() {
  return <Widget preview={false} />;
}

export default function WidgetPage() {
  return (
    <Suspense>
      <WidgetContent />
    </Suspense>
  );
}
