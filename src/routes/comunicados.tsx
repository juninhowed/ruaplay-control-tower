import { createFileRoute } from "@tanstack/react-router";
import { AnnouncementsPage } from "@/components/rotamidia/management-pages";
export const Route = createFileRoute("/comunicados")({
  head: () => ({
    meta: [
      { title: "Comunicados | Ruaplay" },
      {
        name: "description",
        content: "Envie avisos gerais ou por grupo para o aplicativo dos agentes.",
      },
      { property: "og:title", content: "Comunicados | Ruaplay" },
      {
        property: "og:description",
        content: "Envie avisos gerais ou por grupo para o aplicativo dos agentes.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AnnouncementsPage,
});
