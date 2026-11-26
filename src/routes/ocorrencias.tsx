import { createFileRoute } from "@tanstack/react-router";
import { IncidentsPage } from "@/components/rotamidia/management-pages";
export const Route = createFileRoute("/ocorrencias")({
  head: () => ({
    meta: [
      { title: "Ocorrências | Ruaplay" },
      {
        name: "description",
        content: "Registro de acidentes, problemas no ponto, material danificado e reclamações.",
      },
      { property: "og:title", content: "Ocorrências | Ruaplay" },
      {
        property: "og:description",
        content: "Registro de acidentes, problemas no ponto, material danificado e reclamações.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: IncidentsPage,
});
