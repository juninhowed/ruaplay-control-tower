import { toast } from "sonner";
import { Wrench } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useDemo } from "./demo-state";
import { DemoModal } from "./shared";
import type { TV } from "./demo-data";

/** Situação exibida para a TV em todas as telas. */
export function tvStatus(tv: Pick<TV, "online" | "maintenance">) {
  return tv.maintenance ? "Manutenção Solicitada" : tv.online ? "Online" : "Offline";
}
const reasons = ["Sem sinal / fora do ar", "Tela apagada", "Player travado", "Dano físico"];
export function TvMaintenanceModal({
  tvId,
  onClose,
}: {
  tvId: number | null;
  onClose: () => void;
}) {
  const { tvs, requestTvMaintenance } = useDemo();
  const tv = tvs.find((t) => t.id === tvId);
  return (
    <DemoModal
      title="Solicitar Manutenção / Equipamento Parado"
      description={tv ? `${tv.name} • ${tv.location}` : ""}
      open={!!tv}
      onClose={onClose}
    >
      {tv && (
        <form
          className="grid gap-4"
          onSubmit={(e) => {
            e.preventDefault();
            const f = new FormData(e.currentTarget);
            const id = requestTvMaintenance(tv.id, String(f.get("reason")), String(f.get("note")));
            onClose();
            toast.success(`Manutenção solicitada para ${tv.name}`, {
              description: `Ocorrência #${id} aberta e alerta enviado à Torre de Controle.`,
            });
          }}
        >
          <label>
            Problema
            <select name="reason">
              {reasons.map((r) => (
                <option key={r}>{r}</option>
              ))}
            </select>
          </label>
          <label>
            Observação para o técnico
            <textarea name="note" rows={3} placeholder="Ex.: tela não liga desde a abertura" />
          </label>
          <p className="text-[11px] text-muted-foreground">
            Último sinal: {tv.signal}. Ao enviar, a tela fica como Manutenção Solicitada.
          </p>
          <Button type="submit">
            <Wrench />
            Enviar solicitação
          </Button>
        </form>
      )}
    </DemoModal>
  );
}
