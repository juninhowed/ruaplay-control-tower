import { useState } from "react";
import { Trophy, Send, Megaphone } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useDemo } from "./demo-state";
import { PageHeading, TabButtons, Panel } from "./shared";

const n = (v: number) => v.toLocaleString("pt-BR");

/* ---------- Desempenho e Ranking ---------- */
const ranking = {
  Promotores: [
    { name: "Mariana Costa", volume: 6840, punctuality: 98, rating: 4.9 },
    { name: "Camila Rocha", volume: 6210, punctuality: 100, rating: 4.8 },
    { name: "Ana Oliveira", volume: 5980, punctuality: 96, rating: 4.9 },
    { name: "Beatriz Lima", volume: 4720, punctuality: 88, rating: 4.5 },
  ],
  Motoboys: [
    { name: "João Silva", volume: 62, punctuality: 97, rating: 4.9 },
    { name: "Carlos Santos", volume: 54, punctuality: 93, rating: 4.7 },
    { name: "Pedro Almeida", volume: 48, punctuality: 99, rating: 4.8 },
    { name: "Lucas Ferreira", volume: 31, punctuality: 81, rating: 4.2 },
  ],
};
export function RankingPage() {
  const { agents } = useDemo();
  const [tab, setTab] = useState<"Promotores" | "Motoboys">("Promotores");
  const [sort, setSort] = useState<"volume" | "punctuality" | "rating">("volume");
  const list = [...ranking[tab]].sort((a, b) => b[sort] - a[sort]);
  const metric = tab === "Promotores" ? "Panfletos distribuídos" : "Entregas";
  return (
    <>
      <PageHeading
        title="Desempenho e Ranking"
        description="Quem mais entregou, com pontualidade e boa avaliação, na semana."
      >
        <select
          aria-label="Ordenar ranking"
          className="w-auto text-xs"
          value={sort}
          onChange={(e) => setSort(e.target.value as typeof sort)}
        >
          <option value="volume">Ordenar por {metric.toLowerCase()}</option>
          <option value="punctuality">Ordenar por pontualidade</option>
          <option value="rating">Ordenar por avaliação</option>
        </select>
      </PageHeading>
      <TabButtons
        items={["Promotores", "Motoboys"]}
        value={tab}
        onChange={(t) => setTab(t as typeof tab)}
      />
      <Panel title={`Ranking de ${tab.toLowerCase()}`} note="20 a 26/11/2026">
        {list.map((r, i) => (
          <div
            key={r.name}
            className="flex flex-wrap items-center gap-4 border-b px-5 py-4 last:border-0"
          >
            <span
              className={`grid size-8 shrink-0 place-items-center rounded-full text-xs font-semibold ${i === 0 ? "bg-warning-soft text-warning" : "bg-muted text-muted-foreground"}`}
            >
              {i === 0 ? <Trophy className="size-4" /> : `${i + 1}º`}
            </span>
            {agents.find((a) => a.name === r.name) && (
              <img
                src={agents.find((a) => a.name === r.name)?.photo}
                alt={r.name}
                className="avatar"
              />
            )}
            <p className="min-w-[130px] flex-1 text-xs font-semibold">{r.name}</p>
            {[
              [metric, n(r.volume)],
              ["Pontualidade", `${r.punctuality}%`],
              ["Avaliação", r.rating.toLocaleString("pt-BR", { minimumFractionDigits: 1 })],
            ].map(([k, v]) => (
              <div key={k} className="w-28 text-xs">
                <p className="text-[10px] text-muted-foreground">{k}</p>
                <p className="mt-1 font-semibold">{v}</p>
              </div>
            ))}
          </div>
        ))}
      </Panel>
    </>
  );
}

/* ---------- Comunicados ---------- */
export function AnnouncementsPage() {
  const { announcements, sendAnnouncement } = useDemo();
  return (
    <>
      <PageHeading
        title="Comunicados"
        description="Avisos gerais ou por grupo, entregues como notificação no aplicativo."
      />
      <div className="grid gap-5 lg:grid-cols-[360px_minmax(0,1fr)]">
        <Panel title="Novo comunicado">
          <form
            className="grid gap-4 p-5"
            onSubmit={(e) => {
              e.preventDefault();
              const f = new FormData(e.currentTarget);
              sendAnnouncement({
                title: String(f.get("title")),
                body: String(f.get("body")),
                group: String(f.get("group")) as "Todos" | "Promotores" | "Motoboys",
              });
              e.currentTarget.reset();
              toast.success("Comunicado enviado • Aparece no App do Agente");
            }}
          >
            <label>
              Título
              <input name="title" required placeholder="Mudança no horário de amanhã" />
            </label>
            <label>
              Mensagem
              <textarea name="body" rows={4} required placeholder="Escreva o aviso" />
            </label>
            <label>
              Enviar para
              <select name="group">
                <option>Todos</option>
                <option>Promotores</option>
                <option>Motoboys</option>
              </select>
            </label>
            <Button type="submit">
              <Send />
              Enviar comunicado
            </Button>
          </form>
        </Panel>
        <Panel title="Comunicados enviados" note={`${announcements.length} avisos`}>
          {announcements.map((a) => (
            <div key={a.id} className="flex items-start gap-3 border-b px-5 py-4 last:border-0">
              <span className="grid size-8 shrink-0 place-items-center rounded-full bg-info-soft text-info">
                <Megaphone className="size-4" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold">{a.title}</p>
                <p className="mt-1 text-[11px] text-muted-foreground">{a.body}</p>
              </div>
              <div className="text-right text-[10px] text-muted-foreground">
                <p>{a.time}</p>
                <p className="mt-1 font-medium text-foreground">{a.group}</p>
              </div>
            </div>
          ))}
        </Panel>
      </div>
    </>
  );
}
