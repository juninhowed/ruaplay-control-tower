import { createFileRoute } from "@tanstack/react-router";
import { FlyerRoutesPage } from "@/components/rotamidia/flyer-routes-page";
export const Route = createFileRoute("/rotas-panfletagem")({
  head: () => ({
    meta: [
      { title: "Rotas de Panfletagem | Ruaplay" },
      {
        name: "description",
        content: "Crie rotas de panfletagem, publique e acompanhe o aceite dos promotores.",
      },
      { property: "og:title", content: "Rotas de Panfletagem | Ruaplay" },
      {
        property: "og:description",
        content: "Crie rotas de panfletagem, publique e acompanhe o aceite dos promotores.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: FlyerRoutesPage,
});
