import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Store, MapPin, Monitor, Bike, Clock, ArrowUpRight, Plus } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { PageHeading, DemoModal } from "./shared";
import { PoloSelector } from "./polo-selector";
import { getHub } from "./network-data";
import { useDemo } from "./demo-state";

export function HubsPage() {
  const {
    polo,
    setPolo,
    selectedHub,
    setSelectedHub,
    tvs,
    networkHubs: hubs,
    networkPolos: polos,
    addNetworkPolo,
    addNetworkHub,
  } = useDemo();
  const [modal, setModal] = useState<"polo" | "unidade" | null>(null);
  const hub = getHub(selectedHub ?? undefined, hubs);
  const visibleHubs = hubs.filter((h) => polo === "todos" || h.polo === polo);

  return (
    <>
      <PageHeading
        eyebrow="MERCADÃO DOS CELULARES"
        title="Unidades e Polos"
        description="Uma rede conectada de apoio, entregas e mídia em Curitiba e região."
      >
        <PoloSelector />
        <Button variant="outline" onClick={() => setModal("polo")}>
          <Plus />
          Novo polo
        </Button>
        <Button onClick={() => setModal("unidade")}>
          <Plus />
          Nova unidade
        </Button>
      </PageHeading>

      <div className="mb-6 grid gap-4 lg:grid-cols-3">
        {polos.map((p) => (
          <Button
            variant="outline"
            key={p.id}
            className={`h-auto justify-start whitespace-normal p-5 text-left ${polo === p.id ? "bg-accent ring-1 ring-primary" : ""}`}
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
        {visibleHubs.map((h) => (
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
        {!visibleHubs.length && (
          <div className="panel col-span-full flex flex-col items-center gap-3 p-8 text-center">
            <Store className="size-7 text-muted-foreground" />
            <div>
              <h2 className="text-sm font-semibold">Nenhuma unidade neste polo</h2>
              <p className="mt-1 text-xs text-muted-foreground">
                Cadastre a primeira unidade para começar a usar este polo na operação.
              </p>
            </div>
            <Button onClick={() => setModal("unidade")}>
              <Plus />
              Nova unidade
            </Button>
          </div>
        )}
      </div>
      <p className="mt-5 text-[10px] text-muted-foreground">
        Novas unidades e polos entram nos filtros, no mapa, no despacho e nas TVs.
      </p>

      <DemoModal title="Cadastrar novo polo" open={modal === "polo"} onClose={() => setModal(null)}>
        <form
          className="grid gap-4"
          onSubmit={(event) => {
            event.preventDefault();
            const data = new FormData(event.currentTarget);
            const created = addNetworkPolo({
              name: String(data.get("name") ?? ""),
              description: String(data.get("description") ?? ""),
            });
            setModal(null);
            toast.success(`Polo ${created.name} cadastrado`);
          }}
        >
          <label>
            Nome do polo
            <input required name="name" placeholder="Ex.: Norte / Boa Vista" autoFocus />
          </label>
          <label>
            Descrição da cobertura
            <textarea
              name="description"
              rows={3}
              placeholder="Ex.: Bairros da região norte e corredor de atendimento"
            />
          </label>
          <Button type="submit">
            <Plus />
            Cadastrar polo
          </Button>
        </form>
      </DemoModal>

      <DemoModal
        title="Cadastrar nova unidade"
        open={modal === "unidade"}
        onClose={() => setModal(null)}
      >
        <form
          className="grid gap-4"
          onSubmit={(event) => {
            event.preventDefault();
            const data = new FormData(event.currentTarget);
            const created = addNetworkHub({
              name: String(data.get("name") ?? ""),
              address: String(data.get("address") ?? ""),
              city: String(data.get("city") ?? ""),
              neighborhood: String(data.get("neighborhood") ?? ""),
              polo: String(data.get("polo") ?? ""),
              closing: String(data.get("closing") ?? "20:00"),
            });
            setModal(null);
            toast.success(`Unidade ${created.name} cadastrada com uma TV offline para pareamento`);
          }}
        >
          <label>
            Nome da unidade
            <input required name="name" placeholder="Ex.: Mercadão Boa Vista" autoFocus />
          </label>
          <label>
            Polo operacional
            <select required name="polo" defaultValue={polo === "todos" ? polos[0]?.id : polo}>
              {polos.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.label}
                </option>
              ))}
            </select>
          </label>
          <label>
            Endereço
            <input required name="address" placeholder="Rua, número e complemento" />
          </label>
          <div className="grid gap-3 sm:grid-cols-2">
            <label>
              Cidade
              <input required name="city" placeholder="Curitiba" />
            </label>
            <label>
              Bairro
              <input required name="neighborhood" placeholder="Boa Vista" />
            </label>
          </div>
          <label>
            Horário de fechamento
            <input required name="closing" type="time" defaultValue="20:00" />
          </label>
          <p className="rounded-md bg-accent p-3 text-[11px] text-muted-foreground">
            A unidade entra no mapa, no despacho e nas TVs. A posição no mapa é localizada pelo
            endereço.
          </p>
          <Button type="submit">
            <Plus />
            Cadastrar unidade
          </Button>
        </form>
      </DemoModal>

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
              {polos.find((p) => p.id === hub.polo)?.label} • Fechamento: {hub.closing}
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
                  to="/rotas-panfletagem"
                  search={{ aba: "cercas" }}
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
