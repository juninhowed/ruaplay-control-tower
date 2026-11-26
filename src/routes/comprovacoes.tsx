import { createFileRoute } from "@tanstack/react-router";
import { EvidencePage } from "@/components/rotamidia/operations-pages";
export const Route = createFileRoute("/comprovacoes")({
  head: () => ({
    meta: [
      { title: "Comprovações | RotaMídia" },
      {
        name: "description",
        content: "Revise evidências de panfletagem com localização e horário.",
      },
      { property: "og:title", content: "Comprovações | RotaMídia" },
      {
        property: "og:description",
        content: "Revise evidências de panfletagem com localização e horário.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: EvidencePage,
});
