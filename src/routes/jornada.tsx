import { createFileRoute } from "@tanstack/react-router";
import { AttendancePage } from "@/components/rotamidia/management-pages";
export const Route = createFileRoute("/jornada")({
  head: () => ({
    meta: [
      { title: "Jornada e Presença | Ruaplay" },
      { name: "description", content: "Horas trabalhadas, atrasos, faltas e promotores reserva." },
      { property: "og:title", content: "Jornada e Presença | Ruaplay" },
      {
        property: "og:description",
        content: "Horas trabalhadas, atrasos, faltas e promotores reserva.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AttendancePage,
});
