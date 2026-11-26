import { createFileRoute } from "@tanstack/react-router";
import { HubsPage } from "@/components/rotamidia/hubs-page";
export const Route = createFileRoute("/unidades")({
  head: () => ({
    meta: [
      { title: "Unidades e Polos | Ruaplay" },
      {
        name: "description",
        content:
          "Os 12 hubs do Mercadão dos Celulares em Araucária, Curitiba e Fazenda Rio Grande.",
      },
      { property: "og:title", content: "Unidades e Polos | Ruaplay" },
      {
        property: "og:description",
        content: "Bases de motorádio, panfletagem e mídia divididas em três polos logísticos.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: HubsPage,
});
