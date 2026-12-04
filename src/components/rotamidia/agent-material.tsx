import { useState } from "react";
import {
  Package,
  PackageCheck,
  TriangleAlert,
  Truck,
  BellRing,
  CalendarCheck,
  CheckCircle2,
  MapPin,
  Megaphone,
  ChevronRight,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useDemo } from "./demo-state";
import { Status } from "./shared";
import { OperationMap } from "./operation-map";
import {
  DEMO_TODAY,
  canAcceptRoute,
  canRefuseRoute,
  flyerPoints,
  formatBRL,
  isLowBalance,
  shortDate,
  stockBalance,
  type FlyerRoute,
  type StockRow,
} from "./field-ops-data";

const n = (v: number) => v.toLocaleString("pt-BR");
function Line({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className="flex justify-between border-b py-3 text-xs last:border-0">
      <span className="text-muted-foreground">{label}</span>
      <span className={strong ? "text-base font-semibold" : "font-medium"}>{value}</span>
    </div>
  );
}

export function ReceiveMaterial({ row, onConfirm }: { row: StockRow; onConfirm: () => void }) {
  const { materials } = useDemo();
  const material = materials.find((m) => m.id === row.materialId);
  return (
    <>
      <h2 className="text-xl font-semibold">Receber material</h2>
      <p className="mt-2 text-xs text-muted-foreground">Confira antes de começar a panfletagem.</p>
      <div className="my-6 rounded-lg bg-accent p-5 text-center">
        <Package className="mx-auto size-8 text-primary" />
        <p className="mt-3 text-4xl font-semibold">{n(row.initial)}</p>
        <p className="mt-1 text-xs text-muted-foreground">panfletos • quantidade inicial</p>
      </div>
      <Line label="Material" value={material?.name ?? "—"} />
      <Line label="Lote" value={material?.lot ?? "—"} />
      <Line label="Ponto" value={row.point} />
      <Button className="mt-6 h-12 w-full" onClick={onConfirm}>
        <PackageCheck />
        Confirmo o recebimento
      </Button>
      <p className="mt-3 text-center text-[10px] text-muted-foreground">
        A retirada fica registrada no estoque central.
      </p>
    </>
  );
}

export function MaterialPanel({
  row,
  history,
  onRegister,
  onRestock,
}: {
  row: StockRow;
  history: { time: string; quantity: number }[];
  onRegister: (quantity: number) => void;
  onRestock: () => void;
}) {
  const [custom, setCustom] = useState("");
  const balance = stockBalance(row);
  const low = isLowBalance(balance, row.initial);
  function register(quantity: number) {
    if (quantity <= 0) return;
    if (quantity > balance) {
      toast.error(`Você só tem ${n(balance)} panfletos em mãos.`);
      return;
    }
    onRegister(quantity);
    toast.success(`+${n(quantity)} panfletos registrados`);
  }
  return (
    <div className="my-4">
      <div className={`rounded-lg p-4 ${low ? "bg-warning-soft" : "bg-accent"}`}>
        <p className="text-[10px] text-muted-foreground">SALDO EM MÃOS</p>
        <p className="mt-1 text-lg font-semibold">
          Restam {n(balance)} de {n(row.initial)}
        </p>
        <div className="mt-3 h-2 overflow-hidden rounded-full bg-card">
          <div
            className={`h-full rounded-full ${low ? "bg-warning" : "bg-primary"}`}
            style={{ width: `${row.initial ? (balance / row.initial) * 100 : 0}%` }}
          />
        </div>
        <p className="mt-2 text-[10px] text-muted-foreground">
          {n(row.delivered)} panfletos distribuídos
        </p>
        {low && (
          <p className="mt-2 flex items-center gap-1.5 text-[11px] font-semibold text-warning">
            <TriangleAlert className="size-3.5" />
            Saldo baixo • Solicite reposição
          </p>
        )}
      </div>
      <p className="mb-2 mt-4 text-xs font-semibold">Registrar entrega</p>
      <div className="grid grid-cols-3 gap-2">
        {[50, 100, 200].map((q) => (
          <Button
            key={q}
            variant="outline"
            className="text-xs"
            aria-label={`Registrar entrega de ${q} panfletos`}
            onClick={() => register(q)}
          >
            +{q}
          </Button>
        ))}
      </div>
      <div className="mt-2 flex gap-2">
        <input
          aria-label="Quantidade distribuída"
          type="number"
          min="1"
          placeholder="Outra quantidade"
          className="text-xs"
          value={custom}
          onChange={(e) => setCustom(e.target.value)}
        />
        <Button
          className="shrink-0 text-xs"
          onClick={() => {
            register(Number(custom));
            setCustom("");
          }}
        >
          Registrar entrega
        </Button>
      </div>
      {history.length > 0 && (
        <div className="mt-3">
          <p className="text-[10px] text-muted-foreground">HISTÓRICO DO TURNO</p>
          {history.slice(0, 4).map((h, i) => (
            <div key={i} className="flex justify-between border-b py-2 text-[11px] last:border-0">
              <span>+{n(h.quantity)} panfletos</span>
              <span className="text-muted-foreground">{h.time}</span>
            </div>
          ))}
        </div>
      )}
      <Button variant="outline" className="mt-3 w-full text-xs" onClick={onRestock}>
        <Truck />
        Solicitar reposição
      </Button>
    </div>
  );
}

