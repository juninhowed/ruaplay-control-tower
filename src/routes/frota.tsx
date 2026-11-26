import { createFileRoute } from "@tanstack/react-router";
import { FleetPage } from "@/components/rotamidia/management-pages";
export const Route = createFileRoute("/frota")({
  head: () => ({
    meta: [
      { title: "Frota de motos | Ruaplay" },
      {
        name: "description",
        content: "Checklist diário, manutenção, combustível, documentos e seguro das motos.",
      },
      { property: "og:title", content: "Frota de motos | Ruaplay" },
      {
        property: "og:description",
        content: "Checklist diário, manutenção, combustível, documentos e seguro das motos.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: FleetPage,
});
