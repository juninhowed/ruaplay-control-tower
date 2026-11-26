import { createFileRoute } from "@tanstack/react-router";
import { TVPlayer } from "@/components/rotamidia/tv-player";
export const Route = createFileRoute("/player")({
  head: () => ({
    meta: [
      { title: "Player de TV | RotaMídia" },
      {
        name: "description",
        content: "Demonstração do pareamento e da exibição de conteúdo nas telas RotaMídia.",
      },
      { property: "og:title", content: "Player de TV | RotaMídia" },
      {
        property: "og:description",
        content: "Demonstração do pareamento e da exibição de conteúdo nas telas RotaMídia.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: TVPlayer,
});
