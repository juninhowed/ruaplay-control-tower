import { createFileRoute } from "@tanstack/react-router";
import { SecurityPage } from "@/components/rotamidia/insights-pages";
export const Route = createFileRoute("/seguranca")({
  head: () => ({
    meta: [
      { title: "Segurança e Auditoria | RotaMídia" },
      {
        name: "description",
        content: "Consulte atividades, perfis de acesso e preferências de privacidade.",
      },
      { property: "og:title", content: "Segurança e Auditoria | RotaMídia" },
      {
        property: "og:description",
        content: "Consulte atividades, perfis de acesso e preferências de privacidade.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: SecurityPage,
});