export function RestockScreen({ row }: { row: StockRow }) {
  const { materials, requests, createRequest, deliverRequest } = useDemo();
  const [materialId, setMaterialId] = useState(row.materialId);
  const [quantity, setQuantity] = useState("300");
  const [urgency, setUrgency] = useState<"Baixa" | "Média" | "Alta">("Média");
  const mine = requests.filter((r) => r.promoter === row.promoter);
  return (
    <>
      <h2 className="mt-2 text-xl font-semibold">Solicitar reposição</h2>
      <div className="mt-4 grid gap-3">
        <label>
          Material
          <select value={materialId} onChange={(e) => setMaterialId(e.target.value)}>
            {materials.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name}
              </option>
            ))}
          </select>
        </label>
        <div className="grid grid-cols-2 gap-2">
          <label>
            Quantidade
            <input
              type="number"
              min="1"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
            />
          </label>
          <label>
            Urgência
            <select value={urgency} onChange={(e) => setUrgency(e.target.value as typeof urgency)}>
              <option>Baixa</option>
              <option>Média</option>
              <option>Alta</option>
            </select>
          </label>
        </div>
        <Button
          disabled={Number(quantity) <= 0}
          onClick={() => {
            createRequest({
              promoter: row.promoter,
              point: row.point,
              hubId: row.hubId,
              materialId,
              quantity: Number(quantity),
              urgency,
            });
            toast.success("Pedido de reposição enviado à central");
          }}
        >
          Enviar pedido
        </Button>
      </div>
      <p className="mb-1 mt-6 text-[10px] text-muted-foreground">MEUS PEDIDOS</p>
      {mine.map((r) => (
        <div key={r.id} className="border-b py-3 last:border-0">
          <div className="flex items-center justify-between gap-2">
            <strong className="text-xs">
              #{r.id} • {n(r.quantity)} panfletos
            </strong>
            <Status value={r.status} />
          </div>
          <p className="mt-1 text-[10px] text-muted-foreground">
            Urgência {r.urgency.toLowerCase()} • {r.time}
            {r.courier ? ` • ${r.courier} a caminho` : ""}
            {r.reason ? ` • ${r.reason}` : ""}
          </p>
          {r.status === "Em transporte" && (
            <Button
              variant="outline"
              className="mt-2 h-8 w-full text-xs"
              onClick={() => {
                deliverRequest(r.id);
                toast.success("Reposição recebida • Saldo atualizado");
              }}
            >
              <PackageCheck />
              Recebi a reposição
            </Button>
          )}
        </div>
      ))}
      {!mine.length && <p className="py-3 text-xs text-muted-foreground">Nenhum pedido ainda.</p>}
    </>
  );
}

export function ClosingScreen({
  row,
  onConfirm,
}: {
  row: StockRow;
  onConfirm: (lost: number) => void;
}) {
  const [lost, setLost] = useState("0");
  const loss = Math.min(Math.max(0, Number(lost) || 0), stockBalance(row));
  const finalBalance = stockBalance(row) - loss;
  return (
    <>
      <h2 className="mt-2 text-xl font-semibold">Fechamento do material</h2>
      <p className="mt-2 text-xs text-muted-foreground">Confira os números antes de encerrar.</p>
      <div className="my-4">
        <Line label="Quantidade inicial" value={n(row.initial)} />
        <Line label="Entregue" value={n(row.delivered)} />
        <Line label="Perda já registrada" value={n(row.lost)} />
      </div>
      <label>
        Perda / danificado neste turno
        <input type="number" min="0" value={lost} onChange={(e) => setLost(e.target.value)} />
      </label>
      <div className="my-4 rounded-lg bg-accent p-4">
        <Line label="Saldo final a devolver" value={n(finalBalance)} strong />
      </div>
      <Button className="h-12 w-full" onClick={() => onConfirm(loss)}>
        <CheckCircle2 />
        Confirmar fechamento
      </Button>
    </>
  );
}

