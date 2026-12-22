import type { UserBusiness } from "@/context/tenant-context";

export const INDUSTRIES = [
  { value: "automobile_workshop", label: "Auto Workshop" },
  { value: "spare_parts", label: "Spare Parts" },
  { value: "grocery_kirana", label: "Grocery / Kirana" },
  { value: "general_inventory", label: "General Stock" },
] as const;

/** "Owner · Auto Workshop" */
export function workspaceMeta(b: UserBusiness): string {
  const role = (b.role_id || "member").replace(/^role[_-]/, "").replace(/[_-]/g, " ");
  const industry = INDUSTRIES.find((i) => i.value === b.industry_type)?.label;
  return [role.charAt(0).toUpperCase() + role.slice(1), industry].filter(Boolean).join(" · ");
}
