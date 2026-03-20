"use client";

import { Dispatch, useEffect, useRef } from "react";
import { CheckIcon } from "@/components/icons";
import { Language, tl } from "@/i18n";

export default function GeneratedWidgetModal({
  language,
  url,
  setURL,
}: {
  language: Language;
  url: string | undefined;
  setURL: Dispatch<string | undefined>;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (url) dialogRef?.current?.showModal();
    else dialogRef?.current?.close();
  }, [url]);

  return (
    <dialog ref={dialogRef} className="generated" onClose={() => setURL(undefined)}>
      <div className="w-[400px]">
        <div className="mx-auto size-12 rounded-2xl bg-success/10 flex items-center justify-center mb-3">
          <CheckIcon className="w-6 h-6 !mr-0 text-success" />
        </div>
        <h1 className="text-lg font-semibold mb-1">{tl(language, "modals.generated.title")}</h1>
        <p className="text-sm text-text-muted mb-4">{tl(language, "generator.generate.info.0")}</p>
        <label htmlFor="generated-url" className="sr-only">
          Widget URL
        </label>
        <input
          id="generated-url"
          name="generated-url"
          autoComplete="off"
          readOnly
          value={url ?? ""}
          className="!text-xs"
        />
        <div className="flex gap-2 mt-2">
          <button
            className="flex-1 !bg-primary/90 hover:!bg-primary !text-white !border-0 font-medium"
            onClick={() => navigator.clipboard.writeText(url || "")}
          >
            {tl(language, "modals.buttons.copy")}
          </button>
          <button className="flex-1" onClick={() => setURL(undefined)}>
            {tl(language, "modals.buttons.close")}
          </button>
        </div>
      </div>
    </dialog>
  );
}