export function AgentHomeExtras({
  name,
  role,
  onOpenRoute,
}: {
  name: string;
  role: string;
  onOpenRoute: (id: number) => void;
}) {
  const { flyerRoutes, announcements } = useDemo();
  const mine = flyerRoutes.filter((r) => r.promoter === name);
  const offers = mine.filter((r) => r.status === "Aguardando aceite");
  const accepted = mine.filter((r) => r.status === "Aceita");
  const notices = announcements.filter(
    (a) => a.group === "Todos" || a.group === (role === "Motoboy" ? "Motoboys" : "Promotores"),
  );
  return (
    <div className="mt-4 space-y-2">
      {offers.map((r) => (
        <Button
          key={r.id}
          variant="outline"
          className="flex h-auto w-full items-start justify-start gap-2 whitespace-normal border-primary bg-accent p-3 text-left"
          onClick={() => onOpenRoute(r.id)}
        >
          <BellRing className="mt-0.5 size-4 shrink-0 text-primary" />
          <span className="flex-1 text-xs font-semibold">
            Nova rota disponível para amanhã, {shortDate(r.date)}
            <span className="mt-1 block text-[10px] font-normal text-muted-foreground">
              Responda até {r.deadline} • Toque para ver
            </span>
          </span>
          <ChevronRight className="size-4 shrink-0" />
        </Button>
      ))}
      {accepted.length > 0 && (
        <div>
          <p className="mb-1 mt-3 text-[10px] text-muted-foreground">MEUS PRÓXIMOS TURNOS</p>
          {accepted.map((r) => (
            <Button
              key={r.id}
              variant="ghost"
              className="flex h-auto w-full items-center justify-start gap-2 border-b px-0 py-2.5 text-left"
              onClick={() => onOpenRoute(r.id)}
            >
              <CalendarCheck className="size-4 shrink-0 text-success" />
              <span className="flex-1 text-xs">
                {shortDate(r.date)} • {r.start} – {r.end}
                <span className="block text-[10px] font-normal text-muted-foreground">
                  {r.campaign} • {r.pointIds.length} pontos
                </span>
              </span>
              <Status value="Aceita" />
            </Button>
          ))}
        </div>
      )}
      {notices.slice(0, 2).map((a) => (
        <div key={a.id} className="flex items-start gap-2 rounded-md bg-info-soft p-3 text-info">
          <Megaphone className="mt-0.5 size-4 shrink-0" />
          <div>
            <p className="text-xs font-semibold">{a.title}</p>
            <p className="mt-1 text-[10px]">{a.body}</p>
          </div>
        </div>
      ))}
    </div>
  );
}

