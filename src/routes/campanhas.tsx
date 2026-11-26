import { createFileRoute } from "@tanstack/react-router";
import { CampaignsPage } from "@/components/rotamidia/management-pages";
export const Route = createFileRoute("/campanhas")({
  head: () => ({
    meta: [
      { title: "Campanhas e Clientes | Ruaplay" },
      {
        name: "description",
        content: "Clientes, contratos e campanhas com custo versus resultado.",
      },
      { property: "og:title", content: "Campanhas e Clientes | Ruaplay" },
      {
        property: "og:description",
        content: "Clientes, contratos e campanhas com custo versus resultado.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: CampaignsPage,
});
