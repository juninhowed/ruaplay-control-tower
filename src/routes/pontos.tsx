import { createFileRoute } from "@tanstack/react-router";
import { FencesPage } from "@/components/rotamidia/operations-pages";
export const Route = createFileRoute("/pontos")({
  head: () => ({
    meta: [
      { title: "Pontos e Cercas Virtuais | Ruaplay" },
      {
        name: "description",
        content:
          "Monitore promotores e perímetros de atuação nos cruzamentos de Araucária, Curitiba e Fazenda Rio Grande.",
      },
      { property: "og:title", content: "Pontos e Cercas Virtuais | Ruaplay" },
      {
        property: "og:description",
        content:
          "Monitore promotores e perímetros de atuação nos cruzamentos de Araucária, Curitiba e Fazenda Rio Grande.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: FencesPage,
});
