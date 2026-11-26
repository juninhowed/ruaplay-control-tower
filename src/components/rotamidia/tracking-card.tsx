import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Battery, Signal, Gauge, Route, Send, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useDemo } from "./demo-state";
import { Status, DemoModal } from "./shared";
import { telemetry, isLowBattery } from "./tracking-data";
import { toast } from "sonner";

export function TrackingCard() {
  const { agents, selectedAgent, setSelectedAgent, trackingTick } = useDemo();
  const [messageOpen, setMessageOpen] = useState(false);
  const [message, setMessage] = useState("");
  const agent = agents.find((a) => a.id === selectedAgent);
  if (!agent) return null;
  const data = telemetry(agent, trackingTick);
  return (
    <>
      <aside className="tracking-floating" aria-label={`Localização de ${agent.name}`}>
        <div className="flex items-center gap-2">
          <img src={agent.photo} alt={agent.name} className="avatar" />
          <div className="min-w-0 flex-1">
            <h3 className="text-xs font-semibold">{agent.name}</h3>
            <p className="mt-1 text-[10px] text-muted-foreground">{agent.role}</p>
          </div>
          <Button
            variant="ghost"
            size="icon"
            aria-label="Fechar localização"
            onClick={() => setSelectedAgent(null)}
          >
            <X />
          </Button>
        </div>
        <div className="mt-2">
          <Status value={agent.status} />
        </div>
        <div className="my-3 grid grid-cols-2 gap-3 text-[11px]">
          <span
            className={`flex items-center gap-1 ${isLowBattery(data.battery) ? "text-warning" : "text-muted-foreground"}`}
          >
            <Battery className="size-3.5" />
            Bateria {data.battery}%
          </span>
          <span
            className={`flex items-center gap-1 ${data.gps === "Fraco" ? "text-warning" : "text-success"}`}
          >
            <Signal className="size-3.5" />
            GPS {data.gps}
          </span>
          <span className="flex items-center gap-1">
            <Gauge className="size-3.5" />
            {data.speed} km/h
          </span>
          <span className="text-muted-foreground">Há {data.age} s</span>
        </div>
        <p className="mb-3 text-[10px] text-muted-foreground">
          Última atualização há {data.age} s • Posição simulada
        </p>
        <div className="flex gap-2">
          <Button asChild size="sm" className="flex-1 text-[10px]">
            <Link to="/rastreamento">
              <Route />
              Ver trajeto
            </Link>
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="flex-1 text-[10px]"
            onClick={() => setMessageOpen(true)}
          >
            <Send />
            Enviar mensagem
          </Button>
        </div>
      </aside>
      <DemoModal
        title={`Mensagem para ${agent.name}`}
        open={messageOpen}
        onClose={() => setMessageOpen(false)}
      >
        <form
          className="grid gap-4"
          onSubmit={(e) => {
            e.preventDefault();
            if (!message.trim()) return;
            toast.success(`Mensagem simulada para ${agent.name}: ${message}`);
            setMessage("");
            setMessageOpen(false);
          }}
        >
          <label>
            Mensagem
            <textarea
              required
              maxLength={500}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Confirme sua chegada ao hub de apoio."
            />
          </label>
          <Button type="submit">
            <Send />
            Enviar na demonstração
          </Button>
        </form>
      </DemoModal>
    </>
  );
}
