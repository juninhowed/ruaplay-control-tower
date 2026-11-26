import { createFileRoute } from "@tanstack/react-router";
import { RankingPage } from "@/components/rotamidia/management-pages";
export const Route = createFileRoute("/ranking")({
  head: () => ({
    meta: [
      { title: "Desempenho e Ranking | Ruaplay" },
      {
        name: "description",
        content: "Ranking de promotores e motoboys por entregas, pontualidade e avaliação.",
      },
      { property: "og:title", content: "Desempenho e Ranking | Ruaplay" },
      {
        property: "og:description",
        content: "Ranking de promotores e motoboys por entregas, pontualidade e avaliação.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: RankingPage,
});
