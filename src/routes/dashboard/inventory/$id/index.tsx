import { createFileRoute } from "@tanstack/react-router";
import Page from "../../../../app/dashboard/inventory/detail/page";

export const Route = createFileRoute("/dashboard/inventory/$id/")({
  component: Page,
});
