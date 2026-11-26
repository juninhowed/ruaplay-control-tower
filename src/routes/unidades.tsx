import { createFileRoute } from "@tanstack/react-router";
import { HubsPage } from "@/components/rotamidia/hubs-page";
export const Route = createFileRoute("/unidades")({
  head: () => ({
    meta: [
      { title: "Unidades e Polos | Ruaplay" },
      {
        name: "description",
        content: "Cadastre unidades e polos do Mercadão dos Celulares em Curitiba e região.",
      },
      { property: "og:title", content: "Unidades e Polos | Ruaplay" },
      {
        property: "og:description",
        content: "Cadastre e gerencie bases de motorádio, panfletagem e mídia por polo logístico.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: HubsPage,
});
