import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Sheet } from "@/components/sheet";

export interface FormField {
  name: string;
  label: string;
  type?: string;
  placeholder?: string;
  required?: boolean;
  options?: string[];
}

/** One small "add" form in a bottom sheet. Stays open and keeps the input if saving fails. */
export function FormSheet({ open, onClose, title, fields, submitLabel, onSubmit }: {
  open: boolean;
  onClose: () => void;
  title: string;
  fields: FormField[];
  submitLabel: string;
  onSubmit: (values: Record<string, string>) => Promise<void>;
}) {
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const values = Object.fromEntries(
      [...new FormData(e.currentTarget)].map(([key, value]) => [key, String(value).trim()]),
    );
    setSaving(true);
    try {
      await onSubmit(values);
      onClose();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not save. Try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <Sheet open={open} onClose={onClose} label={title}>
      <span className="lbl">{title}</span>
      <form className="sheet-form" onSubmit={handleSubmit}>
        {fields.map((f) => (
          <div className="field" key={f.name}>
            <label htmlFor={`f-${f.name}`}>{f.label}</label>
            <input id={`f-${f.name}`} name={f.name} type={f.type ?? "text"} placeholder={f.placeholder} required={f.required} list={f.options ? `l-${f.name}` : undefined} autoComplete="off" />
            {f.options && (
              <datalist id={`l-${f.name}`}>{f.options.map((o) => <option key={o} value={o} />)}</datalist>
            )}
          </div>
        ))}
        <div className="actions">
          <button type="button" onClick={onClose}>Cancel</button>
          <button type="submit" disabled={saving}>{saving ? "Saving…" : submitLabel}</button>
        </div>
      </form>
    </Sheet>
  );
}
