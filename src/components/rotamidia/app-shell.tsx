import { useState, useEffect, type ReactNode } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import {
  Store,
  LayoutDashboard,
  Users,
  Route,
  MapPinned,
  Camera,
  Monitor,
  ChartNoAxesCombined,
  ShieldCheck,
  BriefcaseBusiness,
  Smartphone,
  PlaySquare,
  PanelLeftClose,
  PanelLeft,
  ChevronDown,
  Search,
  Bell,
  Sun,
  Moon,
  HelpCircle,
  ArrowUpRight,
  Radio,
  Settings,
  LogOut,
  Package,
  Waypoints,
  Handshake,
  Wallet,
  CalendarClock,
  FileWarning,
  Bike,
  Trophy,
  Megaphone,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { DemoModal } from "./shared";
import { useDemo } from "./demo-state";
const navigation = [
  { label: "Visão Geral", to: "/", icon: LayoutDashboard },
  { label: "Rastreamento e Histórico", to: "/rastreamento", icon: Radio },
  { label: "Unidades e Polos", to: "/unidades", icon: Store },
  { label: "Equipe e Frota", to: "/equipe", icon: Users },
  { label: "Roteirização e Despacho", to: "/despacho", icon: Route },
  { label: "Pontos e Cercas Virtuais", to: "/pontos", icon: MapPinned },
  { label: "Estoque de Material", to: "/estoque", icon: Package },
  { label: "Rotas de Panfletagem", to: "/rotas-panfletagem", icon: Waypoints },
  { label: "Comprovações", to: "/comprovacoes", icon: Camera },
  { label: "Gestão de TVs e Mídia", to: "/tvs", icon: Monitor },
  { label: "Relatórios e BI", to: "/relatorios", icon: ChartNoAxesCombined },
  { label: "Segurança e Auditoria", to: "/seguranca", icon: ShieldCheck },
  { label: "Config. de Rastreamento", to: "/configuracoes-rastreamento", icon: Settings },
  { label: "Portal do Anunciante", to: "/anunciante", icon: BriefcaseBusiness },
] as const;
const management = [
  { label: "Campanhas e Clientes", to: "/campanhas", icon: Handshake },
  { label: "Financeiro", to: "/financeiro", icon: Wallet },
  { label: "Jornada e Presença", to: "/jornada", icon: CalendarClock },
  { label: "Ocorrências", to: "/ocorrencias", icon: FileWarning },
  { label: "Frota de motos", to: "/frota", icon: Bike },
  { label: "Desempenho e Ranking", to: "/ranking", icon: Trophy },
  { label: "Comunicados", to: "/comunicados", icon: Megaphone },
] as const;
const experiences = [
  { label: "Como funciona a localização", to: "/como-funciona-localizacao", icon: HelpCircle },
  { label: "App do Agente", to: "/agente", icon: Smartphone },
  { label: "Player de TV", to: "/player", icon: PlaySquare },
] as const;
export function AppShell({ children }: { children: ReactNode }) {
  const [collapsed, setCollapsed] = useState(false);
  const [dark, setDark] = useState(false);
  const [modal, setModal] = useState("");
  const [query, setQuery] = useState("");
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const { alerts } = useDemo();
  useEffect(() => {
    if (window.innerWidth < 768) setCollapsed(true);
  }, []);
  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
  }, [dark]);
  const current =
    [...navigation, ...management, ...experiences].find((n) => n.to === pathname)?.label ??
    "Ruaplay";
  return (
    <div>
      <aside className={`app-sidebar ${collapsed ? "collapsed" : ""}`}>
        <div className="flex h-[76px] shrink-0 items-center gap-2.5 px-5">
          <Link to="/" aria-label="Ruaplay início" className="brand-mark">
            <Route className="size-5" />
          </Link>
          {!collapsed && (
            <>
              <span className="text-[21px] font-bold">
                Rua<span className="text-primary">play</span>
              </span>
              <span className="ml-auto rounded border px-1 text-[8px] text-muted-foreground">
                BETA
              </span>
            </>
          )}
        </div>
        {!collapsed && (
          <Button
            variant="outline"
            className="mx-4 mb-2 h-12 justify-start gap-2 text-xs"
            onClick={() => setModal("Rede Mercadão")}
          >
            <span className="grid size-7 place-items-center rounded bg-accent text-primary">
              <BriefcaseBusiness className="size-4" />
            </span>
            <span className="text-left">
              Rede Mercadão
              <span className="block text-[9px] font-normal text-muted-foreground">
                Curitiba e região • Demo
              </span>
            </span>
            <ChevronDown className="ml-auto size-3" />
          </Button>
        )}
        <nav className="flex-1 overflow-y-auto px-3">
          <div className="sidebar-section">{collapsed ? "—" : "OPERAÇÃO"}</div>
          <div className="space-y-1">
            {navigation.map((n) => (
              <Link
                key={n.to}
                to={n.to}
                title={collapsed ? n.label : undefined}
                className={`nav-link ${pathname === n.to ? "active" : ""}`}
                onClick={() => {
                  if (window.innerWidth < 768) setCollapsed(true);
                }}
              >
                <n.icon />
                {!collapsed && (
                  <>
                    <span>{n.label}</span>
                    {n.to === "/comprovacoes" && (
                      <span className="ml-auto rounded bg-primary/10 px-1.5 py-0.5 text-[9px] text-primary">
                        12
                      </span>
                    )}
                  </>
                )}
              </Link>
            ))}
          </div>
          <div className="sidebar-section">{collapsed ? "—" : "GESTÃO"}</div>
          <div className="space-y-1">
            {management.map((n) => (
              <Link
                key={n.to}
                to={n.to}
                title={collapsed ? n.label : undefined}
                className={`nav-link ${pathname === n.to ? "active" : ""}`}
                onClick={() => {
                  if (window.innerWidth < 768) setCollapsed(true);
                }}
              >
                <n.icon />
                {!collapsed && <span>{n.label}</span>}
              </Link>
            ))}
          </div>
          <div className="sidebar-section">{collapsed ? "—" : "EXPERIÊNCIAS"}</div>
          {experiences.map((n) => (
            <Link
              key={n.to}
              to={n.to}
              title={n.label}
              className={`nav-link ${pathname === n.to ? "active" : ""}`}
              onClick={() => {
                if (window.innerWidth < 768) setCollapsed(true);
              }}
            >
              <n.icon />
              {!collapsed && (
                <>
                  <span>{n.label}</span>
                  <ArrowUpRight className="ml-auto size-3" />
                </>
              )}
            </Link>
          ))}
        </nav>
        <div className="border-t p-3">
          <Button
            variant="ghost"
            className="w-full justify-start text-xs text-muted-foreground"
            onClick={() => setModal("Central de ajuda")}
            title="Central de ajuda"
          >
            <HelpCircle />
            {!collapsed && "Central de ajuda"}
          </Button>
          <div className="mt-3 flex items-center gap-2 border-t px-1 pt-4">
            <span className="grid size-8 shrink-0 place-items-center rounded-full bg-accent text-xs font-semibold text-primary">
              JC
            </span>
            {!collapsed && (
              <div className="flex-1">
                <p className="text-xs font-semibold">Junior Cirilo</p>
                <p className="mt-0.5 text-[10px] text-muted-foreground">Administrador</p>
              </div>
            )}
            <Button
              variant="ghost"
              size="icon"
              title="Recolher menu"
              aria-label="Recolher menu"
              onClick={() => setCollapsed(true)}
            >
              <PanelLeftClose />
            </Button>
          </div>
        </div>
      </aside>
      <div className={`app-main ${collapsed ? "collapsed" : ""}`}>
        <header className="flex h-[76px] items-center justify-between gap-3 border-b bg-card px-5 md:px-[30px]">
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="icon"
              aria-label={collapsed ? "Expandir menu" : "Recolher menu"}
              title="Alternar menu"
              onClick={() => setCollapsed(!collapsed)}
            >
              <PanelLeft />
            </Button>
            <span className="hidden text-xs text-muted-foreground sm:block">
              Operação <span className="mx-2 text-border">/</span>
              <span className="font-medium text-foreground">{current}</span>
            </span>
          </div>
          <div className="flex items-center gap-2 md:gap-4">
            <Button
              variant="outline"
              className="hidden w-48 justify-start text-xs text-muted-foreground lg:flex"
              onClick={() => setModal("Buscar na operação")}
            >
              <Search className="size-4" />
              Buscar na operação<span className="ml-auto text-[10px]">⌕</span>
            </Button>
            <span className="hidden items-center gap-1.5 text-[10px] text-muted-foreground md:flex">
              <span className="live-dot" />
              Operação ao vivo
            </span>
            <div className="hidden h-5 border-l md:block" />
            <Button
              variant="ghost"
              size="icon"
              aria-label="Alternar tema"
              title={dark ? "Tema claro" : "Tema escuro"}
              onClick={() => setDark(!dark)}
            >
              {dark ? <Sun /> : <Moon />}
            </Button>
            <Button
              variant="ghost"
              size="icon"
              aria-label="Notificações"
              title="Notificações"
              className="relative"
              onClick={() => setModal("Notificações")}
            >
              <Bell />
              <span className="absolute right-2 top-1.5 size-1.5 rounded-full bg-warning" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              aria-label="Minha conta"
              onClick={() => setModal("Minha conta")}
            >
              <span className="grid size-8 place-items-center rounded-full bg-accent text-[10px] font-semibold text-primary">
                JC
              </span>
            </Button>
          </div>
        </header>
        <main className="page-content">{children}</main>
        <footer className="mx-5 flex flex-wrap items-center justify-between gap-2 border-t py-4 text-[10px] text-muted-foreground md:mx-[30px]">
          <span>
            © 2026 Ruaplay <span className="mx-2">·</span> Operações conectadas.
          </span>
          <span className="flex items-center gap-1.5">
            <span className="status-dot text-success" />
            Todos os sistemas operacionais<span className="ml-3">v.0.1 • Demo</span>
          </span>
        </footer>
      </div>
      <DemoModal title={modal} open={!!modal} onClose={() => setModal("")}>
        {modal === "Buscar na operação" ? (
          <>
            <label>
              Buscar agente, TV ou página
              <input
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Digite um nome..."
              />
            </label>
            {[...navigation, ...management, ...experiences]
              .filter((n) => n.label.toLowerCase().includes(query.toLowerCase()))
              .map((n) => (
                <Button key={n.to} asChild variant="ghost" className="justify-start">
                  <Link to={n.to} onClick={() => setModal("")}>
                    <n.icon />
                    {n.label}
                  </Link>
                </Button>
              ))}
          </>
        ) : modal === "Notificações" ? (
          alerts
            .filter((a) => !a.resolved)
            .map((a) => (
              <div key={a.id} className="border-b pb-3">
                <p className="font-medium">{a.title}</p>
                <p className="mt-1 text-xs text-muted-foreground">{a.body}</p>
              </div>
            ))
        ) : modal === "Minha conta" ? (
          <>
            <p>Junior Cirilo • Administrador</p>
            <Button asChild variant="outline">
              <Link to="/seguranca" onClick={() => setModal("")}>
                <Settings />
                Segurança e preferências
              </Link>
            </Button>
            <Button variant="ghost" onClick={() => setModal("Sessão demonstrativa")}>
              <LogOut />
              Sair
            </Button>
          </>
        ) : modal === "Rede Mercadão" ? (
          <p>
            Mercadão dos Celulares • Rede de unidades e polos logísticos em Araucária, Curitiba e
            Fazenda Rio Grande. Novos cadastros são válidos nesta sessão.
          </p>
        ) : (
          <p className="text-sm text-muted-foreground">
            Ambiente demonstrativo sem conexão com operações reais. Contato: contato@ruaplay.example
          </p>
        )}
      </DemoModal>
    </div>
  );
}
