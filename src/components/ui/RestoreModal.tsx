"use client";

import { Dispatch, useContext, useEffect, useRef } from "react";
import { LanguageContext } from "@/config/context";
import { AlertTriangleIcon } from "@/components/icons";
import { DEFAULT_USERNAME } from "@/constants/generator";
import { STORAGE_SETTINGS, STORAGE_USERNAME } from "@/constants/storage";

export default function RestoreSettingsModal({
  open,
  setOpen,
  setUsername,
  restoreDefaults,
}: {
  open: boolean;
  setOpen: Dispatch<boolean>;
  setUsername: Dispatch<string>;
  restoreDefaults: () => void;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const tl = useContext(LanguageContext);

  useEffect(() => {
    if (open) dialogRef?.current?.showModal();
    else dialogRef?.current?.close();
  }, [open]);

  if (!tl) return null;

  return (
    <dialog ref={dialogRef} className="restore-defaults" onClose={() => setOpen(false)}>
      <div className="w-[400px]">
        <div className="mx-auto size-12 rounded-2xl bg-warning/10 flex items-center justify-center mb-3">
          <AlertTriangleIcon className="w-6 h-6 !mr-0 text-warning" />
        </div>
        <h1 className="text-lg font-semibold mb-1">{tl("modals.generic.are_you_sure")}</h1>
        <p className="text-sm text-text-muted mb-4">{tl("modals.restore_defaults.content.0")}</p>
        <div className="flex gap-2">
          <button
            className="flex-1 !bg-warning/10 hover:!bg-warning/20 !text-warning !border-warning/10 font-medium"
            onClick={() => {
              setOpen(false);
              restoreDefaults();
              setUsername(DEFAULT_USERNAME);
              localStorage.removeItem(STORAGE_SETTINGS);
              localStorage.removeItem(STORAGE_USERNAME);
            }}
          >
            {tl("generator.restore_defaults.button")}
          </button>
          <button className="flex-1" onClick={() => setOpen(false)}>
            {tl("modals.buttons.cancel")}
          </button>
        </div>
      </div>
    </dialog>
  );
}
