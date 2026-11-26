import { createFileRoute } from "@tanstack/react-router";
import { ReportsPage } from "@/components/rotamidia/reports-page";
export const Route = createFileRoute("/relatorios")({
  head: () => ({
    meta: [
      { title: "Relatórios e BI | Ruaplay" },
      {
        name: "description",
        content:
          "Dashboard executivo de operação, campanhas, estoque, equipe, TVs e financeiro do Mercadão em Curitiba e região.",
      },
      { property: "og:title", content: "Relatórios e BI | Ruaplay" },
      {
        property: "og:description",
        content:
          "Dashboard executivo de operação, campanhas, estoque, equipe, TVs e financeiro do Mercadão em Curitiba e região.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ReportsPage,
});
