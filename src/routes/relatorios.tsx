import { createFileRoute } from "@tanstack/react-router";
import { ReportsPage } from "@/components/rotamidia/insights-pages";
export const Route = createFileRoute("/relatorios")({
  head: () => ({
    meta: [
      { title: "Relatórios e BI | RotaMídia" },
      {
        name: "description",
        content: "Analise os resultados de campo e os comprovantes de exibição das campanhas.",
      },
      { property: "og:title", content: "Relatórios e BI | RotaMídia" },
      {
        property: "og:description",
        content: "Analise os resultados de campo e os comprovantes de exibição das campanhas.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ReportsPage,
});
