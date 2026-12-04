import { createFileRoute, redirect } from "@tanstack/react-router";
// As cercas virtuais agora fazem parte do fluxo de Panfletagem e Cercas.
export const Route = createFileRoute("/pontos")({
  beforeLoad: () => {
    throw redirect({ to: "/rotas-panfletagem", search: { aba: "cercas" }, statusCode: 301 });
  },
});
