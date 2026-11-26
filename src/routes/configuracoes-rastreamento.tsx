import { createFileRoute } from "@tanstack/react-router";
import { TrackingSettingsPage } from "@/components/rotamidia/tracking-pages";
export const Route = createFileRoute("/configuracoes-rastreamento")({
  head: () => ({
    meta: [
      { title: "Configurações de Rastreamento | Ruaplay" },
      {
        name: "description",
        content: "Frequência de GPS, regras de alerta e retenção de localização no Ruaplay.",
      },
      { property: "og:title", content: "Configurações de Rastreamento | Ruaplay" },
      {
        property: "og:description",
        content: "Frequência de GPS, regras de alerta e retenção de localização no Ruaplay.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: TrackingSettingsPage,
});
