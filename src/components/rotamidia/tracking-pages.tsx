import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  Play,
  Pause,
  RotateCcw,
  Route,
  MapPin,
  Clock,
  Gauge,
  ShieldCheck,
  Save,
  Navigation,
  ListOrdered,
  CloudUpload,
  Database,
  Monitor,
  ArrowRight,
  Signal,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { useDemo } from "./demo-state";
import { PageHeading, Status, TabButtons } from "./shared";
import { PoloSelector } from "./polo-selector";
import { getHub, matchesPolo } from "./network-data";
import { OperationMap } from "./operation-map";
import {
  historyFor,
  summarizeTrack,
  positionAt,
  replayStep,
  timeLabel,
  type TrackingSettings,
} from "./tracking-data";
import { toast } from "sonner";

export function TrackingHistoryPage() {
  const {
    agents,
    selectedAgent,
    consultLocation,
    polo,
    fences,
    radioRoutes,
    networkHubs: hubs,
  } = useDemo();
  const [agentId, setAgentId] = useState(selectedAgent ?? agents[0]?.id ?? 1);
  const [group, setGroup] = useState("Todos");
  const [unit, setUnit] = useState("todas");
  const units = hubs.filter((h) => polo === "todos" || h.polo === polo);
  const listed = agents.filter(
    (a) =>
      (group === "Todos" || a.role === (group === "Motoboys" ? "Motoboy" : "Promotor")) &&
      matchesPolo(a.hubId, polo, hubs) &&
      (unit === "todas" || a.hubId === unit),
  );
  const [date, setDate] = useState("2026-11-26");
  const [progress, setProgress] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [compare, setCompare] = useState(true);
  const [stop, setStop] = useState(-1);
  const agent = listed.find((a) => a.id === agentId) ?? listed[0];
  const promoter = agent?.role === "Promotor";
  // Promotor: cerca virtual em que atua. Motoboy: rota de áudio em andamento, se houver.
  const fence = promoter
    ? (fences.find((f) => f.promoter === agent?.name) ??
      fences.find((f) => f.hubId === agent?.hubId))
    : undefined;
  const audio = promoter
    ? undefined
    : radioRoutes.find((r) => r.courier === agent?.name && r.status === "Em Rota de Áudio");
  const points = agent ? historyFor(agent, date) : [];
  const summary = summarizeTrack(points);
  const position = positionAt(points, progress);
  const planned = [points[0], points[1], points[4], points[6]].filter((p) => p !== undefined);
  const plannedKm = summarizeTrack(planned).km;
  useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(() => setProgress((p) => replayStep(p, speed)), 250);
    return () => window.clearInterval(timer);
  }, [playing, speed]);
  useEffect(() => {
    if (progress >= 100) setPlaying(false);
  }, [progress]);
  function reset() {
    setProgress(0);
    setPlaying(false);
    setStop(-1);
  }
  return (
    <>
      <PageHeading
        title="Rastreamento e Histórico"
        eyebrow="LOCALIZAÇÃO • MERCADÃO DOS CELULARES"
        description="Trajetos, paradas e posição dos agentes durante o turno."
      >
        <span className="status status-online">
          <ShieldCheck className="size-3" />
          Histórico de trajetos
        </span>
      </PageHeading>
      <TabButtons
        items={["Todos", "Motoboys", "Promotores"]}
        value={group}
        onChange={(g) => {
          setGroup(g);
          reset();
        }}
      />
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <PoloSelector />
        <select
          aria-label="Filtrar unidade"
          className="w-auto text-xs"
          value={units.some((h) => h.id === unit) ? unit : "todas"}
          onChange={(e) => {
            setUnit(e.target.value);
            reset();
          }}
        >
          <option value="todas">Todas as unidades</option>
          {units.map((h) => (
            <option key={h.id} value={h.id}>
              {h.name}
            </option>
          ))}
        </select>
        <span className="ml-auto text-[11px] text-muted-foreground">
          {listed.length} {listed.length === 1 ? "agente" : "agentes"}
        </span>
      </div>
      <div
        className="mb-6 grid grid-cols-2 gap-2 md:grid-cols-3 xl:grid-cols-6"
        role="list"
        aria-label="Agentes rastreados"
      >
        {listed.map((a) => (
          <Button
            key={a.id}
            role="listitem"
            variant="outline"
            aria-pressed={agent?.id === a.id}
            className={`h-auto justify-start gap-2 p-2.5 text-left ${agent?.id === a.id ? "border-primary bg-accent" : ""}`}
            onClick={() => {
              setAgentId(a.id);
              consultLocation(a.id);
              reset();
            }}
          >
            <img src={a.photo} alt="" className="avatar" />
            <span className="min-w-0">
              <span className="block truncate text-[11px] font-semibold">{a.name}</span>
              <span className="mt-0.5 block truncate text-[10px] font-normal text-muted-foreground">
                {a.role} • {getHub(a.hubId, hubs)?.name ?? "Sem loja"}
              </span>
            </span>
          </Button>
        ))}
      </div>
      {!agent && <p className="empty-note panel">Nenhum motoboy ou promotor com estes filtros.</p>}
      {agent && (
        <>
          <div className="mb-6 flex flex-wrap items-end gap-4">
            <label>
              Data
              <input
                aria-label="Data do trajeto"
                required
                type="date"
                max="2026-11-26"
                value={date}
                onChange={(e) => {
                  if (e.target.value) {
                    setDate(e.target.value);
                    reset();
                  }
                }}
              />
            </label>
            {agent?.role === "Motoboy" && (
              <label className="mb-3 flex items-center gap-2">
                <Switch
                  checked={compare}
                  onCheckedChange={setCompare}
                  aria-label="Comparar rota prevista"
                />
                Rota prevista × realizada
              </label>
            )}
          </div>
          <div className="mb-6 grid grid-cols-2 gap-4 border-y py-5 lg:grid-cols-5">
            {[
              [Route, "Quilômetros rodados", `${summary.km.toFixed(1).replace(".", ",")} km`],
              [Clock, "Em movimento", `${summary.moving} min`],
              [Pause, "Tempo parado", `${summary.stopped} min`],
              [MapPin, "Paradas", summary.stops],
              [Gauge, "Velocidade máxima", `${summary.maxSpeed} km/h`],
            ].map(([Icon, label, value]) => {
              const MetricIcon = Icon as typeof Route;
              return (
                <div key={String(label)}>
                  <p className="mb-2 flex items-center gap-2 text-xs text-muted-foreground">
                    <MetricIcon className="size-4" />
                    {String(label)}
                  </p>
                  <strong className="text-xl font-semibold">{String(value)}</strong>
                </div>
              );
            })}
          </div>
          <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_290px]">
            <section className="panel min-w-0">
              <div className="panel-head">
                <div className="flex items-center gap-3">
                  <img src={agent?.photo} alt={agent?.name} className="avatar" />
                  <div>
                    <h2 className="panel-title">{agent?.name}</h2>
                    <p className="mt-1 text-[10px] text-muted-foreground">
                      {date.split("-").reverse().join("/")} • Curitiba e região
                    </p>
                  </div>
                </div>
                <Status value={agent?.status ?? "Offline"} />
              </div>
              <OperationMap
                track={points}
                planned={agent?.role === "Motoboy" && compare ? planned : []}
                replayPosition={position}
                {...(fence ? { fenceIds: [fence.id] } : {})}
                {...(audio ? { pins: audio.waypoints } : {})}
                hideAgents
                selectedStop={stop}
                onStop={(i) => {
                  setStop(i);
                  setProgress((i / Math.max(1, points.length - 1)) * 100);
                  setPlaying(false);
                }}
              />
              <div className="flex flex-wrap items-center gap-4 border-t px-5 py-3 text-[11px]">
                <span className="flex items-center gap-2 text-primary">
                  <Route className="size-3.5" />
                  {promoter ? "Deslocamento no ponto" : "Realizada"}
                </span>
                {fence && (
                  <span className="flex items-center gap-2">
                    <ShieldCheck className="size-3.5 text-success" />
                    Cerca virtual: {fence.name} • tolerância de {fence.tolerance} m
                  </span>
                )}
                {audio && (
                  <span className="text-media">
                    Rota de áudio #{audio.id} • {audio.waypoints.length} pontos de passagem
                  </span>
                )}
                {agent?.role === "Motoboy" && compare && (
                  <>
                    <span className="text-info">- - Prevista</span>
                    <span className="text-warning">
                      Desvio: +
                      {Math.max(0, summary.km - plannedKm)
                        .toFixed(1)
                        .replace(".", ",")}{" "}
                      km
                    </span>
                  </>
                )}
              </div>
              <div className="border-t p-4">
                <div className="mb-3 flex flex-wrap items-center gap-2">
                  <Button
                    size="icon"
                    aria-label={playing ? "Pausar replay" : "Reproduzir trajeto"}
                    title={playing ? "Pausar replay" : "Reproduzir trajeto"}
                    onClick={() => {
                      if (progress === 100) setProgress(0);
                      setPlaying(!playing);
                    }}
                  >
                    {playing ? <Pause /> : <Play />}
                  </Button>
                  <Button
                    variant="outline"
                    size="icon"
                    aria-label="Reiniciar replay"
                    title="Reiniciar replay"
                    onClick={reset}
                  >
                    <RotateCcw />
                  </Button>
                  <span className="mx-2 font-mono text-sm" aria-label="Horário do replay">
                    {timeLabel(position.minute)}
                  </span>
                  <div className="ml-auto flex gap-1">
                    {[1, 2, 4].map((s) => (
                      <Button
                        key={s}
                        size="sm"
                        variant={speed === s ? "secondary" : "ghost"}
                        aria-pressed={speed === s}
                        onClick={() => setSpeed(s)}
                      >
                        {s}x
                      </Button>
                    ))}
                  </div>
                </div>
                <input
                  className="h-6 p-0 accent-primary"
                  type="range"
                  min="0"
                  max="100"
                  step="0.1"
                  aria-label="Progresso do replay"
                  value={progress}
                  onChange={(e) => {
                    setProgress(Number(e.target.value));
                    setPlaying(false);
                  }}
                />
                <div className="flex justify-between text-[10px] text-muted-foreground">
                  <span>08:00 • Saída</span>
                  <span>{Math.round(progress)}% do trajeto</span>
                  <span>09:35 • Retorno</span>
                </div>
              </div>
            </section>
            <section className="min-w-0">
              <h2 className="mb-4 text-sm font-semibold">
                {promoter ? "Pontos de passagem" : "Pontos de parada"}{" "}
                <span className="text-muted-foreground">{summary.stops}</span>
              </h2>
              <div className="space-y-3">
                {points.map(
                  (p, i) =>
                    p.stopMinutes > 0 && (
                      <Button
                        key={i}
                        variant="outline"
                        className={`h-auto w-full justify-start gap-3 whitespace-normal p-4 text-left ${stop === i ? "border-primary bg-accent" : ""}`}
                        onClick={() => {
                          setStop(i);
                          setProgress((i / (points.length - 1)) * 100);
                          setPlaying(false);
                        }}
                      >
                        <MapPin className="size-4 shrink-0 text-primary" />
                        <span className="min-w-0">
                          <strong className="block text-xs">
                            {timeLabel(p.minute)} • {p.stopMinutes} min parado
                          </strong>
                          <span className="mt-2 block text-[10px] font-normal leading-relaxed text-muted-foreground">
                            {p.street}
                          </span>
                        </span>
                      </Button>
                    ),
                )}
              </div>
              {agent?.role === "Motoboy" && compare && (
                <div className="mt-5 border-y py-4">
                  <h3 className="text-xs font-semibold text-warning">Desvio destacado</h3>
                  <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                    Trecho de reposição fora da rota prevista. Parada de apoio registrada às{" "}
                    {timeLabel(points[2]?.minute ?? 0)}.
                  </p>
                </div>
              )}
            </section>
          </div>
        </>
      )}
    </>
  );
}

