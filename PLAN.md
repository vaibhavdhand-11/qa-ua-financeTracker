# PLAN — Ledger

## APP
- Name: Ledger
- A focused personal expense tracker: log what you spend, categorize it your own way,
  and see where your money goes across months.
- Target users: an individual tracking their own monthly spending (personal finance).
- Primary device: desktop-first, fully responsive down to mobile (quick entry on phone).

## FEATURES

1. **Log an expense**
   Add an expense via a dialog with fields: amount (currency, > 0), category (select from
   the user's categories), date (defaults to today), and an optional note. Amount is
   validated (positive, max 2 decimals); category and date are required. On save the
   expense appears immediately in the ledger and month totals recompute.
   - AC: Submitting with amount ≤ 0 or empty shows an inline error and blocks save.
   - AC: A saved expense appears in the Transactions table and Overview without reload.
   - AC: Dialog opens prefilled (date = today) and closes on success with a toast.

2. **Edit / delete an expense**
   Any expense can be edited (same dialog, prefilled) or deleted. Delete asks for
   confirmation. Both update all derived views (Overview, Trends) immediately.
   - AC: Editing amount/category/date updates the row and all totals.
   - AC: Delete shows a confirm dialog; confirming removes the row and toasts success;
     canceling leaves it untouched.

3. **Custom categories**
   Users create, rename, recolor (from a fixed swatch set mapped to chart tokens),
   reassign an icon, and delete categories. Each category has a name, a color (one of
   chart-1..5 / accent), and a lucide icon. Deleting a category that has expenses prompts
   the user to reassign those expenses to another category or block deletion.
   - AC: A new category is immediately selectable in the expense dialog.
   - AC: Deleting a category with expenses is blocked until they're reassigned.
   - AC: Category color drives its dot/badge and its series color in all charts.

4. **Transaction ledger with filtering & sorting**
   The Transactions screen shows all expenses in a table: date, category (colored badge),
   note, amount (right-aligned, tabular). Users can free-text search (note + category),
   filter by category (multi-select), filter by date range, filter by a min/max amount,
   and sort by date or amount (asc/desc). A summary bar shows count and total of the
   currently filtered set. Filters are combinable and clearable.
   - AC: Filtering by category + date range narrows the table and updates the summary.
   - AC: Search matches on note and category name (case-insensitive).
   - AC: "Clear filters" resets all controls and shows the full ledger.
   - AC: Sorting toggles direction and reorders rows.

5. **Monthly overview**
   A dashboard for a selected month (month switcher, defaults to current): total spent,
   number of transactions, average per day, largest single expense, a donut of spend by
   category, a bar chart of spend by day of month, and the 5 most recent transactions.
   - AC: Switching months recomputes every stat and chart.
   - AC: The donut legend uses each category's assigned color and shows % of total.

6. **Trends across months**
   A dedicated Trends screen: a bar chart of total spend per month (last 6–12 months),
   a stacked area/line of category spend over time, and a "this month vs last month"
   comparison (total delta, per-category delta list with up/down indicators).
   - AC: The month bars reflect real seeded data across ≥6 months.
   - AC: The comparison shows +/- amounts and % change per category, color-coded
     (over = warning/amber-ward, under = success/green-ward) with directional icons.

7. **Currency & formatting**
   All money is shown in a single user-chosen currency (default USD) with consistent
   grouping and 2 decimals; dates use a consistent medium format (e.g. "Mar 14, 2026").
   - AC: Every amount across screens uses the same currency + format helper.

## SCREENS

- **Overview** (`/`) — Month switcher header; four stat cards (total, transactions,
  avg/day, largest); spend-by-category donut card; spend-by-day bar card; recent-5 list.
  Empty state (no expenses this month): illustrated card "No expenses logged for
  {month}" with an "Add expense" CTA. Loading: skeleton stat cards + chart skeletons.
- **Transactions** (`/transactions`) — Filter bar (search, category multiselect, date
  range, amount min/max, clear) + summary bar (count, total) + sortable table + "Add
  expense" button. Row actions: edit, delete. Empty (no matches): "No transactions match
  your filters" with a clear-filters action. Empty (no data at all): onboarding empty
  state with CTA. Loading: table skeleton rows.
- **Trends** (`/trends`) — Total-spend-per-month bar; category-over-time stacked chart;
  this-vs-last comparison panel. Empty (fewer than 2 months of data): "Add expenses
  across a few months to see trends." Loading: chart skeletons.
- **Categories** (`/categories`) — Grid/list of category cards (color dot, icon, name,
  count + total spend). Add/edit via dialog; delete with reassign flow. Empty: seeded
  defaults always present, so this mainly shows the manage UI. Loading: card skeletons.
- **Add / Edit Expense dialog** — invoked from any screen; amount, category select,
  date picker, note; validation; save/cancel. Reused for create and edit.
- **App shell** — Persistent sidebar (desktop) / collapsible sheet (mobile) with nav
  (Overview, Transactions, Trends, Categories), app name/mark, currency + theme toggle,
  and a global "Add expense" button. Global error boundary: inline error card with retry.

## DATA MODEL & STATE

- **PERSISTENCE: backend** — data lives in shared backend objects (entities); the builder
  provisions them with the entity tools and the app does CRUD via the SDK hooks
  (`@/data` / `useData`), NOT localStorage. UI-only state (open dialogs, active filters,
  selected month, sort) lives in a zustand store in `src/lib/store.ts`.
- **AUTH: login** — the app holds a single user's personal financial data (private,
  per-user), so it requires sign-in. The builder builds the login page.

