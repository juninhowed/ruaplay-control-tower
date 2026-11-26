import { createFileRoute } from "@tanstack/react-router";
import { TrackingHistoryPage } from "@/components/rotamidia/tracking-pages";
export const Route = createFileRoute("/rastreamento")({
  head: () => ({
    meta: [
      { title: "Rastreamento e Histórico | Ruaplay" },
      {
        name: "description",
        content: "Trajetos simulados, pontos de parada e replay dos agentes do Mercadão.",
      },
      { property: "og:title", content: "Rastreamento e Histórico | Ruaplay" },
      {
        property: "og:description",
        content: "Trajetos simulados, pontos de parada e replay dos agentes do Mercadão.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: TrackingHistoryPage,
});
