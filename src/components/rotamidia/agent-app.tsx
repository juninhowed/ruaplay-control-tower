import { useState, useEffect } from "react";
import {
  Fingerprint,
  Camera,
  MapPin,
  Check,
  Play,
  Home,
  UserRound,
  Clock,
  ArrowLeft,
  Files,
  ShieldCheck,
  Wifi,
  WifiOff,
  Navigation,
  Mic,
  Phone,
  ChevronRight,
  CheckCircle2,
  Power,
  Route,
  TriangleAlert,
  Bike,
  Send,
  Smartphone,
  Wallet,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeading, TabButtons, Status, DemoModal } from "./shared";
import { OperationMap } from "./operation-map";
import { fieldPhoto, nextDeliveryStatus } from "./demo-data";
import { useDemo } from "./demo-state";
import { toast } from "sonner";
import { getHub } from "./network-data";
import {
  ReceiveMaterial,
  MaterialPanel,
  RestockScreen,
  ClosingScreen,
  AgentHomeExtras,
  RouteScreen,
  ReminderSimulator,
} from "./agent-material";
import { MobileTrackingStatus, LocationPermission, PromoterPerimeter } from "./mobile-tracking";
import { pendingAfterConnection } from "./tracking-data";
import { AgentEarnings } from "./agent-earnings";
export function AgentApp() {
  const {
    agents,
    setAgents,
    orders,
    setOrders,
    locationConsent,
    stockRows,
    flyerRoutes,
    confirmReceipt,
    registerDelivery,
    closeStockRow,
  } = useDemo();
  const [role, setRole] = useState("Promotor");
  const [screen, setScreen] = useState("login");
  const [active, setActive] = useState(false);
  const [online, setOnline] = useState(true);
  const [seconds, setSeconds] = useState(0);
  const [deliveries, setDeliveries] = useState<{ time: string; quantity: number }[]>([]);
  const [routeId, setRouteId] = useState(0);
  const [proofs, setProofs] = useState(0);
  const [talk, setTalk] = useState(false);
  const [sos, setSos] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(1043);
  const [paused, setPaused] = useState(false);
  const [pauseOpen, setPauseOpen] = useState(false);
  const [pauseReason, setPauseReason] = useState("Almoço");
  const [nearEdge, setNearEdge] = useState(false);
  const [gpsWeak, setGpsWeak] = useState(false);
  const [battery, setBattery] = useState(78);
  const [pending, setPending] = useState(0);
  const agent = agents.find((a) => a.role === role);
  const agentHub = getHub(agent?.hubId);
  const stock = role === "Promotor" ? stockRows.find((r) => r.promoter === agent?.name) : undefined;
  const count = stock?.delivered ?? 0;
  const offeredRoute = flyerRoutes.find((r) => r.id === routeId);
  function endShift() {
    setActive(false);
    setPaused(false);
    if (agent)
      setAgents((prev) => prev.map((a) => (a.id === agent.id ? { ...a, status: "Offline" } : a)));
    setScreen("summary");
  }
  const order = orders.find((o) => o.id === selectedOrder);
  useEffect(() => {
    if (!active) return;
    const timer = window.setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => window.clearInterval(timer);
  }, [active]);
  const timer = `${String(Math.floor(seconds / 3600)).padStart(2, "0")}:${String(Math.floor(seconds / 60) % 60).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;
  function changeRole(s: string) {
    if (active && agent)
      setAgents((prev) => prev.map((a) => (a.id === agent.id ? { ...a, status: "Offline" } : a)));
    setRole(s);
    setScreen("login");
    setActive(false);
    setSeconds(0);
    setPaused(false);
    setNearEdge(false);
  }
  function start() {
    if (!locationConsent) {
      setScreen("permission");
      return;
    }
    beginShift();
  }
  function beginShift() {
    setActive(true);
    setPaused(false);
    if (agent)
      setAgents((prev) =>
        prev.map((a) =>
          a.id === agent.id ? { ...a, status: role === "Motoboy" ? "Em rota" : "Online" } : a,
        ),
      );
    setSeconds(0);
    setScreen(stock && !stock.received ? "receive" : "active");
  }
  const back = (
    <Button
      variant="ghost"
      size="icon"
      aria-label="Voltar no aplicativo"
      onClick={() => setScreen(active ? "active" : "home")}
    >
      <ArrowLeft />
    </Button>
  );
  return (
    <>
      <PageHeading title="App do Agente" description="A operação acompanha quem está na rua.">
        <span className="status status-online">
          <Smartphone className="size-3" />
          Aplicativo de campo
        </span>
      </PageHeading>
      <div className="mx-auto grid max-w-4xl gap-10 lg:grid-cols-[344px_minmax(0,1fr)]">
        <div>
          <TabButtons items={["Promotor", "Motoboy"]} value={role} onChange={changeRole} />
          <div className="phone">
            <div className="phone-notch" />
            <div className="absolute left-5 right-5 top-3 flex justify-between text-[10px] font-semibold">
              <span>14:32</span>
              <span>● ▰</span>
            </div>
            <div className="phone-content">
              {!online && active && (
                <div className="mb-3 flex items-center gap-2 rounded bg-warning-soft p-2 text-[10px] text-warning">
                  <WifiOff className="size-3" />
                  <span>
                    Sem internet. Guardando sua localização e sincronizando quando reconectar
                    <strong className="mt-1 block">{pending} pontos pendentes</strong>
                  </span>
                </div>
              )}
              {active && (
                <MobileTrackingStatus
                  active={active}
                  paused={paused}
                  gpsWeak={gpsWeak}
                  battery={battery}
                />
              )}
              {screen === "login" ? (
                <div className="flex min-h-[470px] flex-col items-center justify-center text-center">
                  <span className="brand-mark mb-4 size-12">
                    <Route className="size-7" />
                  </span>
                  <h2 className="text-2xl font-bold">
                    Rua<span className="text-primary">play</span>
                  </h2>
                  <p className="mt-2 text-xs text-muted-foreground">
                    Conectado à sua próxima missão.
                  </p>
                  <img
                    src={agent?.photo}
                    alt={agent?.name}
                    className="mt-10 size-20 rounded-full object-cover"
                  />
                  <h3 className="mt-4 font-semibold">{agent?.name}</h3>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {role} • Araucária / Curitiba
                  </p>
                  <Button
                    className="mt-8 h-12 w-full"
                    onClick={() => {
                      setScreen("home");
                      toast.success("Biometria confirmada na demonstração");
                    }}
                  >
                    <Fingerprint className="size-5" />
                    Entrar com biometria
                  </Button>
                  <p className="mt-4 text-[10px] text-muted-foreground">
                    Login demonstrativo • Sem biometria real
                  </p>
                </div>
              ) : screen === "home" ? (
                <>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs text-muted-foreground">Boa tarde,</p>
                      <h2 className="mt-1 text-xl font-semibold">{agent?.name.split(" ")[0]} 👋</h2>
                    </div>
                    <img src={agent?.photo} alt={agent?.name} className="avatar" />
                  </div>
                  <div className="mt-6 border-y py-5">
                    <p className="text-[10px] text-muted-foreground">SEU TURNO DE HOJE</p>
                    <h3 className="mt-2 text-lg font-semibold">09:00 – 18:00</h3>
                    <p className="mt-2 flex items-center gap-1 text-xs text-muted-foreground">
                      <MapPin className="size-3" />
                      Entorno • Av. Dr. Vítor do Amaral
                    </p>
                  </div>
                  {agent && (
                    <AgentHomeExtras
                      name={agent.name}
                      role={role}
                      onOpenRoute={(id) => {
                        setRouteId(id);
                        setScreen("offer");
                      }}
                    />
                  )}
                  <div className="mt-5">
                    <OperationMap compact fence />
                  </div>
                  <Button className="mt-6 h-14 w-full text-base" onClick={() => setScreen("face")}>
                    <Play />
                    Iniciar turno
                  </Button>
                  <p className="mt-3 text-center text-[10px] text-muted-foreground">
                    Check-in facial e confirmação de local • Demo
                  </p>
                </>
              ) : screen === "face" ? (
                <>
                  {back}
                  <h2 className="mt-2 text-xl font-semibold">Check-in facial</h2>
                  <p className="mt-2 text-xs text-muted-foreground">Câmera demonstrativa</p>
                  <div className="relative mt-6 flex h-64 items-center justify-center rounded-lg bg-muted">
                    <img
                      src={agent?.photo}
                      alt="Prévia facial simulada"
                      className="size-48 rounded-full border-4 border-primary object-cover"
                    />
                    <span className="absolute bottom-3 rounded bg-card px-2 py-1 text-[10px] text-primary">
                      Rosto identificado • Demo
                    </span>
                  </div>
                  <div className="my-5 flex items-center gap-2 text-xs">
                    <MapPin className="size-4 text-primary" />
                    <div>
                      Entorno • Av. Dr. Vítor do Amaral
                      <p className="mt-1 text-[10px] text-muted-foreground">
                        Localização demonstrativa • Paraná • Local simulado
                      </p>
                    </div>
                    <Check className="ml-auto size-4 text-success" />
                  </div>
                  <Button className="h-12 w-full" onClick={start}>
                    <CheckCircle2 />
                    Confirmar local e iniciar
                  </Button>
                </>
              ) : screen === "permission" ? (
                <LocationPermission onAccept={beginShift} />
              ) : screen === "active" ? (
                <>
                  <div className="flex items-center justify-between">
                    <h2 className="text-lg font-semibold">Turno em andamento</h2>
                    <span className="status status-online">Ativo</span>
                  </div>
                  <p className="mt-1 text-[10px] text-muted-foreground">
                    {agent?.name} • {role}
                  </p>
                  <div className="my-5 flex items-center justify-between border-y py-3">
                    <Clock className="size-4 text-primary" />
                    <span className="font-mono text-2xl font-semibold">{timer}</span>
                    <span className="text-[10px] text-muted-foreground">Tempo de turno</span>
                  </div>
                  {role === "Promotor" ? (
                    <>
                      <PromoterPerimeter nearEdge={nearEdge} />
                      <div className="mt-2 flex items-center gap-1 text-[10px] text-success">
                        <MapPin className="size-3" />
                        Dentro do perímetro • Entorno • Av. Dr. Vítor do Amaral
                      </div>
                      {stock &&
                        (stock.closed ? (
                          <p className="my-4 rounded-md bg-muted p-3 text-xs text-muted-foreground">
                            Material de hoje já fechado • {count.toLocaleString("pt-BR")} panfletos
                            distribuídos
                          </p>
                        ) : (
                          <MaterialPanel
                            row={stock}
                            history={deliveries}
                            onRegister={(quantity) => {
                              registerDelivery(stock.id, quantity);
                              const now = new Date();
                              setDeliveries((list) => [
                                {
                                  quantity,
                                  time: `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`,
                                },
                                ...list,
                              ]);
                            }}
                            onRestock={() => setScreen("restock")}
                          />
                        ))}
                      <Button className="h-11 w-full" onClick={() => setScreen("photo")}>
                        <Camera />
                        Tirar foto de comprovação
                      </Button>
                    </>
                  ) : (
                    <>
                      <h3 className="mb-3 text-xs font-semibold">Suas corridas</h3>
                      {orders
                        .filter((o) => o.status !== "Pendente")
                        .map((o) => (
                          <div key={o.id} className="mb-3 border-b pb-3">
                            <div className="flex justify-between">
                              <strong className="text-xs">#{o.id}</strong>
                              <Status value={o.status} />
                            </div>
                            <p className="my-2 text-xs text-muted-foreground">{o.destination}</p>
                            <Button
                              variant="outline"
                              className="h-8 w-full text-xs"
                              onClick={() => {
                                setSelectedOrder(o.id);
                                setScreen("route");
                              }}
                            >
                              <Navigation />
                              Ver rota • {o.distance}
                            </Button>
                          </div>
                        ))}
                      <Button
                        variant="outline"
                        className={`w-full ${talk ? "bg-accent text-primary" : ""}`}
                        onClick={() => setTalk(!talk)}
                      >
                        <Mic />
                        {talk ? "Transmitindo • simulação" : "Comunicação por voz"}
                      </Button>
                    </>
                  )}
                  <Button
                    variant="outline"
                    className="mt-4 w-full text-xs"
                    onClick={() => {
                      if (paused) {
                        setPaused(false);
                        if (agent)
                          setAgents((prev) =>
                            prev.map((a) =>
                              a.id === agent.id
                                ? { ...a, status: role === "Motoboy" ? "Em rota" : "Online" }
                                : a,
                            ),
                          );
                      } else setPauseOpen(true);
                    }}
                  >
                    {paused ? <Play /> : <Clock />}
                    {paused ? "Retomar rastreamento" : "Pausar rastreamento"}
                  </Button>
                  {paused && (
                    <p className="mt-2 text-center text-[10px] text-muted-foreground">
                      Intervalo • {pauseReason} • Coleta pausada
                    </p>
                  )}
                  <div className="mt-4 flex gap-2">
                    <Button variant="destructive" className="flex-1" onClick={() => setSos(true)}>
                      <Phone />
                      SOS
                    </Button>
                    <Button
                      variant="outline"
                      className="flex-1 text-xs"
                      onClick={() => {
                        if (stock && stock.received && !stock.closed) setScreen("closing");
                        else endShift();
                      }}
                    >
                      Encerrar turno
                    </Button>
                  </div>
                </>
              ) : screen === "receive" && stock ? (
                <ReceiveMaterial
                  row={stock}
                  onConfirm={() => {
                    confirmReceipt(stock.id);
                    setScreen("active");
                    toast.success("Recebimento confirmado");
                  }}
                />
              ) : screen === "restock" && stock ? (
                <>
                  {back}
                  <RestockScreen row={stock} />
                </>
              ) : screen === "closing" && stock ? (
                <>
                  {back}
                  <ClosingScreen
                    row={stock}
                    onConfirm={(lost) => {
                      closeStockRow(stock.id, lost);
                      endShift();
                      toast.success("Fechamento do material confirmado");
                    }}
                  />
                </>
              ) : screen === "offer" && offeredRoute ? (
                <>
                  {back}
                  <RouteScreen route={offeredRoute} onBack={() => setScreen("home")} />
                </>
              ) : screen === "photo" ? (
                <>
                  {back}
                  <h2 className="mt-2 text-xl font-semibold">Comprovação</h2>
                  <div className="relative my-5 aspect-[3/4] overflow-hidden rounded-lg">
                    <img
                      src={fieldPhoto}
                      alt="Foto de campo simulada"
                      className="size-full object-cover"
                    />
                    <div className="absolute bottom-0 left-0 right-0 bg-overlay p-3 text-[10px] text-device-foreground">
                      26/11/2026 • 14:32
                      <br />
                      Localização demonstrativa • Paraná • {count} panfletos
                    </div>
                  </div>
                  <Button
                    className="w-full"
                    onClick={() => {
                      setProofs(proofs + 1);
                      setScreen("active");
                      toast.success(
                        online
                          ? "Comprovação enviada na demonstração"
                          : "Comprovação salva para sincronização simulada",
                      );
                    }}
                  >
                    <Send />
                    Confirmar comprovação
                  </Button>
                </>
              ) : screen === "route" ? (
                <>
                  {back}
                  <div className="my-3 flex items-center justify-between">
                    <h2 className="text-lg font-semibold">Corrida #{order?.id}</h2>
                    <Status value={order?.status ?? "Em coleta"} />
                  </div>
                  <OperationMap compact route orderId={selectedOrder} />
                  <div className="my-4 flex items-start gap-2 rounded-md bg-info-soft p-3 text-info">
                    <Navigation className="mt-0.5 size-4" />
                    <div>
                      <p className="text-xs font-semibold">
                        {getHub(order?.originHub)?.name} → {getHub(order?.destinationHub)?.name}
                      </p>
                      <p className="mt-1 text-[10px]">
                        Consulte os endereços dos hubs • Trajeto ilustrativo
                      </p>
                    </div>
                  </div>
                  <div className="space-y-3 text-xs">
                    <p>
                      <span className="mb-1 block text-[10px] text-muted-foreground">ORIGEM</span>
                      {order?.origin}
                    </p>
                    <p>
                      <span className="mb-1 block text-[10px] text-muted-foreground">DESTINO</span>
                      {order?.destination}
                    </p>
                  </div>
                  {order?.status !== "Entregue" && (
                    <Button
                      className="mt-5 h-12 w-full"
                      onClick={() => {
                        setOrders(
                          orders.map((o) =>
                            o.id === selectedOrder
                              ? { ...o, status: nextDeliveryStatus(o.status) }
                              : o,
                          ),
                        );
                        toast.success(
                          order?.status === "Em coleta"
                            ? "Coleta confirmada"
                            : "Entrega confirmada",
                        );
                      }}
                    >
                      <Check />
                      {order?.status === "Em coleta" ? "Coletei" : "Entreguei"}
                    </Button>
                  )}
                  <Button variant="outline" className="mt-3 w-full" onClick={() => setTalk(!talk)}>
                    <Mic />
                    {talk ? "Transmitindo • simulação" : "Push-to-Talk"}
                  </Button>
                </>
              ) : screen === "earnings" && agent ? (
                <AgentEarnings name={agent.name} />
              ) : screen === "profile" ? (
                <>
                  <h2 className="text-xl font-semibold">Meu perfil</h2>
                  <div className="my-6 text-center">
                    <img
                      src={agent?.photo}
                      alt={agent?.name}
                      className="mx-auto size-20 rounded-full object-cover"
                    />
                    <h3 className="mt-3 font-semibold">{agent?.name}</h3>
                    <p className="mt-1 text-xs text-muted-foreground">{role} • Autônomo</p>
                  </div>
                  <p className="border-y py-4 text-xs text-muted-foreground">
                    Araucária / Curitiba • Unidade Central
                    <br />
                    <span className="mt-2 block">(11) 99999-1234 • Dados fictícios</span>
                  </p>
                  <Button
                    variant="ghost"
                    className="mt-3 w-full justify-between"
                    onClick={() => setScreen("docs")}
                  >
                    <span className="flex items-center gap-2">
                      <Files />
                      Meus documentos
                    </span>
                    <ChevronRight />
                  </Button>
                  <Button
                    variant="ghost"
                    className="w-full justify-between"
                    onClick={() => setScreen("history")}
                  >
                    <span className="flex items-center gap-2">
                      <Clock />
                      Histórico de turnos
                    </span>
                    <ChevronRight />
                  </Button>
                  <Button
                    variant="outline"
                    className="mt-5 w-full"
                    onClick={() => {
                      setActive(false);
                      setPaused(false);
                      if (agent)
                        setAgents((prev) =>
                          prev.map((a) => (a.id === agent.id ? { ...a, status: "Offline" } : a)),
                        );
                      setScreen("login");
                    }}
                  >
                    <Power />
                    Sair da demonstração
                  </Button>
                </>
              ) : screen === "docs" ? (
                <>
                  {back}
                  <h2 className="my-4 text-xl font-semibold">Meus documentos</h2>
                  {[
                    "Documento de identidade",
                    "CPF",
                    role === "Motoboy" ? "CNH • 20/08/2027" : "Contrato de prestação",
                  ].map((d) => (
                    <div key={d} className="flex items-center gap-3 border-b py-5">
                      <Files className="size-5 text-primary" />
                      <span className="flex-1 text-xs">{d}</span>
                      <ShieldCheck className="size-4 text-success" />
                    </div>
                  ))}
                </>
              ) : screen === "history" ? (
                <>
                  {back}
                  <h2 className="my-4 text-xl font-semibold">Histórico de turnos</h2>
                  {["25 nov. 2026", "24 nov. 2026", "23 nov. 2026"].map((d, i) => (
                    <div key={d} className="border-b py-4">
                      <div className="flex items-center justify-between">
                        <strong className="text-xs">{d}</strong>
                        <Status value="Entregue" />
                      </div>
                      <p className="mt-2 text-xs text-muted-foreground">
                        09:00 – 18:00 •{" "}
                        {role === "Promotor"
                          ? `${1200 + i * 150} panfletos`
                          : `${18 + i * 2} entregas`}
                      </p>
                    </div>
                  ))}
                </>
              ) : screen === "summary" ? (
                <div className="mt-12 text-center">
                  <CheckCircle2 className="mx-auto size-16 text-success" />
                  <h2 className="mt-6 text-2xl font-semibold">Turno concluído!</h2>
                  <p className="mt-3 text-xs text-muted-foreground">
                    Bom trabalho, {agent?.name.split(" ")[0]}.
                  </p>
                  <div className="my-8 space-y-4 border-y py-6">
                    <p className="font-mono text-2xl">{timer}</p>
                    <p className="text-sm">
                      {role === "Promotor"
                        ? `${count} panfletos distribuídos`
                        : `${orders.filter((o) => o.status === "Entregue").length} entregas concluídas`}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {proofs} comprovações • Dados demonstrativos
                    </p>
                  </div>
                  <Button className="w-full" onClick={() => setScreen("home")}>
                    Voltar ao início
                  </Button>
                </div>
              ) : null}
            </div>
            {!["login", "face", "photo", "summary", "permission", "receive", "closing"].includes(
              screen,
            ) && (
              <nav className="phone-nav">
                {[
                  { label: "Início", icon: Home, to: active ? "active" : "home" },
                  { label: "Ganhos", icon: Wallet, to: "earnings" },
                  { label: "Histórico", icon: Clock, to: "history" },
                  { label: "Perfil", icon: UserRound, to: "profile" },
                ].map((n) => (
                  <Button
                    key={n.to}
                    variant="ghost"
                    className={`h-auto flex-col gap-1 px-3 text-[9px] ${screen === n.to ? "text-primary" : "text-muted-foreground"}`}
                    onClick={() => setScreen(n.to)}
                  >
                    <n.icon className="size-4" />
                    {n.label}
                  </Button>
                ))}
              </nav>
            )}
          </div>
        </div>
        <div className="pt-1 lg:pt-20">
          <div className="flex items-center gap-3">
            <img
              src={agent?.photo}
              alt={agent?.name}
              className="size-12 rounded-full object-cover"
            />
            <div>
              <h2 className="text-lg font-semibold">{agent?.name}</h2>
              <p className="mt-1 text-xs text-muted-foreground">
                {role} • Operação Araucária / Curitiba
              </p>
            </div>
          </div>
          <div className="mt-6 border-y py-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium">Conexão do agente</span>
              <Button
                variant="outline"
                onClick={() => {
                  setOnline(!online);
                  setPending(pendingAfterConnection(!online, 12));
                  if (!online) toast.success("Sincronização demonstrativa concluída");
                }}
              >
                {online ? <Wifi /> : <WifiOff />}
                {online ? "Online" : "Offline"}
              </Button>
            </div>
            <div className="mt-5 flex justify-between text-xs">
              <span className="text-muted-foreground">Status do turno</span>
              <Status value={active ? "Online" : "Offline"} />
            </div>
            <div className="mt-4 flex justify-between text-xs">
              <span className="text-muted-foreground">Hub de apoio</span>
              <span>{agentHub?.name ?? "Araucária"}</span>
            </div>
            <div className="mt-4 flex justify-between text-xs">
              <span className="text-muted-foreground">Comprovações</span>
              <span>{proofs} nesta sessão</span>
            </div>
          </div>
          <div className="grid gap-3 border-b py-5">
            <h3 className="text-xs font-semibold">Condições do dispositivo • Simulação</h3>
            <Button
              variant="outline"
              className="justify-start text-xs"
              onClick={() => setBattery(battery === 12 ? 78 : 12)}
            >
              <TriangleAlert />
              {battery === 12 ? "Restaurar bateria" : "Simular bateria baixa"}
            </Button>
            <Button
              variant="outline"
              className="justify-start text-xs"
              onClick={() => setGpsWeak(!gpsWeak)}
            >
              <MapPin />
              {gpsWeak ? "Restaurar sinal GPS" : "Simular sinal GPS fraco"}
            </Button>
            {role === "Promotor" && (
              <Button
                variant="outline"
                className="justify-start text-xs"
                onClick={() => setNearEdge(!nearEdge)}
              >
                <Navigation />
                {nearEdge ? "Voltar ao centro do perímetro" : "Aproximar da borda"}
              </Button>
            )}
            <p className="text-[10px] text-muted-foreground">
              {pending} pontos pendentes •{" "}
              {paused ? "Rastreamento pausado" : active ? "Rastreamento ativo" : "Fora do turno"}
            </p>
          </div>
          {role === "Promotor" && agent && <ReminderSimulator name={agent.name} />}
          <div className="py-6">
            <h3 className="mb-4 text-sm font-semibold">Atividade do turno</h3>
            <div className="space-y-5 border-l pl-5">
              <div>
                <p className="text-xs font-medium">
                  {screen === "login" ? "Aguardando acesso" : "Acesso confirmado"}
                </p>
                <p className="mt-1 text-[10px] text-muted-foreground">Biometria demonstrativa</p>
              </div>
              <div>
                <p
                  className={`text-xs font-medium ${active ? "text-primary" : "text-muted-foreground"}`}
                >
                  {active ? "Turno iniciado" : "Check-in pendente"}
                </p>
                <p className="mt-1 text-[10px] text-muted-foreground">
                  Entorno • Av. Dr. Vítor do Amaral
                </p>
              </div>
              <div>
                <p className="text-xs font-medium">
                  {role === "Promotor"
                    ? `${count} panfletos contabilizados`
                    : `${orders.filter((o) => o.status === "Entregue").length} entregas concluídas`}
                </p>
                <p className="mt-1 text-[10px] text-muted-foreground">Registro da sessão</p>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2 border-t pt-4 text-[10px] text-muted-foreground">
            <ShieldCheck className="size-4" />
            Sem câmera, biometria ou localização real.
          </div>
        </div>
      </div>
      <DemoModal title="Pausar rastreamento" open={pauseOpen} onClose={() => setPauseOpen(false)}>
        <label>
          Motivo do intervalo
          <select value={pauseReason} onChange={(e) => setPauseReason(e.target.value)}>
            {["Almoço", "Banheiro", "Abastecimento"].map((reason) => (
              <option key={reason}>{reason}</option>
            ))}
          </select>
        </label>
        <p className="text-xs text-muted-foreground">
          A localização deixa de ser coletada durante a pausa.
        </p>
        <Button
          onClick={() => {
            setPaused(true);
            setPauseOpen(false);
            if (agent)
              setAgents((prev) =>
                prev.map((a) => (a.id === agent.id ? { ...a, status: "Em pausa" } : a)),
              );
          }}
        >
          Confirmar pausa
        </Button>
      </DemoModal>
      <DemoModal title="Acionar SOS" open={sos} onClose={() => setSos(false)}>
        <div className="flex gap-3 text-destructive">
          <TriangleAlert />
          <p className="text-sm">Alerta de emergência demonstrativo.</p>
        </div>
        <p className="text-sm text-muted-foreground">
          Nenhum contato real será acionado. Esta ação apenas confirma o alerta na tela.
        </p>
        <Button
          variant="destructive"
          onClick={() => {
            setSos(false);
            toast.success("SOS registrado na demonstração • Supervisor notificado visualmente");
          }}
        >
          Confirmar SOS demonstrativo
        </Button>
      </DemoModal>
    </>
  );
}
