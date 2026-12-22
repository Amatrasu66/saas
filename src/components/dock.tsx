import { useState } from "react";
import { MoreSheet } from "@/components/more-sheet";
import { HomeIcon, JobsIcon, MoreIcon, ScanIcon, StockIcon } from "@/components/icons";
import { useRouter } from "@/lib/navigation";

const TABS = {
  home: { href: "/dashboard", label: "Home", Icon: HomeIcon },
  stock: { href: "/dashboard/inventory", label: "Stock", Icon: StockIcon },
  jobs: { href: "/dashboard/appointments", label: "Jobs", Icon: JobsIcon },
} as const;

/** Bottom tab bar. Returned next to the sheet so the sheet keeps its own styles. */
export function useDock(active: keyof typeof TABS) {
  const router = useRouter();
  const [more, setMore] = useState(false);

  const tab = (key: keyof typeof TABS) => {
    const { href, label, Icon } = TABS[key];
    return (
      <button type="button" className={key === active ? "tab active" : "tab"} aria-current={key === active ? "page" : undefined} onClick={() => router.push(href)}>
        <Icon />
        <span>{label}</span>
      </button>
    );
  };

  return {
    openMore: () => setMore(true),
    dock: (
      <nav className="dock" aria-label="Main">
        {tab("home")}
        {tab("stock")}
        <button type="button" className="cta-tab" aria-label="Scan" onClick={() => router.push("/dashboard/stock/scan")}>
          <i><ScanIcon /></i>
        </button>
        {tab("jobs")}
        <button type="button" className="tab" aria-haspopup="dialog" onClick={() => setMore(true)}>
          <MoreIcon />
          <span>More</span>
        </button>
      </nav>
    ),
    sheet: <MoreSheet open={more} onClose={() => setMore(false)} />,
  };
}