export function TrackingSettingsPage() {
  const { trackingSettings, setTrackingSettings } = useDemo();
  const [draft, setDraft] = useState(trackingSettings);
  const [saved, setSaved] = useState(false);
  function update<K extends keyof TrackingSettings>(key: K, value: TrackingSettings[K]) {
    setDraft((prev) => ({ ...prev, [key]: value }));
    setSaved(false);
  }
  return (
    <>
      <PageHeading
        title="Configurações de Rastreamento"
        description="Coleta de posição, alertas e privacidade durante a operação."
      />
      <div className="mb-6 flex items-center gap-3 border-l-4 border-primary bg-accent p-4 text-sm">
        <ShieldCheck className="size-5 shrink-0 text-primary" />O rastreamento ocorre apenas durante
        o turno do colaborador
      </div>
      <form
        className="max-w-4xl"
        onSubmit={(e) => {
          e.preventDefault();
          setTrackingSettings(draft);
          setSaved(true);
          toast.success("Configurações de rastreamento salvas na sessão");
        }}
      >
        <section className="border-b pb-6">
          <h2 className="mb-4 text-base font-semibold">Frequência de coleta de GPS</h2>
          <div className="grid gap-4 sm:grid-cols-3">
            <label>
              Motoboy em movimento (5 a 10 s)
              <input
                required
                type="number"
                min="5"
                max="10"
                value={draft.movingSeconds}
                onChange={(e) => update("movingSeconds", Number(e.target.value))}
              />
            </label>
            <label>
              Motoboy parado (30 s)
              <input type="number" value={30} readOnly aria-label="Motoboy parado em segundos" />
            </label>
            <label>
              Promotor (30 a 60 s)
              <input
                required
                type="number"
                min="30"
                max="60"
                value={draft.promoterSeconds}
                onChange={(e) => update("promoterSeconds", Number(e.target.value))}
              />
            </label>
          </div>
        </section>
        <section className="border-b py-6">
          <h2 className="mb-4 text-base font-semibold">Regras de alerta</h2>
          {(
            [
              ["lowBattery", "Bateria baixa (< 15%)"],
              ["noSignal", "Ausência de sinal GPS"],
              ["outsideFence", "Saída da cerca virtual"],
              ["speeding", "Velocidade acima do limite"],
              ["fakeGPS", "Suspeita de GPS falso"],
            ] as const
          ).map(([key, label]) => (
            <div
              key={key}
              className="flex items-center justify-between gap-4 border-b py-3 last:border-0"
            >
              <label htmlFor={key} className="text-sm">
                {label}
              </label>
              <Switch id={key} checked={draft[key]} onCheckedChange={(v) => update(key, v)} />
            </div>
          ))}
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <label>
              Alertar sem sinal após (minutos)
              <input
                required
                type="number"
                min="1"
                max="60"
                value={draft.noSignalMinutes}
                onChange={(e) => update("noSignalMinutes", Number(e.target.value))}
              />
            </label>
            <label>
              Limite de velocidade (km/h)
              <input
                required
                type="number"
                min="10"
                max="120"
                value={draft.speedLimit}
                onChange={(e) => update("speedLimit", Number(e.target.value))}
              />
            </label>
          </div>
        </section>
        <section className="py-6">
          <h2 className="mb-4 text-base font-semibold">Horário e retenção</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <label>
              Horário de rastreamento
              <select aria-label="Horário permitido">
                <option>Somente durante o turno</option>
              </select>
            </label>
            <label>
              Apagar histórico após (dias)
              <input
                required
                type="number"
                min="1"
                max="365"
                value={draft.retentionDays}
                onChange={(e) => update("retentionDays", Number(e.target.value))}
              />
            </label>
          </div>
          <p className="mt-3 text-xs text-muted-foreground">
            Pausas e encerramento do turno interrompem a coleta. Histórico demonstrativo; nenhuma
            localização real é armazenada.
          </p>
        </section>
        <div className="flex flex-wrap items-center gap-4">
          <Button type="submit">
            <Save />
            Salvar configurações
          </Button>
          {saved && <span className="text-xs text-success">Preferências salvas nesta sessão</span>}
          <Button asChild variant="link">
            <Link to="/consentimento">
              Consentimento e LGPD
              <ArrowRight />
            </Link>
          </Button>
        </div>
      </form>
    </>
  );
}

