import { createFileRoute } from "@tanstack/react-router";
import { Overview } from "@/components/rotamidia/overview";
export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Torre de Controle | Ruaplay" },
      {
        name: "description",
        content:
          "Acompanhe agentes, entregas, panfletagem, TVs e alertas da operação Ruaplay em Araucária, Curitiba e Fazenda Rio Grande.",
      },
      { property: "og:title", content: "Torre de Controle | Ruaplay" },
      {
        property: "og:description",
        content:
          "Uma visão completa das operações de campo e mídia em Araucária, Curitiba e Fazenda Rio Grande.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Overview,
});
