import { useState, type ReactNode } from "react";
import { FormSheet, type FormField } from "@/components/form-sheet";
import { SearchIcon } from "@/components/icons";
import { ListNote } from "@/components/list-note";
import { useRouter } from "@/lib/navigation";

export interface ListRow {
  id: string;
  title: string;
  detail: string;
  value?: string;
  note?: ReactNode;
}

/** A searchable list in the stock screen's style, with an optional "+ Add" form. */
export function ListPage({ query, rows, searchLabel, empty, add }: {
  query: { isLoading: boolean; error: unknown; refetch: () => unknown };
  rows: ListRow[];
  searchLabel: string;
  empty: string;
  add?: { title: string; fields: FormField[]; onSubmit: (values: Record<string, string>) => Promise<void> };
}) {
  const router = useRouter();
  const [text, setText] = useState("");
  const [adding, setAdding] = useState(false);
  const search = text.trim().toLowerCase();
  const visible = search ? rows.filter((r) => `${r.title} ${r.detail} ${r.value ?? ""}`.toLowerCase().includes(search)) : rows;

  return (
    <>
      <div className="screen s-inventory">
        <div className="topbar">
          <button type="button" className="cap" onClick={() => router.push("/dashboard")}>‹ Home</button>
          {add && <button type="button" className="cap pri" onClick={() => setAdding(true)}>+ Add</button>}
        </div>
        <div className="filters">
          <div className="sbox"><SearchIcon /><input type="search" value={text} placeholder={`${searchLabel}…`} aria-label={searchLabel} onChange={(e) => setText(e.target.value)} /></div>
        </div>
        <div className="scroll">
          {visible.length > 0 ? (
            <div className="group">
              {visible.map((r) => (
                <div className="row" key={r.id}>
                  <div className="l"><strong>{r.title}</strong><span>{r.detail}</span></div>
                  <div className="r">{r.value && <b>{r.value}</b>}{r.note && <em>{r.note}</em>}</div>
                </div>
              ))}
            </div>
          ) : (
            <ListNote loading={query.isLoading} error={query.error} onRetry={() => query.refetch()} empty={rows.length ? "Nothing matches." : empty} />
          )}
        </div>
      </div>
      {add && <FormSheet open={adding} onClose={() => setAdding(false)} title={add.title} fields={add.fields} submitLabel="Add" onSubmit={add.onSubmit} />}
    </>
  );
}
