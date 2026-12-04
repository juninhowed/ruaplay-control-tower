import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { ChevronRight, MessageSquare, Monitor, Radio, Send, Wrench } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useDemo } from "./demo-state";
import { DemoModal, Status } from "./shared";
import { matchesPolo } from "./network-data";
import { isRadioActive } from "./backoffice-data";
import { RadioSimButtons } from "./radio-routes";
import { TvMaintenanceModal, tvStatus } from "./tv-maintenance";

/** Três colunas de acompanhamento ao vivo, logo abaixo do mapa da Torre de Controle. */
export function ControlPanels() {
  const {
    radioRoutes,
    orders,
    dispatchOrder,
    tvs,
    polo,
    networkHubs: hubs,
    advertiserMessages,
    answerAdvertiserMessage,
  } = useDemo();
  const [tvId, setTvId] = useState<number | null>(null);
  const [replying, setReplying] = useState<number | null>(null);
  const radio = radioRoutes.filter(
    (r) => isRadioActive(r.status) && (polo === "todos" || r.poloId === polo),
  );
  const deliveries = orders.filter(
    (o) =>
      o.status !== "Entregue" &&
      (matchesPolo(o.originHub, polo, hubs) || matchesPolo(o.destinationHub, polo, hubs)),
  );
  const regionalTVs = tvs.filter((t) => matchesPolo(t.hubId, polo, hubs));
  const critical = regionalTVs.filter((t) => !t.online || t.maintenance);
  const fresh = advertiserMessages.filter((m) => m.status === "Nova").length;
  const message = advertiserMessages.find((m) => m.id === replying);
  return (
    <div className="@container">
      <div className="grid items-start gap-5 @xl:grid-cols-3">
        <section className="panel" aria-label="Rotas de Motorádio e Entregas Ativas">
          <div className="panel-head">
            <h2 className="panel-title flex min-w-0 items-center gap-2 text-[13px]!">
              <Radio className="size-4 shrink-0 text-media" />
              Motorádio e entregas
            </h2>
            <span className="text-[10px] text-muted-foreground">
              {radio.length + deliveries.length}
            </span>
          </div>
          <div className="live-list">
            {radio.map((r) => (
              <div key={`r${r.id}`} className="border-b px-4 py-3 last:border-0">
                <p className="text-[11px] font-semibold">{r.name}</p>
                <div className="mt-1.5">
                  <Status value={r.status} />
                </div>
                <p className="mb-2 mt-1.5 text-[10px] text-muted-foreground">
                  {r.courier} • {r.start}–{r.end}
                </p>
                <RadioSimButtons route={r} />
              </div>
            ))}
            {deliveries.map((o) => (
              <div key={`o${o.id}`} className="border-b px-4 py-3 last:border-0">
                <p className="text-[11px] font-semibold">Pedido #{o.id}</p>
                <div className="mt-1.5">
                  <Status value={o.status === "Pendente" ? "Pendente" : "Em Entrega"} />
                </div>
                <p className="mb-2 mt-1.5 text-[10px] text-muted-foreground">
                  {o.agent} • {o.eta}
                </p>
                {o.status === "Pendente" ? (
                  <Button
                    size="sm"
                    className="h-7 w-full text-[11px]"
                    aria-label={`Despachar pedido ${o.id}`}
                    onClick={() => {
                      const courier = dispatchOrder(o.id);
                      if (courier) toast.success(`Pedido #${o.id} despachado para ${courier}`);
                      else toast.error("Nenhum motoboy online disponível agora.");
                    }}
                  >
                    <Send />
                    Despachar
                  </Button>
                ) : (
                  <Button asChild size="sm" variant="outline" className="h-7 w-full text-[11px]">
                    <Link to="/despacho">
                      Acompanhar
                      <ChevronRight />
                    </Link>
                  </Button>
                )}
              </div>
            ))}
            {!radio.length && !deliveries.length && (
              <p className="empty-note">Nenhuma rota ou entrega em andamento.</p>
            )}
          </div>
        </section>
        <section className="panel" aria-label="Status das TVs e Mídia">
          <div className="panel-head">
            <h2 className="panel-title flex min-w-0 items-center gap-2 text-[13px]!">
              <Monitor className="size-4 shrink-0 text-primary" />
              TVs e mídia
            </h2>
            <Button asChild variant="link" className="h-auto p-0 text-[10px]">
              <Link to="/tvs">Ver todas</Link>
            </Button>
          </div>
          <div className="grid grid-cols-3 border-b text-center">
            {[
              [
                "Online",
                regionalTVs.filter((t) => t.online && !t.maintenance).length,
                "text-success",
              ],
              [
                "Offline",
                regionalTVs.filter((t) => !t.online && !t.maintenance).length,
                "text-destructive",
              ],
              ["Em manut.", regionalTVs.filter((t) => t.maintenance).length, "text-warning"],
            ].map(([label, value, color]) => (
              <p key={label} className="min-w-0 py-3">
                <strong className={`block text-lg ${color}`}>{value}</strong>
                <span className="text-[10px] text-muted-foreground">{label}</span>
              </p>
            ))}
          </div>
          <div className="live-list">
            {critical.map((t) => (
              <div key={t.id} className="border-b px-4 py-3 last:border-0">
                <p className="text-[11px] font-semibold">{t.name}</p>
                <div className="mt-1.5">
                  <Status value={tvStatus(t)} />
                </div>
                <p className="mb-2 mt-1.5 text-[10px] text-muted-foreground">
                  {t.maintenance ?? `Último sinal: ${t.signal}`}
                </p>
                {!t.maintenance && (
                  <Button
                    size="sm"
                    className="h-7 w-full text-[11px]"
                    aria-label={`Abrir manutenção de ${t.name}`}
                    onClick={() => setTvId(t.id)}
                  >
                    <Wrench />
                    Abrir manutenção
                  </Button>
                )}
              </div>
            ))}
            {!critical.length && <p className="empty-note">Todas as telas no ar.</p>}
          </div>
        </section>
        <section className="panel" aria-label="Solicitações e Mensagens de Anunciantes">
          <div className="panel-head">
            <h2 className="panel-title flex min-w-0 items-center gap-2 text-[13px]!">
              <MessageSquare className="size-4 shrink-0 text-info" />
              Anunciantes
            </h2>
            <span className={`status ${fresh ? "status-alert" : "status-online"}`}>
              {fresh ? <span className="live-dot bg-destructive!" /> : null}
              {fresh} {fresh === 1 ? "nova" : "novas"}
            </span>
          </div>
          <div className="live-list">
            {advertiserMessages.map((m) => (
              <div key={m.id} className="border-b px-4 py-3 last:border-0">
                <p className="text-[11px] font-semibold">{m.subject}</p>
                <div className="mt-1.5">
                  <Status value={m.status} />
                </div>
                <p className="mt-1 text-[10px] text-muted-foreground">
                  {m.kind} • {m.client} • {m.time}
                </p>
                <p className="mb-2 mt-1 line-clamp-2 text-[10px]">{m.body}</p>
                {m.status === "Nova" && (
                  <Button
                    size="sm"
                    className="h-7 w-full text-[11px]"
                    aria-label={`Responder ${m.subject}`}
                    onClick={() => setReplying(m.id)}
                  >
                    <MessageSquare />
                    Responder / Atender
                  </Button>
                )}
              </div>
            ))}
          </div>
        </section>
      </div>
      <TvMaintenanceModal tvId={tvId} onClose={() => setTvId(null)} />
      <DemoModal
        title={message?.subject ?? "Mensagem"}
        description={message ? `${message.author} • ${message.client}` : ""}
        open={!!message}
        onClose={() => setReplying(null)}
      >
        {message && (
          <form
            className="grid gap-4"
            onSubmit={(e) => {
              e.preventDefault();
              const reply = String(new FormData(e.currentTarget).get("reply"));
              answerAdvertiserMessage(message.id, reply);
              setReplying(null);
              toast.success(`Resposta enviada para ${message.author}`);
            }}
          >
            <p className="rounded-md bg-muted p-3 text-xs">{message.body}</p>
            <label>
              Resposta ao anunciante
              <textarea
                name="reply"
                rows={3}
                required
                placeholder="Ex.: Recebido! Programamos para sábado."
              />
            </label>
            <Button type="submit">
              <Send />
              Enviar e marcar como atendida
            </Button>
          </form>
        )}
      </DemoModal>
    </div>
  );
}
