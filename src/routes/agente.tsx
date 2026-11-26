import { createFileRoute } from "@tanstack/react-router";
import { AgentApp } from "@/components/rotamidia/agent-app";
export const Route = createFileRoute("/agente")({
  head: () => ({
    meta: [
      { title: "App do Agente | RotaMídia" },
      {
        name: "description",
        content: "Demonstração do aplicativo de campo para promotores e motoboys.",
      },
      { property: "og:title", content: "App do Agente | RotaMídia" },
      {
        property: "og:description",
        content: "Demonstração do aplicativo de campo para promotores e motoboys.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AgentApp,
});
