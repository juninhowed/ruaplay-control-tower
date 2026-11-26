import { Link } from "@tanstack/react-router";
import { Store, MapPin, Monitor, Bike, Clock, ArrowUpRight, Package, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeading, DemoModal, Status } from "./shared";
import { PoloSelector } from "./polo-selector";
import { hubs, polos, getHub } from "./network-data";
import { useDemo } from "./demo-state";
export function HubsPage() {
  const { polo, setPolo, selectedHub, setSelectedHub, tvs } = useDemo();
  const hub = getHub(selectedHub ?? undefined);
  return (
    <>
      <PageHeading
        eyebrow="MERCADÃO DOS CELULARES"
        title="Unidades e Polos"
        description="Uma rede conectada de apoio, entregas e mídia em Curitiba e região."
      >
        <PoloSelector />
      </PageHeading>
      <div className="mb-6 grid gap-4 lg:grid-cols-3">
        {polos.map((p) => (
          <Button
            variant="outline"
            key={p.id}
            className={`h-auto justify-start whitespace-normal p-5 text-left ${polo === p.id ? "ring-1 ring-primary bg-accent" : ""}`}
            onClick={() => setPolo(polo === p.id ? "todos" : p.id)}
          >
            <span className="grid size-10 shrink-0 place-items-center rounded-md bg-accent text-primary">
              <Store />
            </span>
            <span>
              <span className="block text-xs font-semibold">{p.label}</span>
              <span className="mt-1 block text-[10px] font-normal text-muted-foreground">
                {hubs.filter((h) => h.polo === p.id).length} unidades • {p.description}
              </span>
            </span>
          </Button>
        ))}
      </div>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {hubs
          .filter((h) => polo === "todos" || h.polo === polo)
          .map((h) => (
            <article key={h.id} className="panel p-5">
              <div className="mb-4 flex items-start justify-between gap-3">
                <div>
                  <p className="mb-1 text-[9px] font-medium uppercase text-primary">
                    {polos.find((p) => p.id === h.polo)?.label}
                  </p>
                  <h2 className="text-base font-semibold">{h.name}</h2>
                </div>
                <Store className="size-5 shrink-0 text-muted-foreground" />
              </div>
              <p className="min-h-14 text-xs leading-relaxed text-muted-foreground">
                {h.address}
                <br />
                {h.neighborhood} • {h.city} - PR
              </p>
              <div className="my-4 flex flex-wrap items-center gap-3 border-y py-3 text-[10px]">
                <span className="flex items-center gap-1">
                  <Clock className="size-3 text-primary" />
                  Fechamento {h.closing.replace(":", "h")}
                </span>
                <span className="flex items-center gap-1">
                  <Monitor className="size-3 text-media" />
                  {tvs.find((t) => t.hubId === h.id)?.online ? "TV online" : "TV offline"}
                </span>
              </div>
              <p className="min-h-9 text-[11px] leading-relaxed text-muted-foreground">
                {h.operation}
              </p>
              <Button
                variant="outline"
                className="mt-4 w-full text-xs"
                onClick={() => setSelectedHub(h.id)}
              >
                Detalhes da unidade
                <ArrowUpRight />
              </Button>
            </article>
          ))}
      </div>
      <p className="mt-5 text-[10px] text-muted-foreground">
        Endereços e fechamento conforme dados fornecidos. Horários de abertura não informados;
        operação e métricas simuladas.
      </p>
      <DemoModal
        title={hub ? `Mercadão dos Celulares • ${hub.name}` : "Unidade"}
        open={!!hub}
        onClose={() => setSelectedHub(null)}
      >
        {hub && (
          <>
            <p className="text-xs leading-relaxed">
              {hub.address} – {hub.neighborhood}, {hub.city} - PR
            </p>
            <p className="text-xs text-muted-foreground">
              {polos.find((p) => p.id === hub.polo)?.label} • Fechamento informado: {hub.closing}
            </p>
            <div className="border-y py-4">
              <h3 className="mb-2 text-sm font-semibold">Motorádio e apoio de campo</h3>
              <p className="text-xs leading-relaxed text-muted-foreground">{hub.operation}</p>
              <h3 className="mb-2 mt-4 text-sm font-semibold">TV e mídia</h3>
              <p className="text-xs leading-relaxed text-muted-foreground">{hub.media}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button asChild>
                <Link
                  to="/despacho"
                  onClick={() => {
                    setPolo(hub.polo);
                    setSelectedHub(null);
                  }}
                >
                  <Bike />
                  Planejar despacho
                </Link>
              </Button>
              <Button asChild variant="outline">
                <Link
                  to="/tvs"
                  onClick={() => {
                    setPolo(hub.polo);
                    setSelectedHub(null);
                  }}
                >
                  <Monitor />
                  Ver telas do polo
                </Link>
              </Button>
              <Button asChild variant="outline">
                <Link
                  to="/pontos"
                  onClick={() => {
                    setPolo(hub.polo);
                    setSelectedHub(null);
                  }}
                >
                  <MapPin />
                  Ver cercas do entorno
                </Link>
              </Button>
            </div>
          </>
        )}
      </DemoModal>
    </>
  );
}
