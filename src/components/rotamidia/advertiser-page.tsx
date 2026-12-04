import { useState } from "react";
import { Camera, Files, MessageSquare, Monitor, Plus, Radio, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useDemo } from "./demo-state";
import { DemoModal, KPI, PageHeading, Panel, Status } from "./shared";
import { fieldPhoto } from "./demo-data";
import { PORTAL_CLIENT, SERVICES } from "./backoffice-data";

const n = (v: number) => v.toLocaleString("pt-BR");
const proofs = [
  { place: "Entorno • Av. Dr. Vítor do Amaral", when: "26/11 • 14:28", count: 250 },
  { place: "Entorno • R. Mal. Deodoro", when: "26/11 • 13:45", count: 180 },
  { place: "Acessos • Av. Pres. Kennedy", when: "25/11 • 11:12", count: 220 },
];
export function AdvertiserPage() {
  const { campaigns, radioRoutes, advertiserMessages, sendAdvertiserMessage } = useDemo();
  const [modal, setModal] = useState<"" | "servico" | "mensagem">("");
  const own = campaigns.filter((c) => c.client === PORTAL_CLIENT.client);
  const flyers = own.reduce((t, c) => t + c.done, 0);
  const spots = own.reduce((t, c) => t + c.spots, 0);
  const videos = own.reduce((t, c) => t + c.videos, 0);
  const radio = radioRoutes.filter((r) => own.some((c) => r.spot.startsWith(c.name)));
  const mine = advertiserMessages.filter((m) => m.client === PORTAL_CLIENT.client);
  return (
    <>
      <PageHeading
        eyebrow="PORTAL DO ANUNCIANTE"
        title="Olá, Fernanda"
        description="Veja como suas campanhas estão chegando mais longe."
      >
        <Button variant="outline" onClick={() => setModal("mensagem")}>
          <MessageSquare />
          Mensagem Direta ao Gestor
        </Button>
        <Button onClick={() => setModal("servico")}>
          <Plus />
          Solicitar Novo Serviço / Campanha
        </Button>
      </PageHeading>
      <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <KPI
          label="Campanhas ativas"
          value={String(own.length)}
          change="+1"
          icon={<Files className="size-4" />}
        />
        <KPI
          label="Exibições nas TVs"
          value="1.248"
          change="22,4%"
          icon={<Monitor className="size-4" />}
        />
        <KPI
          label="Panfletos entregues"
          value={n(flyers)}
          change="18,2%"
          icon={<Files className="size-4" />}
        />
        <KPI
          label="Spots de Motorádio"
          value={n(spots)}
          change="9,6%"
          icon={<Radio className="size-4" />}
        />
      </div>
      <div className="mb-6 grid gap-5 lg:grid-cols-3">
        <Panel title="TV Indoor" note={`${videos} vídeos no ar`}>
          <div className="grid grid-cols-2 gap-4 p-5 text-xs">
            <p>
              <strong className="block text-xl">12</strong>
              <span className="text-muted-foreground">Telas com sua campanha</span>
            </p>
            <p>
              <strong className="block text-xl">1.248</strong>
              <span className="text-muted-foreground">Exibições verificadas</span>
            </p>
            <p>
              <strong className="block text-xl">3h 28min</strong>
              <span className="text-muted-foreground">Tempo de tela na semana</span>
            </p>
            <p>
              <strong className="block text-xl">99,2%</strong>
              <span className="text-muted-foreground">Telas no ar</span>
            </p>
          </div>
        </Panel>
        <Panel title="Motorádio" note={`${radio.length} rotas`}>
          <div className="grid grid-cols-2 gap-4 border-b p-5 text-xs">
            <p>
              <strong className="block text-xl">{n(spots)}</strong>
              <span className="text-muted-foreground">Spots veiculados</span>
            </p>
            <p>
              <strong className="block text-xl">86 km</strong>
              <span className="text-muted-foreground">Percorridos com áudio</span>
            </p>
          </div>
          {radio.map((r) => (
            <div
              key={r.id}
              className="flex items-center justify-between gap-3 border-b px-5 py-3 last:border-0"
            >
              <span className="min-w-0 text-xs">
                <strong className="block truncate">{r.name}</strong>
                <span className="text-[10px] text-muted-foreground">
                  {r.date.slice(0, 5)} • {r.start}–{r.end} • {r.neighborhoods}
                </span>
              </span>
              <Status value={r.status} />
            </div>
          ))}
          {!radio.length && <p className="empty-note">Nenhuma rota de áudio programada.</p>}
        </Panel>
        <Panel title="Suas campanhas" note={`${own.length} ativas`}>
          {own.map((c) => (
            <div key={c.id} className="border-b px-5 py-3 last:border-0">
              <div className="flex items-center justify-between gap-2">
                <strong className="text-xs">{c.name}</strong>
                <span className="text-[10px] text-muted-foreground">{c.period}</span>
              </div>
              <p className="mt-1 text-[10px] text-muted-foreground">{c.services.join(" • ")}</p>
              {c.goal > 0 && (
                <>
                  <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-muted">
                    <div
                      className="h-full rounded-full bg-primary"
                      style={{ width: `${Math.min(100, (c.done / c.goal) * 100)}%` }}
                    />
                  </div>
                  <p className="mt-1 text-[10px] text-muted-foreground">
                    {n(c.done)} de {n(c.goal)} panfletos
                  </p>
                </>
              )}
            </div>
          ))}
        </Panel>
      </div>
      <h2 className="mb-4 flex items-center gap-2 text-base font-semibold">
        <Camera className="size-4 text-primary" />
        Panfletagem com comprovação visual
      </h2>
      <div className="mb-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {proofs.map((p) => (
          <article key={p.place} className="panel">
            <div className="relative aspect-video">
              <img
                src={fieldPhoto}
                alt={`Comprovação de panfletagem em ${p.place}`}
                loading="lazy"
                className="size-full object-cover"
              />
              <span className="absolute bottom-0 left-0 right-0 bg-overlay p-2 text-[9px] text-device-foreground">
                {p.when} • {p.place}
              </span>
            </div>
            <div className="flex items-center justify-between p-4 text-xs">
              <strong>{p.count} panfletos</strong>
              <span className="flex items-center gap-1.5 text-success">
                <ShieldCheck className="size-3.5" />
                Verificada
              </span>
            </div>
          </article>
        ))}
      </div>
      <Panel title="Suas solicitações e mensagens" note={`${mine.length} registros`}>
        {mine.map((m) => (
          <div key={m.id} className="border-b px-5 py-4 last:border-0">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-semibold">
                <span className="mr-2 status status-offline">{m.kind}</span>
                {m.subject}
              </p>
              <span className="flex items-center gap-2 text-[10px] text-muted-foreground">
                {m.time}
                <Status value={m.status === "Nova" ? "Em análise" : "Atendida"} />
              </span>
            </div>
            <p className="mt-2 text-[11px] text-muted-foreground">{m.body}</p>
            {m.reply && (
              <p className="mt-2 border-l-2 border-primary pl-3 text-[11px]">
                <strong>Gestor:</strong> {m.reply}
              </p>
            )}
          </div>
        ))}
        {!mine.length && <p className="empty-note">Nenhuma solicitação enviada.</p>}
      </Panel>
      <DemoModal
        title="Solicitar Novo Serviço / Campanha"
        description="O pedido chega na hora à Torre de Controle do gestor."
        open={modal === "servico"}
        onClose={() => setModal("")}
      >
        <form
          className="grid gap-4"
          onSubmit={(e) => {
            e.preventDefault();
            const f = new FormData(e.currentTarget);
            const services = f.getAll("services").map(String);
            if (!services.length) {
              toast.error("Escolha ao menos um serviço.");
              return;
            }
            sendAdvertiserMessage({
              ...PORTAL_CLIENT,
              kind: "Solicitação",
              subject: `Novo serviço: ${services.join(" + ")}`,
              body: `${String(f.get("body"))} • Período desejado: ${String(f.get("period"))}`,
            });
            setModal("");
            toast.success("Solicitação enviada ao gestor");
          }}
        >
          <fieldset>
            <legend className="mb-2 text-xs font-medium">Serviços desejados</legend>
            <div className="flex flex-wrap gap-4">
              {SERVICES.map((s) => (
                <label key={s} className="flex items-center gap-2 font-normal">
                  <input
                    type="checkbox"
                    name="services"
                    value={s}
                    className="size-4 w-4 shrink-0 p-0"
                  />
                  {s}
                </label>
              ))}
            </div>
          </fieldset>
          <label>
            Período desejado
            <input name="period" required placeholder="Ex.: 05/12 a 20/12" />
          </label>
          <label>
            O que você precisa
            <textarea
              name="body"
              rows={3}
              required
              placeholder="Bairros, público, quantidade de panfletos, horários…"
            />
          </label>
          <Button type="submit">Enviar solicitação</Button>
        </form>
      </DemoModal>
      <DemoModal
        title="Mensagem Direta ao Gestor"
        open={modal === "mensagem"}
        onClose={() => setModal("")}
      >
        <form
          className="grid gap-4"
          onSubmit={(e) => {
            e.preventDefault();
            const f = new FormData(e.currentTarget);
            sendAdvertiserMessage({
              ...PORTAL_CLIENT,
              kind: "Mensagem",
              subject: String(f.get("subject")),
              body: String(f.get("body")),
            });
            setModal("");
            toast.success("Mensagem enviada ao gestor");
          }}
        >
          <label>
            Assunto
            <input name="subject" required placeholder="Ex.: Troca da arte da campanha" />
          </label>
          <label>
            Mensagem
            <textarea name="body" rows={4} required placeholder="Escreva para o gestor" />
          </label>
          <Button type="submit">Enviar mensagem</Button>
        </form>
      </DemoModal>
    </>
  );
}
