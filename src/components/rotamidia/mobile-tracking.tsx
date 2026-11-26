import { Battery, Signal, MapPin, ShieldCheck, Navigation } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useDemo } from "./demo-state";
import { canTrack, isLowBattery } from "./tracking-data";

export function LocationPermission({ onAccept }: { onAccept: () => void }) {
  const { setLocationConsent, trackingSettings } = useDemo();
  return (
    <div className="flex min-h-[470px] flex-col justify-center">
      <span className="mb-6 grid size-16 place-items-center rounded-md bg-accent text-primary">
        <Navigation className="size-8" />
      </span>
      <h2 className="text-xl font-semibold">Permissão de localização</h2>
      <p className="mt-4 text-sm font-medium">Usamos sua localização somente durante o turno</p>
      <p className="mt-4 text-xs leading-relaxed text-muted-foreground">
        Sua posição apoia a presença no ponto, as entregas e sua segurança. A coleta para nos
        intervalos e ao encerrar o turno.
      </p>
      <p className="mt-4 text-xs leading-relaxed text-muted-foreground">
        Retenção do histórico: {trackingSettings.retentionDays} dias. Apenas a equipe autorizada
        pode consultar os trajetos.
      </p>
      <p className="mt-4 flex items-center gap-2 text-[10px] text-muted-foreground">
        <ShieldCheck className="size-4 shrink-0" />
        Consentimento demonstrativo. Nenhum GPS real é solicitado.
      </p>
      <Button
        className="mt-8 h-12 w-full"
        onClick={() => {
          setLocationConsent(true);
          onAccept();
        }}
      >
        Aceitar
      </Button>
    </div>
  );
}
export function MobileTrackingStatus({
  active,
  paused,
  gpsWeak,
  battery,
}: {
  active: boolean;
  paused: boolean;
  gpsWeak: boolean;
  battery: number;
}) {
  const { locationConsent } = useDemo();
  const tracking = canTrack(locationConsent, active, paused);
  return (
    <>
      <div
        className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b pb-3 text-[10px]"
        aria-label="Status do rastreamento"
      >
        <span className={`flex items-center gap-1 ${gpsWeak ? "text-warning" : "text-success"}`}>
          <Signal className="size-3" />
          GPS {gpsWeak ? "Fraco" : "Bom"}
        </span>
        <span
          className={`flex items-center gap-1 ${isLowBattery(battery) ? "text-warning" : "text-muted-foreground"}`}
        >
          <Battery className="size-3" />
          {battery}%
        </span>
        <span
          className={`flex items-center gap-1 ${tracking ? "text-success" : "text-muted-foreground"}`}
        >
          <span className={tracking ? "live-dot" : "status-dot"} />
          {tracking ? "Rastreando" : "Pausado"}
        </span>
      </div>
      {isLowBattery(battery) && (
        <div className="mb-3 rounded-md bg-warning-soft p-3 text-[10px] text-warning">
          <strong className="flex items-center gap-1">
            <Battery className="size-3" />
            Bateria baixa • {battery}%
          </strong>
          <p className="mt-1">
            Carregue o celular no ponto de apoio para manter o turno conectado.
          </p>
        </div>
      )}
    </>
  );
}
export function PromoterPerimeter({ nearEdge }: { nearEdge: boolean }) {
  return (
    <>
      <svg
        className="tracking-phone-map"
        viewBox="0 0 290 155"
        role="img"
        aria-label={
          nearEdge ? "Agente próximo à borda do perímetro" : "Agente dentro do perímetro verde"
        }
      >
        <path
          d="M0 38H290M0 120H290M50 0V155M238 0V155"
          stroke="var(--map-road)"
          strokeWidth="12"
        />
        <rect
          x="65"
          y="48"
          width="160"
          height="62"
          rx="6"
          fill="var(--success)"
          fillOpacity=".12"
          stroke="var(--success)"
          strokeWidth="2"
          strokeDasharray="4 3"
        />
        <text x="145" y="140" textAnchor="middle" fontSize="9" fill="var(--map-label)">
          Entorno • Av. Dr. Vítor do Amaral
        </text>
        <circle cx={nearEdge ? 218 : 140} cy="79" r="15" fill="var(--success)" fillOpacity=".18" />
        <circle
          cx={nearEdge ? 218 : 140}
          cy="79"
          r="7"
          fill="var(--success)"
          stroke="var(--card)"
          strokeWidth="2"
        />
      </svg>
      {nearEdge && (
        <div className="mt-2 flex items-start gap-2 rounded-md bg-warning-soft p-2 text-[10px] text-warning">
          <MapPin className="size-3 shrink-0" />
          Você está saindo da área do ponto
        </div>
      )}
    </>
  );
}
