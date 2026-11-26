import { useState, useRef } from "react";
import { Link } from "@tanstack/react-router";
import { QRCodeSVG } from "qrcode.react";
import { Monitor, Expand, Play, ArrowLeft, Wifi, Route, Link2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeading, TabButtons } from "./shared";
import { fieldPhoto } from "./demo-data";
import video from "@/assets/video.asset.json";
export function TVPlayer() {
  const [tab, setTab] = useState("Pareamento");
  const screen = useRef<HTMLDivElement>(null);
  return (
    <>
      <PageHeading
        title="Player de TV"
        description="Conteúdo em tela cheia, conectado à sua operação."
      >
        <Button asChild variant="outline">
          <Link to="/tvs">
            <ArrowLeft />
            Voltar para TVs
          </Link>
        </Button>
        <Button
          variant="outline"
          onClick={() => {
            const el = screen.current;
            if (el) {
              void el.requestFullscreen();
            }
          }}
        >
          <Expand />
          Tela cheia
        </Button>
      </PageHeading>
      <TabButtons items={["Pareamento", "Em exibição"]} value={tab} onChange={setTab} />
      <div ref={screen} className="device-screen">
        {tab === "Pareamento" ? (
          <div className="flex w-full flex-col items-center justify-center gap-6 p-5 text-center sm:flex-row sm:gap-14">
            <div>
              <div className="mb-5 flex items-center justify-center gap-2 text-2xl font-bold">
                <Route className="size-7 text-success" />
                RotaMídia
              </div>
              <h2 className="mb-2 text-xl font-semibold">Conecte esta tela</h2>
              <p className="text-xs opacity-60">Pareamento demonstrativo</p>
              <p className="mt-6 text-[10px] opacity-60">CÓDIGO DE PAREAMENTO</p>
              <p className="my-3 text-5xl font-semibold">482 691</p>
              <Button onClick={() => setTab("Em exibição")}>
                <Link2 />
                Simular pareamento
              </Button>
            </div>
            <div className="rounded-lg bg-card p-5">
              <QRCodeSVG
                value="rotamidia-demo:pair:482691"
                size={140}
                fgColor="var(--foreground)"
                bgColor="var(--card)"
              />
              <p className="mt-3 text-[10px] text-muted-foreground">QR Code demonstrativo</p>
            </div>
          </div>
        ) : (
          <>
            <video src={video.url} poster={fieldPhoto} autoPlay muted loop playsInline controls />
            <div className="absolute bottom-0 left-0 right-0 flex items-center justify-between bg-overlay px-4 py-2 text-[10px]">
              <span>TV Paulista 01 • Campanha Verão</span>
              <span className="flex items-center gap-2">
                <Wifi className="size-3" />
                Online • Demo
              </span>
            </div>
          </>
        )}
      </div>
      <div className="mt-4 flex flex-wrap justify-between gap-2 text-[10px] text-muted-foreground">
        <span>Formato 16:9 • Player RotaMídia</span>
        <span>PIN fictício • Sem conexão com dispositivos reais</span>
      </div>
    </>
  );
}
