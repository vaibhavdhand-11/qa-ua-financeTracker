# Ledger — Product Brief

## Register
product

## What it is
Ledger is a personal expense tracker for logging what you spend and understanding
where your money goes across months. It is a focused **spending log** — no income,
no budgets — built around fast manual entry, custom categories, a powerful filterable
transaction table, and month-over-month trend analysis. The full build spec (features,
screens, data model, components, design system) lives in **`PLAN.md`** at the workspace
root; this file gives the product's intent and identity.

## Who it's for
An individual who wants to stay honest about their spending. They add expenses as
they happen (or in a weekly catch-up), tag them with categories that fit their own
life, and review at month's end to see patterns and trends over time.

## Core screens
1. **Overview** — the current month at a glance: total spent, transaction count,
   top categories (donut), daily spend bars, and recent transactions.
2. **Transactions** — the full ledger table with rich filtering (search, category,
   date range, amount) and sorting; add / edit / delete expenses.
3. **Trends** — month-over-month analysis: total spend per month, category spend
   over time, and this-month-vs-last comparison.
4. **Categories** — manage custom categories (name, color, icon) and see spend each.
5. **Add / Edit Expense** — a dialog for amount, category, date, and note.

## Tone & identity
Considered, calm, and trustworthy — a quiet financial companion, not a loud fintech
app. Dark, evening-review surface with an editorial serif for figures and headings,
a warm amber accent reserved for money/spend emphasis, and a deep indigo brand.
Numbers are the heroes: large, precise, tabular.

## Design direction
Follow the **DESIGN SYSTEM** section of `PLAN.md` for palette, typography, spacing,
and layout. Compose from the shadcn components in `app/src/components/ui`, use recharts
for data visualization, and apply impeccable's color / typography / layout / motion
rules for exceptional craft.

## Notes
- Do not stop to "initialize project context" — the context is already set up here.
- Never scaffold, install dependencies, or run a dev server; the platform owns the
  build and preview.
