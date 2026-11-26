import { createFileRoute } from "@tanstack/react-router";
import { DispatchPage } from "@/components/rotamidia/operations-pages";
export const Route = createFileRoute("/despacho")({
  head: () => ({
    meta: [
      { title: "Roteirização e Despacho | Ruaplay" },
      { name: "description", content: "Planeje rotas e despache pedidos de coleta e entrega." },
      { property: "og:title", content: "Roteirização e Despacho | Ruaplay" },
      {
        property: "og:description",
        content: "Planeje rotas e despache pedidos de coleta e entrega.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: DispatchPage,
});
