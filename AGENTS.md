<!-- LOVABLE:BEGIN -->

> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.

<!-- LOVABLE:END -->

## Application architecture

- Keep each content view in its own TanStack file route and use a shared root shell; navigation must remain typed and directly addressable.
- Keep operational demo data in a shared React context and transient feature state locally; this prototype intentionally has no backend or browser persistence.
- Define all visual colors, map styling and device layouts in the global semantic design system; both themes must use the same roles.
- Render operational maps with Leaflet/OpenStreetMap through the client-only OperationMap wrapper and get road distances from road-route; agent positions stay mocked and no device location is read. react-zoom-pan-pinch remains only for the reports diagram.
- Keep every operational position in the projected x/y plane defined in network-data (project/unproject, KM_PER_UNIT); distance, fence and proximity rules must use that plane so they stay independent of the map renderer.
- Use the shared network-data module as the source of hub identities, addresses and pole membership; orders, screens and regional filters must resolve the same hub IDs.
- Keep simulated telemetry and replay calculations in tracking-data, separate from dispatch positions; the demo clock must not change operational hub assignments.
- Share tracking preferences, consent and location-access audit in DemoProvider; privacy views must reflect the same session-only policy.
- Keep leaflet stock, replenishment requests, virtual fences, flyer routes (acceptance timeout, reserve escalation, supply orders) and announcements in the field-ops modules (pure rules in field-ops-data, actions in field-ops-state) exposed through DemoProvider; the dashboard and the agent app must read and change the same records.
- Keep historical BI facts and aggregation/filter rules in reports-data, separate from live operational records; every report visualization must use the same filtered historical slice so cross-filtering stays consistent.
- Drive time-based automation (acceptance timeout, dispatched-order progress) from the shared operation clock inside field-ops-state; pages must not run their own timers for these rules.
- Fences are created and edited inside the Panfletagem e Cercas view (/rotas-panfletagem); /pontos only redirects there.
- Keep motorádio routes, bikes and maintenance, incidents, campaigns/clients/contracts, advertiser messages, finance entries and attendance in the backoffice modules (pure rules in backoffice-data, actions in backoffice-state) exposed through DemoProvider; cross-screen effects (TV maintenance → incident + alert, payroll → payables, bike stopped → courier blocked) must go through those actions so every view stays in sync.
- Keep agent earnings and monthly goals in the backoffice modules (goalProgress in backoffice-data, goals in backoffice-state) and read them through useEarningRows; the agent app and Financeiro must show the same numbers.
