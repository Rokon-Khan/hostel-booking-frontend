'use client'

import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'

import { formatTaka, formatTakaShort } from '@/lib/format'

interface RevenuePoint {
  month: string
  revenue: number
}

export function RevenueChart({ data }: { data: RevenuePoint[] }) {
  return (
    <div className="h-56 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 8, right: 8, left: -8, bottom: 0 }}>
          <defs>
            <linearGradient id="revenueFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--chart-1)" stopOpacity={0.32} />
              <stop offset="100%" stopColor="var(--chart-1)" stopOpacity={0.02} />
            </linearGradient>
          </defs>
          <CartesianGrid vertical={false} stroke="var(--border)" strokeDasharray="4 4" />
          <XAxis
            dataKey="month"
            tickLine={false}
            axisLine={false}
            tick={{ fill: 'var(--muted-foreground)', fontSize: 12 }}
            dy={6}
          />
          <YAxis
            tickLine={false}
            axisLine={false}
            width={52}
            tick={{ fill: 'var(--muted-foreground)', fontSize: 12 }}
            tickFormatter={(value: number) => formatTakaShort(value * 100)}
          />
          <Tooltip
            cursor={{ stroke: 'var(--border)' }}
            content={({ active, payload, label }) => {
              if (!active || !payload?.length) return null
              const value = Number(payload[0]?.value ?? 0)
              return (
                <div className="rounded-lg bg-popover px-3 py-2 text-xs shadow-md ring-1 ring-foreground/10">
                  <p className="font-medium text-popover-foreground">{label}</p>
                  <p className="mt-0.5 text-muted-foreground">{formatTaka(value * 100)} collected</p>
                </div>
              )
            }}
          />
          <Area
            type="monotone"
            dataKey="revenue"
            stroke="var(--chart-1)"
            strokeWidth={2.5}
            fill="url(#revenueFill)"
            activeDot={{ r: 4, strokeWidth: 0, fill: 'var(--chart-1)' }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
}

export interface DonutSlice {
  name: string
  value: number
  color: string
}

export function DonutChart({
  data,
  centerLabel,
  centerValue,
}: {
  data: DonutSlice[]
  centerLabel: string
  centerValue: string
}) {
  const total = data.reduce((sum, item) => sum + item.value, 0)
  const visible = data.filter((item) => item.value > 0)

  return (
    <div className="flex flex-col items-center gap-5 sm:flex-row sm:gap-6">
      <div className="relative h-40 w-40 shrink-0">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={visible.length ? visible : [{ name: 'No data', value: 1, color: 'var(--muted)' }]}
              dataKey="value"
              nameKey="name"
              innerRadius={54}
              outerRadius={76}
              paddingAngle={visible.length > 1 ? 3 : 0}
              stroke="none"
            >
              {(visible.length ? visible : [{ name: 'No data', value: 1, color: 'var(--muted)' }]).map(
                (slice) => (
                  <Cell key={slice.name} fill={slice.color} />
                ),
              )}
            </Pie>
            <Tooltip
              content={({ active, payload }) => {
                if (!active || !payload?.length) return null
                const item = payload[0]
                return (
                  <div className="rounded-lg bg-popover px-3 py-2 text-xs shadow-md ring-1 ring-foreground/10">
                    <p className="font-medium text-popover-foreground">{String(item.name)}</p>
                    <p className="mt-0.5 text-muted-foreground">{String(item.value)} records</p>
                  </div>
                )
              }}
            />
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="font-display text-2xl leading-none font-semibold">{centerValue}</span>
          <span className="mt-1 text-[0.68rem] text-muted-foreground">{centerLabel}</span>
        </div>
      </div>

      <ul className="flex w-full flex-col gap-2">
        {data.map((item) => {
          const share = total ? Math.round((item.value / total) * 100) : 0
          return (
            <li key={item.name} className="flex items-center justify-between gap-3 text-sm">
              <span className="flex items-center gap-2">
                <span className="size-2.5 rounded-full" style={{ backgroundColor: item.color }} aria-hidden />
                {item.name}
              </span>
              <span className="text-muted-foreground tabular-nums">
                {item.value} · {share}%
              </span>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
