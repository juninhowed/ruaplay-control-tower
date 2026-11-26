import { createFileRoute } from "@tanstack/react-router";
import { LocationConsentPage } from "@/components/rotamidia/tracking-pages";
export const Route = createFileRoute("/consentimento")({
  head: () => ({
    meta: [
      { title: "Consentimento de Localização | Ruaplay" },
      {
        name: "description",
        content:
          "Consentimento demonstrativo e política de privacidade de localização durante o turno.",
      },
      { property: "og:title", content: "Consentimento de Localização | Ruaplay" },
      {
        property: "og:description",
        content:
          "Consentimento demonstrativo e política de privacidade de localização durante o turno.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: LocationConsentPage,
});
