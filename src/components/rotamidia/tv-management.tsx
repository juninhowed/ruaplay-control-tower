import { useState, useRef } from "react";
import { Link } from "@tanstack/react-router";
import {
  Monitor,
  Plus,
  Search,
  Wifi,
  WifiOff,
  MoreHorizontal,
  Upload,
  Play,
  Image,
  Clock,
  CalendarDays,
  Trash2,
  Video,
  CheckCircle2,
  Wrench,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useDemo } from "./demo-state";
import { PageHeading, KPI, Status, DemoModal, TabButtons } from "./shared";
import { fieldPhoto, type TV } from "./demo-data";
import videoAsset from "@/assets/video.asset.json";
import { toast } from "sonner";
import { hubs, polos, getHub, matchesPolo } from "./network-data";
import { PoloSelector } from "./polo-selector";
import { isValidPairingPin } from "./demo-rules";
import { TvMaintenanceModal, tvStatus } from "./tv-maintenance";
type MediaItem = { id: number; name: string; type: string; url: string };
type Playlist = {
  id: number;
  name: string;
  group: string;
  days: string;
  start: string;
  end: string;
  items: string;
};
export function TVManagement() {
  const { tvs, setTVs, polo, networkHubs: hubs, networkPolos: polos } = useDemo();
  const [tab, setTab] = useState("Telas");
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("Todas");
  const [modal, setModal] = useState("");
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");
  const [pairHub, setPairHub] = useState("araucaria");
  const regionalTVs = tvs.filter((t) => matchesPolo(t.hubId, polo, hubs));
  const [tvName, setTvName] = useState("");
  const [selected, setSelected] = useState<TV | null>(null);
  const [maintenanceId, setMaintenanceId] = useState<number | null>(null);
  const input = useRef<HTMLInputElement>(null);
  const [media, setMedia] = useState<MediaItem[]>([
    { id: 1, name: "Ofertas Araucária • Mercadão", type: "Vídeo • 10 s", url: videoAsset.url },
    { id: 2, name: "Ação Araucária • Comprovação", type: "Imagem • PNG", url: fieldPhoto },
    { id: 3, name: "Conecta Sul • Mercadão", type: "Vídeo • 10 s", url: videoAsset.url },
  ]);
  const [playlists, setPlaylists] = useState<Playlist[]>([
    {
      id: 1,
      name: "Ofertas Araucária",
      group: "Araucária",
      days: "Seg a Sex",
      start: "08:00",
      end: "20:00",
      items: "Ofertas Araucária • Mercadão",
    },
    {
      id: 2,
      name: "Conecta Sul",
      group: "Sul / Fazenda Rio Grande",
      days: "Sáb e Dom",
      start: "10:00",
      end: "20:00",
      items: "Conecta Sul • Mercadão",
    },
    {
      id: 3,
      name: "Vitrine Centro / Portão",
      group: "Centro / Portão",
      days: "Todos os dias",
      start: "10:00",
      end: "20:00",
      items: "Conecta Sul • Mercadão",
    },
    {
      id: 4,
      name: "Palladium • Mídia interna",
      group: "Shopping Palladium",
      days: "Todos os dias",
      start: "10:00",
      end: "23:00",
      items: "Conecta Sul • Mercadão",
    },
  ]);
  const [editing, setEditing] = useState<Playlist | null>(null);
  function pair() {
    if (!isValidPairingPin(pin)) {
      setError("Digite um PIN de 6 dígitos.");
      return;
    }
    setTVs([
      ...tvs,
      {
        id: Date.now(),
        name: tvName.trim() || `TV ${getHub(pairHub, hubs)?.name ?? "Mercadão"} • Nova`,
        hubId: pairHub,
        location: `${getHub(pairHub, hubs)?.address} • ${getHub(pairHub, hubs)?.city}`,
        group: polos.find((p) => p.id === getHub(pairHub, hubs)?.polo)?.name ?? "Araucária",
        online: true,
        signal: "Agora",
        content: "Ofertas Araucária • Mercadão",
        temp: 38,
        memory: 24,
      },
    ]);
    setModal("");
    setPin("");
    setTvName("");
    setError("");
    toast.success("TV pareada");
  }
  return (
    <>
      <PageHeading
        title="Gestão de TVs e Mídia"
        description="Campanhas do Mercadão segmentadas por Araucária, Sul e Centro / Portão."
      >
        <Button asChild variant="outline">
          <Link to="/player">
            <Play />
            Abrir player
          </Link>
        </Button>
        <Button onClick={() => setModal("Parear nova TV")}>
          <Plus />
          Parear nova TV
        </Button>
      </PageHeading>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <PoloSelector />
        <span className="text-[10px] text-muted-foreground">
          {hubs.length} lojas • Conteúdo regional por polo
        </span>
      </div>
      <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <KPI
          label="Telas cadastradas"
          value={String(regionalTVs.length)}
          change="+1"
          icon={<Monitor className="size-4" />}
        />
        <KPI
          label="Telas online"
          value={String(regionalTVs.filter((t) => t.online).length)}
          change="+2"
          icon={<Wifi className="size-4" />}
        />
        <KPI
          label="Exibições hoje"
          value="2.846"
          change="16,8%"
          icon={<Play className="size-4" />}
        />
        <KPI
          label="Telas offline"
          value={String(regionalTVs.filter((t) => !t.online).length)}
          change="1 tela"
          warning
          icon={<WifiOff className="size-4" />}
        />
      </div>
      <TabButtons
        items={["Telas", "Biblioteca de mídia", "Playlists e agendamento"]}
        value={tab}
        onChange={setTab}
      />
      {tab === "Telas" ? (
        <section className="panel">
          <div className="panel-head">
            <h2 className="panel-title">
              Todas as telas{" "}
              <span className="ml-1 text-muted-foreground">{regionalTVs.length}</span>
            </h2>
            <div className="flex gap-2">
              <input
                aria-label="Buscar TV"
                placeholder="Buscar tela..."
                className="max-w-44 text-xs"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
              <select
                aria-label="Filtrar status da TV"
                className="max-w-32 text-xs"
                value={status}
                onChange={(e) => setStatus(e.target.value)}
              >
                <option>Todas</option>
                <option>Online</option>
                <option>Offline</option>
                <option>Manutenção Solicitada</option>
              </select>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="data-table">
              <thead>
                <tr>
                  <th>TELA / LOCALIZAÇÃO</th>
                  <th>STATUS</th>
                  <th>ÚLTIMO SINAL</th>
                  <th>EM EXIBIÇÃO</th>
                  <th>TEMP.</th>
                  <th>MEMÓRIA</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {regionalTVs
                  .filter(
                    (t) =>
                      t.name.toLowerCase().includes(query.toLowerCase()) &&
                      (status === "Todas" || tvStatus(t) === status),
                  )
                  .map((t) => (
                    <tr key={t.id}>
                      <td>
                        <div className="flex items-center gap-3">
                          <div className="grid size-9 place-items-center rounded bg-media-soft text-media">
                            <Monitor className="size-4" />
                          </div>
                          <div className="font-medium">
                            {t.name}
                            <span className="mt-1 block text-[10px] font-normal text-muted-foreground">
                              {t.location}
                            </span>
                          </div>
                        </div>
                      </td>
                      <td>
                        <Status value={tvStatus(t)} />
                        {t.maintenance && (
                          <span className="mt-1 block text-[10px] text-muted-foreground">
                            {t.maintenance}
                          </span>
                        )}
                      </td>
                      <td className="text-muted-foreground">{t.signal}</td>
                      <td>{t.content}</td>
                      <td>{t.online ? `${t.temp} °C` : "—"}</td>
                      <td>{t.online ? `${t.memory}%` : "—"}</td>
                      <td>
                        <div className="flex items-center justify-end gap-1">
                          {!t.online && !t.maintenance && (
                            <Button
                              variant="outline"
                              size="sm"
                              className="text-xs"
                              aria-label={`Solicitar manutenção de ${t.name}`}
                              onClick={() => setMaintenanceId(t.id)}
                            >
                              <Wrench />
                              Solicitar Manutenção
                            </Button>
                          )}
                          <Button
                            variant="ghost"
                            size="icon"
                            title={`Detalhes ${t.name}`}
                            aria-label={`Detalhes ${t.name}`}
                            onClick={() => {
                              setSelected(t);
                              setModal("Detalhes da TV");
                            }}
                          >
                            <MoreHorizontal />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </section>
      ) : tab === "Biblioteca de mídia" ? (
        <>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-semibold">
              Biblioteca <span className="text-muted-foreground">({media.length})</span>
            </h2>
            <Button onClick={() => input.current?.click()}>
              <Upload />
              Adicionar mídia
            </Button>
            <input
              ref={input}
              type="file"
              accept="image/*,video/*"
              className="hidden"
              aria-label="Adicionar arquivo de mídia"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) {
                  setMedia([
                    ...media,
                    {
                      id: Date.now(),
                      name: file.name,
                      type: file.type.startsWith("video") ? "Vídeo local" : "Imagem local",
                      url: URL.createObjectURL(file),
                    },
                  ]);
                  toast.success("Prévia adicionada à biblioteca desta sessão");
                }
              }}
            />
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {media.map((m) => (
              <article className="panel" key={m.id}>
                <div className="aspect-video bg-muted">
                  {m.type.startsWith("Vídeo") ? (
                    <video
                      className="size-full object-cover"
                      src={m.url}
                      poster={fieldPhoto}
                      controls
                      preload="metadata"
                    />
                  ) : (
                    <img className="size-full object-cover" src={m.url} alt={m.name} />
                  )}
                </div>
                <div className="flex items-center justify-between p-4">
                  <div>
                    <h3 className="text-sm font-semibold">{m.name}</h3>
                    <p className="mt-1 text-xs text-muted-foreground">{m.type}</p>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    title="Excluir mídia"
                    aria-label={`Excluir ${m.name}`}
                    onClick={() => setMedia(media.filter((x) => x.id !== m.id))}
                  >
                    <Trash2 />
                  </Button>
                </div>
              </article>
            ))}
          </div>
        </>
      ) : (
        <>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-semibold">Programação semanal</h2>
            <Button
              onClick={() => {
                setEditing({
                  id: Date.now(),
                  name: "",
                  group: "Araucária",
                  days: "Seg a Sex",
                  start: "08:00",
                  end: "20:00",
                  items: media[0]?.name ?? "",
                });
                setModal("Editar playlist");
              }}
            >
              <Plus />
              Nova playlist
            </Button>
          </div>
          <p className="mb-4 text-[11px] text-muted-foreground">
            Lojas de rua: fechamento 20h • Palladium: 23h. Horários de abertura não informados.
          </p>
          <div className="panel mb-5 overflow-x-auto">
            <div className="grid min-w-[650px] grid-cols-7 divide-x">
              {["Seg", "Ter", "Qua", "Qui", "Sex", "Sáb", "Dom"].map((d, i) => (
                <div key={d}>
                  <div className="border-b bg-background p-3 text-center text-xs font-semibold">
                    {d}
                  </div>
                  <div className="min-h-56 p-2">
                    {playlists
                      .filter(
                        (p) =>
                          (polo === "todos" ||
                            p.group === polos.find((x) => x.id === polo)?.name ||
                            (polo === "centro" && p.group === "Shopping Palladium")) &&
                          (p.days === "Todos os dias" ||
                            (i < 5 ? p.days === "Seg a Sex" : p.days === "Sáb e Dom")),
                      )
                      .map((p) => (
                        <Button
                          key={p.id}
                          variant="ghost"
                          className="mb-2 h-auto w-full whitespace-normal bg-accent p-2 text-left text-primary"
                          onClick={() => {
                            setEditing({ ...p });
                            setModal("Editar playlist");
                          }}
                        >
                          <div className="text-[10px]">
                            <p className="font-semibold">{p.name}</p>
                            <p className="mt-2 font-normal">
                              {p.start} – {p.end}
                            </p>
                            <p className="mt-1 font-normal opacity-70">{p.group}</p>
                          </div>
                        </Button>
                      ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            {playlists
              .filter(
                (p) =>
                  polo === "todos" ||
                  p.group === polos.find((x) => x.id === polo)?.name ||
                  (polo === "centro" && p.group === "Shopping Palladium"),
              )
              .map((p) => (
                <div key={p.id} className="panel flex items-center justify-between p-4">
                  <div>
                    <p className="font-semibold">{p.name}</p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {p.group} • {p.days} • {p.start}–{p.end}
                    </p>
                  </div>
                  <Button
                    variant="outline"
                    onClick={() => {
                      setEditing({ ...p });
                      setModal("Editar playlist");
                    }}
                  >
                    Editar
                  </Button>
                </div>
              ))}
          </div>
        </>
      )}
      <DemoModal title={modal} open={!!modal} onClose={() => setModal("")}>
        {modal === "Parear nova TV" ? (
          <>
            <div className="flex items-center gap-3 rounded-md bg-accent p-4 text-primary">
              <Monitor />
              <p className="text-xs">Informe o PIN exibido na tela da TV.</p>
            </div>
            <label>
              Unidade da TV
              <select value={pairHub} onChange={(e) => setPairHub(e.target.value)}>
                {hubs.map((h) => (
                  <option key={h.id} value={h.id}>
                    {h.name}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Nome da tela
              <input
                placeholder="Ex.: TV Capela Velha • Balcão"
                value={tvName}
                onChange={(e) => setTvName(e.target.value)}
              />
            </label>
            <label>
              PIN exibido no player
              <input
                inputMode="numeric"
                maxLength={6}
                placeholder="482 691"
                value={pin}
                onChange={(e) => {
                  setPin(e.target.value.replace(/\D/g, ""));
                  setError("");
                }}
              />
            </label>
            {error && (
              <p role="alert" className="text-xs text-destructive">
                {error}
              </p>
            )}
            <Button onClick={pair}>
              <CheckCircle2 />
              Confirmar pareamento
            </Button>
          </>
        ) : modal === "Detalhes da TV" && selected ? (
          <>
            <h3 className="text-lg font-semibold">{selected.name}</h3>
            <Status value={tvStatus(tvs.find((t) => t.id === selected.id) ?? selected)} />
            <div className="grid grid-cols-2 gap-4 text-xs">
              <p>
                Localização
                <br />
                <strong>{selected.location}</strong>
              </p>
              <p>
                Grupo
                <br />
                <strong>{selected.group}</strong>
              </p>
              <p>
                Fechamento da loja
                <br />
                <strong>{getHub(selected.hubId, hubs)?.closing ?? "Não informado"}</strong>
              </p>
              <p>
                Temperatura
                <br />
                <strong>{selected.temp} °C</strong>
              </p>
              <p>
                Memória
                <br />
                <strong>{selected.memory}%</strong>
              </p>
            </div>
            <video
              src={videoAsset.url}
              poster={fieldPhoto}
              controls
              className="aspect-video w-full rounded-md"
            />
            <Button variant="outline" onClick={() => toast.success("Reinicialização solicitada")}>
              Reiniciar player
            </Button>
            <Button
              disabled={!!tvs.find((t) => t.id === selected.id)?.maintenance}
              onClick={() => {
                setModal("");
                setMaintenanceId(selected.id);
              }}
            >
              <Wrench />
              {tvs.find((t) => t.id === selected.id)?.maintenance
                ? "Manutenção já solicitada"
                : "Solicitar Manutenção / Equipamento Parado"}
            </Button>
          </>
        ) : editing ? (
          <>
            <label>
              Nome da playlist
              <input
                value={editing.name}
                onChange={(e) => setEditing({ ...editing, name: e.target.value })}
              />
            </label>
            <label>
              Grupo de telas
              <select
                value={editing.group}
                onChange={(e) => setEditing({ ...editing, group: e.target.value })}
              >
                {[...polos.map((p) => p.name), "Shopping Palladium"].map((g) => (
                  <option key={g}>{g}</option>
                ))}
              </select>
            </label>
            <label>
              Mídia
              <select
                value={editing.items}
                onChange={(e) => setEditing({ ...editing, items: e.target.value })}
              >
                {media.map((m) => (
                  <option key={m.id}>{m.name}</option>
                ))}
              </select>
            </label>
            <label>
              Dias
              <select
                value={editing.days}
                onChange={(e) => setEditing({ ...editing, days: e.target.value })}
              >
                {["Seg a Sex", "Sáb e Dom", "Todos os dias"].map((g) => (
                  <option key={g}>{g}</option>
                ))}
              </select>
            </label>
            <div className="grid grid-cols-2 gap-3">
              <label>
                Início
                <input
                  type="time"
                  value={editing.start}
                  onChange={(e) => setEditing({ ...editing, start: e.target.value })}
                />
              </label>
              <label>
                Fim
                <input
                  type="time"
                  value={editing.end}
                  onChange={(e) => setEditing({ ...editing, end: e.target.value })}
                />
              </label>
            </div>
            <Button
              disabled={!editing.name.trim() || editing.end <= editing.start}
              onClick={() => {
                setPlaylists([...playlists.filter((p) => p.id !== editing.id), editing]);
                setModal("");
                toast.success("Playlist salva");
              }}
            >
              Salvar programação
            </Button>
            {playlists.some((p) => p.id === editing.id) && (
              <Button
                variant="ghost"
                onClick={() => {
                  setPlaylists(playlists.filter((p) => p.id !== editing.id));
                  setModal("");
                }}
              >
                Excluir playlist
              </Button>
            )}
          </>
        ) : null}
      </DemoModal>
      <TvMaintenanceModal tvId={maintenanceId} onClose={() => setMaintenanceId(null)} />
    </>
  );
}
