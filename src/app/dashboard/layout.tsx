import { useEffect, type ReactNode } from "react";
import { useTenant } from "@/context/tenant-context";
import { usePathname, useRouter } from "@/lib/navigation";
import { attachSyncLifecycle } from "@/lib/offline/sync-engine";

const PUBLIC = ["/dashboard/login", "/dashboard/onboarding"];

export default function DashboardLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, businesses, activeBusiness, loading } = useTenant();
  const isPublic = PUBLIC.some((p) => pathname.startsWith(p));
  const target = loading || isPublic ? null : !user ? PUBLIC[0] : !businesses.length ? PUBLIC[1] : null;
  const businessId = activeBusiness?.id;

  useEffect(() => {
    if (target) router.replace(target);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- router is a new object each render
  }, [target]);

  useEffect(() => {
    let link = document.querySelector<HTMLLinkElement>("link[rel='manifest']");
    if (!link) {
      link = document.createElement("link");
      link.rel = "manifest";
      document.head.appendChild(link);
    }
    link.href = "/manifest-dashboard.json";
  }, []);

  useEffect(() => (businessId ? attachSyncLifecycle(businessId) : undefined), [businessId]);

  if (isPublic) return children;
  if ((loading && !user) || target || !activeBusiness) {
    return <div className="screen"><p className="note" role="status">Loading…</p></div>;
  }
  if (activeBusiness.status === "suspended") {
    return (
      <div className="screen">
        <p className="note" role="alert">Access to {activeBusiness.name} is currently suspended. Contact platform support.</p>
      </div>
    );
  }
  return children;
}
