import { createFileRoute } from "@tanstack/react-router";
import { FlyerRoutesPage } from "@/components/rotamidia/flyer-routes-page";

function RoutesAndFences() {
  const { aba } = Route.useSearch();
  return <FlyerRoutesPage initialTab={aba === "cercas" ? "Cercas" : "Rotas"} />;
}
export const Route = createFileRoute("/rotas-panfletagem")({
  validateSearch: (search: Record<string, unknown>): { aba?: "cercas" } =>
    search["aba"] === "cercas" ? { aba: "cercas" } : {},
  head: () => ({
    meta: [
      { title: "Panfletagem e Cercas | Ruaplay" },
      {
        name: "description",
        content:
          "Crie rotas de panfletagem com cercas virtuais, acompanhe aceite, reservas e entrega de material.",
      },
      { property: "og:title", content: "Panfletagem e Cercas | Ruaplay" },
      {
        property: "og:description",
        content:
          "Crie rotas de panfletagem com cercas virtuais, acompanhe aceite, reservas e entrega de material.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: RoutesAndFences,
});
