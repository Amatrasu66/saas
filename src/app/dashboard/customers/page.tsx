import { ListPage } from "@/components/list-page";
import { useTenant } from "@/context/tenant-context";
import { apiFetch, useCustomers, useRefresh } from "@/lib/api-hooks";

export default function CustomersPage() {
  const { activeBusiness } = useTenant();
  const customers = useCustomers();
  const refresh = useRefresh();

  return (
    <ListPage
      query={customers}
      searchLabel="Search customers"
      empty="No customers yet."
      rows={(customers.data ?? []).map((c) => ({ id: c.id, title: c.name, detail: c.phone || "No phone", note: c.vehiclesCsv?.replaceAll(",", ", ") }))}
      add={{
        title: "New customer",
        fields: [
          { name: "name", label: "Name", required: true },
          { name: "phone", label: "Phone", type: "tel" },
        ],
        onSubmit: async (body) => {
          await apiFetch(activeBusiness!.id, "/api/v2/customers", { method: "POST", body });
          await refresh();
        },
      }}
    />
  );
}
