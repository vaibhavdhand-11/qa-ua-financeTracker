import {
  PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, ResponsiveContainer,
  Tooltip as RTooltip, AreaChart, Area, CartesianGrid, Legend,
} from 'recharts'
import { colorVar } from '@/lib/constants'
import { formatMoney, formatMoneyCompact } from '@/lib/format'
import type { CategorySlice, DaySpend, MonthTotal } from '@/lib/analytics'

const AXIS = 'var(--muted-foreground)'
const GRID = 'var(--border)'

function TooltipBox({ children }: { children: React.ReactNode }) {
  return (
    <div className="rounded-md border border-border bg-popover px-3 py-2 text-xs shadow-md">
      {children}
    </div>
  )
}

export function CategoryDonut({ data, currency }: { data: CategorySlice[]; currency: string }) {
  const total = data.reduce((s, d) => s + d.total, 0)
  return (
    <ResponsiveContainer width="100%" height={260}>
      <PieChart>
        <Pie
          data={data}
          dataKey="total"
          nameKey="name"
          innerRadius={68}
          outerRadius={100}
          paddingAngle={2}
          stroke="var(--card)"
          strokeWidth={2}
        >
          {data.map((d) => (
            <Cell key={d.categoryId} fill={colorVar(d.color)} />
          ))}
        </Pie>
        <RTooltip
          content={({ active, payload }) => {
            if (!active || !payload?.length) return null
            const p = payload[0].payload as CategorySlice
            const pct = total ? Math.round((p.total / total) * 100) : 0
            return (
              <TooltipBox>
                <p className="font-medium text-popover-foreground">{p.name}</p>
                <p className="text-muted-foreground">
                  {formatMoney(p.total, currency)} · {pct}%
                </p>
              </TooltipBox>
            )
          }}
        />
      </PieChart>
    </ResponsiveContainer>
  )
}

export function DayBars({ data, currency }: { data: DaySpend[]; currency: string }) {
  return (
    <ResponsiveContainer width="100%" height={240}>
      <BarChart data={data} margin={{ top: 8, right: 4, left: 4, bottom: 0 }}>
        <CartesianGrid vertical={false} stroke={GRID} strokeDasharray="3 3" />
        <XAxis
          dataKey="day"
          tickLine={false}
          axisLine={false}
          tick={{ fill: AXIS, fontSize: 11 }}
          interval={4}
        />
        <YAxis
          tickLine={false}
          axisLine={false}
          tick={{ fill: AXIS, fontSize: 11 }}
          width={44}
          tickFormatter={(v) => formatMoneyCompact(v as number, currency)}
        />
        <RTooltip
          cursor={{ fill: 'color-mix(in srgb, var(--muted-foreground) 12%, transparent)' }}
          content={({ active, payload, label }) => {
            if (!active || !payload?.length) return null
            return (
              <TooltipBox>
                <p className="font-medium text-popover-foreground">Day {label}</p>
                <p className="text-muted-foreground">{formatMoney(payload[0].value as number, currency)}</p>
              </TooltipBox>
            )
          }}
        />
        <Bar dataKey="total" fill={colorVar('chart-1')} radius={[3, 3, 0, 0]} maxBarSize={22} />
      </BarChart>
    </ResponsiveContainer>
  )
}

export function MonthBars({
  data,
  labelOf,
  currency,
}: {
  data: MonthTotal[]
  labelOf: (key: string) => string
  currency: string
}) {
  const rows = data.map((d) => ({ ...d, label: labelOf(d.monthKey) }))
  return (
    <ResponsiveContainer width="100%" height={300}>
      <BarChart data={rows} margin={{ top: 8, right: 4, left: 4, bottom: 0 }}>
        <CartesianGrid vertical={false} stroke={GRID} strokeDasharray="3 3" />
        <XAxis dataKey="label" tickLine={false} axisLine={false} tick={{ fill: AXIS, fontSize: 12 }} />
        <YAxis
          tickLine={false}
          axisLine={false}
          tick={{ fill: AXIS, fontSize: 11 }}
          width={52}
          tickFormatter={(v) => formatMoneyCompact(v as number, currency)}
        />
        <RTooltip
          cursor={{ fill: 'color-mix(in srgb, var(--muted-foreground) 12%, transparent)' }}
          content={({ active, payload, label }) => {
            if (!active || !payload?.length) return null
            return (
              <TooltipBox>
                <p className="font-medium text-popover-foreground">{label}</p>
                <p className="text-muted-foreground">{formatMoney(payload[0].value as number, currency)}</p>
              </TooltipBox>
            )
          }}
        />
        <Bar dataKey="total" fill={colorVar('chart-1')} radius={[4, 4, 0, 0]} maxBarSize={48} />
      </BarChart>
    </ResponsiveContainer>
  )
}

export type StackRow = { label: string } & Record<string, number | string>

export function CategoryAreaStack({
  data,
  series,
  currency,
}: {
  data: StackRow[]
  series: { key: string; name: string; color: string }[]
  currency: string
}) {
  return (
    <ResponsiveContainer width="100%" height={320}>
      <AreaChart data={data} margin={{ top: 8, right: 4, left: 4, bottom: 0 }}>
        <defs>
          {series.map((s) => (
            <linearGradient key={s.key} id={`grad-${s.key}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={colorVar(s.color)} stopOpacity={0.5} />
              <stop offset="100%" stopColor={colorVar(s.color)} stopOpacity={0.05} />
            </linearGradient>
          ))}
        </defs>
        <CartesianGrid vertical={false} stroke={GRID} strokeDasharray="3 3" />
        <XAxis dataKey="label" tickLine={false} axisLine={false} tick={{ fill: AXIS, fontSize: 12 }} />
        <YAxis
          tickLine={false}
          axisLine={false}
          tick={{ fill: AXIS, fontSize: 11 }}
          width={52}
          tickFormatter={(v) => formatMoneyCompact(v as number, currency)}
        />
        <RTooltip
          content={({ active, payload, label }) => {
            if (!active || !payload?.length) return null
            return (
              <TooltipBox>
                <p className="mb-1 font-medium text-popover-foreground">{label}</p>
                <div className="grid gap-0.5">
                  {payload
                    .filter((p) => (p.value as number) > 0)
                    .map((p) => (
                      <p key={p.name} className="flex items-center gap-2 text-muted-foreground">
                        <span className="size-2 rounded-full" style={{ backgroundColor: p.color }} />
                        {p.name}: {formatMoney(p.value as number, currency)}
                      </p>
                    ))}
                </div>
              </TooltipBox>
            )
          }}
        />
        <Legend
          wrapperStyle={{ fontSize: 12 }}
          iconType="circle"
          formatter={(v) => <span className="text-muted-foreground">{v}</span>}
        />
        {series.map((s) => (
          <Area
            key={s.key}
            type="monotone"
            dataKey={s.key}
            name={s.name}
            stackId="1"
            stroke={colorVar(s.color)}
            strokeWidth={2}
            fill={`url(#grad-${s.key})`}
          />
        ))}
      </AreaChart>
    </ResponsiveContainer>
  )
}
