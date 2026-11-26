import { createFileRoute } from "@tanstack/react-router";
import { FinancePage } from "@/components/rotamidia/management-pages";
export const Route = createFileRoute("/financeiro")({
  head: () => ({
    meta: [
      { title: "Financeiro | Ruaplay" },
      {
        name: "description",
        content: "Fechamento de diárias e corridas, descontos e folha de pagamento.",
      },
      { property: "og:title", content: "Financeiro | Ruaplay" },
      {
        property: "og:description",
        content: "Fechamento de diárias e corridas, descontos e folha de pagamento.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: FinancePage,
});
