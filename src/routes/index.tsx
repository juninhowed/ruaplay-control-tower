import { createFileRoute } from "@tanstack/react-router";
import { Overview } from "@/components/rotamidia/overview";
export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Torre de Controle | RotaMídia" },
      {
        name: "description",
        content:
          "Acompanhe agentes, entregas, panfletagem, TVs e alertas da operação RotaMídia em São Paulo.",
      },
      { property: "og:title", content: "Torre de Controle | RotaMídia" },
      {
        property: "og:description",
        content: "Uma visão completa das operações de campo e mídia em São Paulo.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Overview,
});
