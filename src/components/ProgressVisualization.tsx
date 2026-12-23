'use client';

import { useMemo } from 'react';
import { format } from 'date-fns';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  XAxis,
  YAxis,
} from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from '@/components/ui/chart';
import type { LocalHistoryEntry } from '@/lib/local-history';

interface ProgressVisualizationProps {
  entries: LocalHistoryEntry[];
}

const severityConfig = {
  severity: {
    label: 'Severity',
    color: 'hsl(var(--chart-1))',
  },
} satisfies ChartConfig;

const urgencyConfig = {
  count: {
    label: 'Checks',
    color: 'hsl(var(--chart-1))',
  },
} satisfies ChartConfig;

export function ProgressVisualization({ entries }: ProgressVisualizationProps) {
  const severityData = useMemo(() => {
    return entries
      .filter((entry) => typeof entry.severity === 'number')
      .slice(0, 12)
      .reverse()
      .map((entry) => ({
        date: format(new Date(entry.createdAt), 'MMM d'),
        severity: entry.severity as number,
      }));
  }, [entries]);

  const urgencyData = useMemo(() => {
    const counts = {
      self_care: 0,
      schedule_visit: 0,
      urgent: 0,
    };
    entries.forEach((entry) => {
      if (entry.urgencyLevel in counts) {
        counts[entry.urgencyLevel] += 1;
      }
    });
    return [
      { label: 'Self care', count: counts.self_care },
      { label: 'Visit', count: counts.schedule_visit },
      { label: 'Urgent', count: counts.urgent },
    ];
  }, [entries]);

  if (entries.length === 0) return null;

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
      <Card className="border shadow-sm">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-semibold">Severity over time</CardTitle>
        </CardHeader>
        <CardContent>
          {severityData.length > 0 ? (
            <ChartContainer config={severityConfig} className="h-[200px] w-full">
              <LineChart data={severityData} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                <CartesianGrid vertical={false} strokeDasharray="3 3" />
                <XAxis dataKey="date" tickLine={false} axisLine={false} fontSize={12} />
                <YAxis domain={[0, 10]} tickLine={false} axisLine={false} fontSize={12} />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Line
                  type="monotone"
                  dataKey="severity"
                  stroke="var(--color-severity)"
                  strokeWidth={2.5}
                  dot={{ r: 3.5, fill: 'var(--color-severity)' }}
                />
              </LineChart>
            </ChartContainer>
          ) : (
            <p className="py-12 text-center text-xs text-muted-foreground">
              Severity scores will appear here after your checks.
            </p>
          )}
        </CardContent>
      </Card>

      <Card className="border shadow-sm">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-semibold">Care level breakdown</CardTitle>
        </CardHeader>
        <CardContent>
          <ChartContainer config={urgencyConfig} className="h-[200px] w-full">
            <BarChart data={urgencyData} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
              <CartesianGrid vertical={false} strokeDasharray="3 3" />
              <XAxis dataKey="label" tickLine={false} axisLine={false} fontSize={12} />
              <YAxis allowDecimals={false} tickLine={false} axisLine={false} fontSize={12} />
              <ChartTooltip content={<ChartTooltipContent />} />
              <Bar dataKey="count" fill="var(--color-count)" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ChartContainer>
        </CardContent>
      </Card>
    </div>
  );
}
