# design-system/

The shared visual language. Every family and shell is built from these parts; nothing here knows about a specific role.

| Folder | Put here | Example |
|---|---|---|
| `tokens/` | Colour, type, spacing, radius, shadow, CBC level styling | `tokens.css`, `levels.ts` |
| `primitives/` | Smallest building blocks with no business meaning | `ui.tsx` (Button, Field, Modal, Alert, Badge, Pager) |
| `components/` | Reusable, domain-aware widgets | `LevelChip`, `StatCard`, `StatusBadge`, `MoneyText`, `EmptyState`, `DataTable`, `EntryGrid` |
| `patterns/` | Multi-component interaction patterns | `Can`, `ApprovalQueue`, `Wizard`, `ConfirmDialog`, `FilterBar` |
| `icons/` | Icon set wrapper + custom SVGs | `Icon.tsx` (lucide-react re-exports) |

Rules: no API calls, no routing, no permissions logic except the `Can` pattern. Every component documents its states (loading, empty, error, disabled) and keyboard behaviour. See `docs/design/DESIGN-SYSTEM.md`.
