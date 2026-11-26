import { useDemo } from "./demo-state";

export function PoloSelector() {
  const { polo, setPolo, setSelectedHub, networkHubs, networkPolos } = useDemo();
  return (
    <select
      aria-label="Filtrar polo operacional"
      className="max-w-full text-xs sm:w-60"
      value={polo}
      onChange={(e) => {
        setPolo(e.target.value);
        setSelectedHub(null);
      }}
    >
      <option value="todos">Todos os polos • {networkHubs.length} unidades</option>
      {networkPolos.map((p) => (
        <option key={p.id} value={p.id}>
          {p.label}
        </option>
      ))}
    </select>
  );
}