### Entities

**Category**
- `id` (string)
- `name` (string, required, unique per user)
- `color` (string) — token key: one of `chart-1`..`chart-5` or `accent`
- `icon` (string) — lucide icon name (e.g. "utensils", "car", "home")
- `createdAt` (ISO date string)

**Expense**
- `id` (string)
- `amount` (number, > 0, 2 decimals)
- `categoryId` (string → Category.id)
- `date` (ISO date string, the spend date)
- `note` (string, optional)
- `createdAt` (ISO date string)

**Settings** (single record)
- `currency` (string, default "USD")

### Seed data (realistic, plentiful)
- **10 categories**: Groceries, Dining Out, Transport, Rent & Bills, Shopping, Health,
  Entertainment, Subscriptions, Travel, Coffee — each with a distinct color token + icon.
- **≥ 120 expenses spread across the last 7 months** (≈15–20/month) with realistic
  amounts per category (rent ~1200, coffee ~4.50, groceries 30–110, etc.), varied dates
  and notes ("Trader Joe's", "Uber to airport", "Spotify", "Dinner w/ Sam"). Enough that
  every table, donut, month-bar, and trend chart looks genuinely alive.
- Settings seeded with currency USD.

## COMPONENTS (shadcn/ui)
- Layout/shell: `Sidebar` (or composed nav), `Sheet` (mobile nav), `Button`,
  `Separator`, `ScrollArea`, `Avatar`.
- Data: `Table`, `Badge` (category chips), `Card` (stats/charts), `Skeleton` (loading),
  `Tooltip`.
- Entry & filters: `Dialog` (add/edit + confirm delete), `AlertDialog` (delete confirm),
  `Input`, `Label`, `Select` (category), `Popover` + `Calendar` (date + date range),
  `Command`/`Popover` (category multiselect), `Slider`/`Input` (amount range),
  `Form` field wrappers.
- Feedback/nav: `Tabs` (Trends views), `DropdownMenu` (row actions, currency),
  `Sonner` toasts, `Toggle`/`Switch` (theme).
- Charts: **recharts** — donut (`PieChart`), bars (`BarChart`), stacked area
  (`AreaChart`) — series colored via `var(--chart-1..5)` and `var(--accent)`.

## DESIGN SYSTEM

### Design spec (prose)

- **Color mode: dark.** Usage scene: someone reviewing the month's spending in the
  evening at home — a calm, low-light ledger. Dark reduces glare, makes the amber money
  figures and colored category series glow, and reads as a focused financial companion
  rather than a bright business tool.