export function RouteScreen({ route, onBack }: { route: FlyerRoute; onBack: () => void }) {
  const { acceptRoute, refuseRoute } = useDemo();
  const [agreed, setAgreed] = useState(false);
  const [refusing, setRefusing] = useState(false);
  const [reason, setReason] = useState("");
  const points = flyerPoints.filter((p) => route.pointIds.includes(p.id));
  if (route.status === "Aceita")
    return (
      <div className="text-center">
        <CheckCircle2 className="mx-auto mt-6 size-14 text-success" />
        <h2 className="mt-4 text-xl font-semibold">Rota aceita</h2>
        <p className="mt-2 text-xs font-medium text-success">
          Aceite registrado em {route.acceptedAt}
        </p>
        <div className="my-5 text-left">
          <Line label="Data" value={route.date} />
          <Line label="Horário" value={`${route.start} – ${route.end}`} />
          <Line label="Campanha" value={route.campaign} />
          <Line label="Valor da diária" value={formatBRL(route.daily)} />
        </div>
        <div className="rounded-md bg-info-soft p-3 text-left text-[11px] text-info">
          <p className="flex items-center gap-1.5 font-semibold">
            <BellRing className="size-3.5" />
            Lembretes programados
          </p>
          <p className="mt-1.5">Na véspera, às 18:00</p>
          <p className="mt-1">Na manhã do turno, 1 hora antes do início</p>
        </div>
        <Button className="mt-5 w-full" onClick={onBack}>
          Ver meus próximos turnos
        </Button>
      </div>
    );
  if (route.status !== "Aguardando aceite")
    return (
      <div className="mt-10 text-center">
        <h2 className="text-lg font-semibold">Rota {route.status.toLowerCase()}</h2>
        {route.reason && (
          <p className="mt-2 text-xs text-muted-foreground">Motivo: {route.reason}</p>
        )}
        <Button className="mt-6 w-full" variant="outline" onClick={onBack}>
          Voltar ao início
        </Button>
      </div>
    );
  return (
    <>
      <h2 className="mt-2 text-lg font-semibold">Rota de amanhã • {shortDate(route.date)}</h2>
      <p className="mt-1 text-[10px] font-medium text-warning">Responda até {route.deadline}</p>
      <div className="mt-3">
        <OperationMap compact hideAgents pins={points} fenceIds={[route.fenceId]} />
      </div>
      <ol className="mt-3 space-y-2">
        {points.map((p, i) => (
          <li key={p.id} className="flex items-start gap-2 text-[11px]">
            <MapPin className="mt-0.5 size-3.5 shrink-0 text-warning" />
            {i + 1}. {p.name}
          </li>
        ))}
      </ol>
      <div className="mt-3">
        <Line label="Data e horário" value={`${route.date} • ${route.start} – ${route.end}`} />
        <Line label="Campanha" value={route.campaign} />
        <Line label="Material previsto" value={`${n(route.quantity)} panfletos`} />
        <Line label="Valor da diária" value={formatBRL(route.daily)} />
      </div>
      {refusing ? (
        <div className="mt-3 grid gap-3">
          <label>
            Motivo da recusa
            <textarea
              rows={2}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Conte por que não pode fazer esta rota"
            />
          </label>
          <Button
            variant="destructive"
            disabled={!canRefuseRoute(route.status, reason)}
            onClick={() => {
              refuseRoute(route.id, reason);
              toast.success("Recusa enviada à central");
            }}
          >
            Confirmar recusa
          </Button>
          <Button variant="ghost" onClick={() => setRefusing(false)}>
            Cancelar
          </Button>
        </div>
      ) : (
        <>
          <label className="mt-3 flex items-start gap-2 font-normal">
            <input
              type="checkbox"
              className="mt-0.5 size-4 w-4 shrink-0 p-0"
              checked={agreed}
              onChange={(e) => setAgreed(e.target.checked)}
            />
            Li e estou de acordo com as condições desta rota
          </label>
          <Button
            className="mt-3 h-12 w-full"
            disabled={!canAcceptRoute(route.status, agreed)}
            onClick={() => {
              const now = new Date();
              acceptRoute(
                route.id,
                `${DEMO_TODAY} às ${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`,
              );
              toast.success("Rota aceita");
            }}
          >
            <CheckCircle2 />
            Aceitar rota
          </Button>
          <Button variant="outline" className="mt-2 w-full" onClick={() => setRefusing(true)}>
            Recusar
          </Button>
        </>
      )}
    </>
  );
}

export function ReminderSimulator({ name }: { name: string }) {
  const { flyerRoutes } = useDemo();
  const next = flyerRoutes.find((r) => r.promoter === name && r.status === "Aceita");
  if (!next) return null;
  return (
    <div className="grid gap-3 border-b py-5">
      <h3 className="text-xs font-semibold">Lembretes da rota aceita • Simulação</h3>
      <Button
        variant="outline"
        className="justify-start text-xs"
        onClick={() =>
          toast(`Lembrete: amanhã, ${shortDate(next.date)}, você tem rota às ${next.start}`, {
            description: `${next.campaign} • ${next.pointIds.length} pontos`,
          })
        }
      >
        <BellRing />
        Simular lembrete da véspera
      </Button>
      <Button
        variant="outline"
        className="justify-start text-xs"
        onClick={() =>
          toast(`Bom dia! Sua rota começa às ${next.start}`, {
            description: "Retire o material e confirme o recebimento no aplicativo.",
          })
        }
      >
        <BellRing />
        Simular lembrete da manhã
      </Button>
    </div>
  );
}