export function LocationConsentPage() {
  const { locationConsent, setLocationConsent, trackingSettings } = useDemo();
  return (
    <>
      <PageHeading
        title="Consentimento de Localização"
        description="Transparência sobre o uso da localização durante o turno."
      />
      <div className="max-w-3xl">
        <ShieldCheck className="mb-4 size-10 text-primary" />
        <h2 className="text-xl font-semibold">Usamos sua localização somente durante o turno</h2>
        <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
          A posição é utilizada para despacho, presença nos pontos e segurança. A coleta é
          interrompida no intervalo e ao encerrar o turno. Apenas responsáveis autorizados pela
          operação podem consultar os trajetos, com registro de acesso.
        </p>
        <div className="my-6 border-y py-5">
          <h3 className="mb-2 font-semibold">Retenção dos dados de localização</h3>
          <p className="text-sm leading-relaxed text-muted-foreground">
            O histórico seria apagado após {trackingSettings.retentionDays} dias. Você pode
            solicitar informações, acesso e exclusão ao responsável pela operação. Esta demonstração
            utiliza somente posições fictícias e não solicita permissões ao dispositivo.
          </p>
        </div>
        <label className="mb-5 flex items-start gap-3">
          <input
            className="mt-1 size-4"
            type="checkbox"
            checked={locationConsent}
            onChange={(e) => setLocationConsent(e.target.checked)}
          />
          <span>Estou ciente do uso de localização exclusivamente durante o turno.</span>
        </label>
        <p className={`mb-5 text-xs ${locationConsent ? "text-success" : "text-muted-foreground"}`}>
          {locationConsent
            ? "Consentimento demonstrativo registrado nesta sessão."
            : "Consentimento ainda não registrado."}
        </p>
        <Button
          onClick={() => {
            setLocationConsent(true);
            toast.success("Consentimento demonstrativo registrado");
          }}
        >
          <ShieldCheck />
          Aceitar
        </Button>
      </div>
    </>
  );
}

