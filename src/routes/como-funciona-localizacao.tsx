import { createFileRoute } from "@tanstack/react-router";
import { LocationExplanationPage } from "@/components/rotamidia/tracking-pages";
export const Route = createFileRoute("/como-funciona-localizacao")({
  head: () => ({
    meta: [
      { title: "Como funciona a localização | Ruaplay" },
      {
        name: "description",
        content: "Conheça o fluxo de localização ilustrativo do aplicativo ao mapa do Ruaplay.",
      },
      { property: "og:title", content: "Como funciona a localização | Ruaplay" },
      {
        property: "og:description",
        content: "Conheça o fluxo de localização ilustrativo do aplicativo ao mapa do Ruaplay.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: LocationExplanationPage,
});
