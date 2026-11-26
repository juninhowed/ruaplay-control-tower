import { createFileRoute } from "@tanstack/react-router";
import { TVManagement } from "@/components/rotamidia/tv-management";
export const Route = createFileRoute("/tvs")({
  head: () => ({
    meta: [
      { title: "Gestão de TVs e Mídia | RotaMídia" },
      {
        name: "description",
        content: "Gerencie telas, mídia, playlists e programação de campanhas.",
      },
      { property: "og:title", content: "Gestão de TVs e Mídia | RotaMídia" },
      {
        property: "og:description",
        content: "Gerencie telas, mídia, playlists e programação de campanhas.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: TVManagement,
});
