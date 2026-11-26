import { createFileRoute } from "@tanstack/react-router";
import { TeamPage } from "@/components/rotamidia/operations-pages";
export const Route = createFileRoute("/equipe")({
  head: () => ({
    meta: [
      { title: "Equipe e Frota | RotaMídia" },
      {
        name: "description",
        content: "Gerencie os agentes, documentos, veículos e turnos da operação.",
      },
      { property: "og:title", content: "Equipe e Frota | RotaMídia" },
      {
        property: "og:description",
        content: "Gerencie os agentes, documentos, veículos e turnos da operação.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: TeamPage,
});
