import { createFileRoute } from "@tanstack/react-router";
import { AdvertiserPage } from "@/components/rotamidia/insights-pages";
export const Route = createFileRoute("/anunciante")({
  head: () => ({
    meta: [
      { title: "Portal do Anunciante | RotaMídia" },
      {
        name: "description",
        content: "Acompanhe campanhas, exibições nas TVs e resultados de panfletagem.",
      },
      { property: "og:title", content: "Portal do Anunciante | RotaMídia" },
      {
        property: "og:description",
        content: "Acompanhe campanhas, exibições nas TVs e resultados de panfletagem.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AdvertiserPage,
});
