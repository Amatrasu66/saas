import { useEffect, useRef, type ReactNode } from "react";

/** Bottom sheet on a native modal dialog: focus stays inside, Escape and a tap outside close it. */
export function Sheet({ open, onClose, label, children }: {
  open: boolean;
  onClose: () => void;
  label: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      className="screen s-more-sheet"
      aria-label={label}
      onClose={onClose}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      {open && (
        <div className="sheet">
          <div className="grab" />
          {children}
        </div>
      )}
    </dialog>
  );
}
