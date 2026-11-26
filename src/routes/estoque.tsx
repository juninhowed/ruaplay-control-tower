import { createFileRoute } from "@tanstack/react-router";
import { StockPage } from "@/components/rotamidia/stock-page";
export const Route = createFileRoute("/estoque")({
  head: () => ({
    meta: [
      { title: "Estoque de Material | Ruaplay" },
      {
        name: "description",
        content: "Estoque central de panfletos, controle por promotor, reposições e divergências.",
      },
      { property: "og:title", content: "Estoque de Material | Ruaplay" },
      {
        property: "og:description",
        content: "Estoque central de panfletos, controle por promotor, reposições e divergências.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: StockPage,
});