- **Color strategy: committed.** A deep indigo-violet brand owns the shell and primary
  actions; a warm amber accent is reserved exclusively for money emphasis (totals,
  highlights, key CTAs). Category chart colors form a deliberate multi-hue ramp.
- **Palette (OKLCH, dark):**
  - background `oklch(0.17 0.012 275)` — near-black indigo-tinted ink surface.
  - card / surface `oklch(0.21 0.014 275)`; popover `oklch(0.23 0.015 275)`.
  - foreground `oklch(0.95 0.006 275)` (≥ 7:1 on bg); muted-foreground
    `oklch(0.72 0.012 275)` (≥ 3.5:1).
  - border/input `oklch(0.30 0.014 275)`; ring = primary.
  - **primary** `oklch(0.58 0.17 274)` (indigo-violet), primary-foreground
    `oklch(0.98 0.005 275)` (white text on fill).
  - secondary `oklch(0.26 0.014 275)`, secondary-foreground `oklch(0.92 0.006 275)`.
  - **accent (amber)** `oklch(0.80 0.14 78)`, accent-foreground `oklch(0.20 0.03 78)`
    (dark text on pale amber). Used for money emphasis + primary CTA highlights only.
  - destructive `oklch(0.58 0.20 25)`.
  - Neutrals tinted ~0.012 chroma toward the indigo brand hue (275) for cohesion — never
    pure gray, never a cream/warm-neutral bg.
- **Semantic colors:** success (under budget / decreased spend) `oklch(0.70 0.15 155)`;
  warning (increased spend) = accent amber family `oklch(0.78 0.14 70)`; error =
  destructive; info = primary indigo.
- **Chart ramp (deliberate multi-hue, not one-hue tints):**
  - chart-1 `oklch(0.58 0.17 274)` indigo (brand),
  - chart-2 `oklch(0.72 0.13 195)` teal,
  - chart-3 `oklch(0.80 0.14 78)` amber,
  - chart-4 `oklch(0.66 0.17 350)` magenta-rose,
  - chart-5 `oklch(0.70 0.15 155)` green.
- **Contrast (WCAG AA):** foreground/bg ≈ 12:1; muted/bg ≈ 4.5:1; white on primary fill
  and dark on amber accent both verified AA. Money figures use foreground or amber at
  large sizes (≥ 3:1).
- **Font:** Headings & money figures in **Spectral** (a refined, literary serif — gives
  figures an editorial, ledger-like authority; use its tabular-friendly weights for
  amounts). Body, labels, and table data in **Hanken Grotesk** (a warm humanist
  grotesque, comfortable and legible at small table sizes). Contrast axis: serif display
  + humanist sans — not two similar sans.
- **Layout:** Persistent left sidebar (desktop) collapsing to a Sheet on mobile;
  content is a max-width column of cards with a generous-but-efficient density (airy stat
  cards up top, denser table below). Dark mode is the default; the `.dark`-class token
  set is the primary theme, with a light set provided for the toggle.
- **Corner radius: `0.5rem`** — crisp but not sharp; matches a precise, considered
  financial tool without feeling either brutalist or overly friendly.

### theme.json
Committed at workspace root; both `light` and `dark` token sets provided, values matching
the palette above (dark is the default `mode`).

## NOTES
- Scope resolved from answers: **expenses only** — no income, no budgets. The word
  "budget" appears only as spend-comparison language in Trends, never as a budgeting
  feature.
- Emphasis (from answers) on **Trends across months** and a **filterable transaction
  table** — both are first-class screens, not afterthoughts.
- Categories are **custom** (user-managed) but ship with sensible seeded defaults so the
  app is useful immediately.
- Persistence is **backend** (per user's choice) with **login** auth since the data is
  personal financial data. Currency is user-selectable, default USD.
- Substitution note: project rules mention pnpm/npm; this platform uses **bun** — any
  dependency work uses `bun add`.