export function LocationExplanationPage() {
  const steps = [
    {
      icon: Navigation,
      title: "App lê o GPS",
      detail: "Somente no turno e com consentimento do colaborador.",
      tag: "01 • DISPOSITIVO",
    },
    {
      icon: ListOrdered,
      title: "Fila local",
      detail: "Guarda os pontos se não houver internet.",
      tag: "02 • CONTINUIDADE",
    },
    {
      icon: CloudUpload,
      title: "Envio em lote para a API",
      detail: "Sincroniza os registros quando a conexão volta.",
      tag: "03 • SINCRONIZAÇÃO",
    },
    {
      icon: ShieldCheck,
      title: "Validação",
      detail: "Confere fraude, velocidade, horário e cerca virtual.",
      tag: "04 • CONFIANÇA",
    },
    {
      icon: Database,
      title: "Histórico e posição atual",
      detail: "Banco de histórico e cache da posição mais recente, com retenção limitada.",
      tag: "05 • DADOS",
    },
    {
      icon: Monitor,
      title: "Mapa ao vivo no dashboard",
      detail: "Exibe agentes, alertas, trajetos e pontos de parada.",
      tag: "06 • OPERAÇÃO",
    },
  ];
  return (
    <>
      <PageHeading
        title="Como funciona a localização"
        description="Da posição no celular ao acompanhamento da operação."
      />
      <div className="mb-8 flex items-center gap-2 border-y py-4 text-xs text-muted-foreground">
        <Signal className="size-4 text-primary" />
        Fluxo ilustrativo • Sem GPS, API ou armazenamento real
      </div>
      <div className="tracking-flow">
        {steps.map((s) => (
          <section key={s.tag} className="border-b pb-6">
            <div className="mb-4 flex items-center justify-between">
              <span className="grid size-12 place-items-center rounded-md bg-accent text-primary">
                <s.icon className="size-6" />
              </span>
              <ArrowRight className="size-5 text-muted-foreground" />
            </div>
            <p className="mb-2 text-[10px] text-muted-foreground">{s.tag}</p>
            <h2 className="text-base font-semibold">{s.title}</h2>
            <p className="mt-3 text-xs leading-relaxed text-muted-foreground">{s.detail}</p>
          </section>
        ))}
      </div>
      <div className="mt-8 flex flex-wrap gap-3">
        <Button asChild>
          <Link to="/rastreamento">
            <Route />
            Histórico de trajetos
          </Link>
        </Button>
        <Button asChild variant="outline">
          <Link to="/configuracoes-rastreamento">
            Configurações de rastreamento
            <ArrowRight />
          </Link>
        </Button>
      </div>
    </>
  );
}
