import { ListPage } from "@/components/list-page";
import { useTenant } from "@/context/tenant-context";
import { apiFetch, useRefresh, useSuppliers } from "@/lib/api-hooks";

export default function SuppliersPage() {
  const { activeBusiness } = useTenant();
  const suppliers = useSuppliers();
  const refresh = useRefresh();

  return (
    <ListPage
      query={suppliers}
      searchLabel="Search suppliers"
      empty="No suppliers yet."
      rows={(suppliers.data ?? []).map((s) => ({
        id: s.id,
        title: s.name,
        detail: [s.contact_person, s.city].filter(Boolean).join(" · ") || "No contact",
        note: s.phone,
      }))}
      add={{
        title: "New supplier",
        fields: [
          { name: "name", label: "Name", required: true },
          { name: "contact_person", label: "Contact person" },
          { name: "phone", label: "Phone", type: "tel" },
          { name: "city", label: "City" },
        ],
        onSubmit: async (body) => {
          await apiFetch(activeBusiness!.id, "/api/v2/suppliers", { method: "POST", body });
          await refresh();
        },
      }}
    />
  );
}
