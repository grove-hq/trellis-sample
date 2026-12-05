"use client";

import { createContext, use, useEffect, useRef, useState } from "react";
import type { ComponentProps, ReactNode } from "react";
import { Button } from "@/components/ui/button";
import type { ButtonProps } from "@/components/ui/button";
import { cn } from "@/lib/utils";

// A native <dialog>: the browser supplies the focus trap, Escape and the top layer.
const DialogContext = createContext<{ open: boolean; setOpen: (open: boolean) => void } | null>(null);

export function Dialog({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  return <DialogContext value={{ open, setOpen }}>{children}</DialogContext>;
}

export function useDialog() {
  const dialog = use(DialogContext);
  if (!dialog) throw new Error("useDialog must be used inside <Dialog>");
  return dialog;
}

export function DialogTrigger(props: ComponentProps<"button">) {
  const { setOpen } = useDialog();
  return <button type="button" onClick={() => setOpen(true)} {...props} />;
}

export function DialogClose(props: ButtonProps) {
  const { setOpen } = useDialog();
  return <Button type="button" onClick={() => setOpen(false)} {...props} />;
}

/** Renders its children only while open, so each opening starts fresh. */
export function DialogContent({ className, children, ...props }: ComponentProps<"dialog">) {
  const { open, setOpen } = useDialog();
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    if (open && !dialog?.open) dialog?.showModal();
    if (!open && dialog?.open) dialog.close();
  }, [open]);
  return (
    <dialog
      ref={ref}
      onClose={() => setOpen(false)}
      // A click on the dialog element itself, not its content, is a click on the backdrop.
      onClick={(event) => event.target === event.currentTarget && setOpen(false)}
      className={cn(
        "m-auto w-full max-w-lg overflow-hidden rounded-xl border border-border bg-card p-0 text-card-foreground shadow-xl backdrop:bg-overlay",
        className,
      )}
      {...props}
    >
      {open && children}
    </dialog>
  );
}
