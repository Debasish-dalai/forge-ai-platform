import { useGetDashboardSummary, useGetCashflowChart, useListStatements } from "@workspace/api-client-react";
import { Card } from "@/components/ui/card";
import { formatCurrency } from "@/lib/utils";
import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";

export default function DashboardPage() {
  const { data: summary, isLoading: summaryLoading } = useGetDashboardSummary();
  const { data: statements, isLoading: statementsLoading } = useListStatements();

  if (summaryLoading || statementsLoading) {
    return <div className="animate-pulse">Loading dashboard...</div>;
  }

  if (statements?.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] text-center max-w-md mx-auto">
        <h2 className="text-3xl font-display font-bold mb-4">Welcome to Forge</h2>
        <p className="text-muted-foreground mb-8">
          Upload your first bank statement to unlock your financial war room and see your runway.
        </p>
        <Link href="/onboard">
          <Button size="lg" className="w-full font-medium">
            Connect Bank Statement
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-10">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-sm font-semibold tracking-wider text-muted-foreground uppercase mb-1">
            ESTIMATED RUNWAY
          </h1>
          <div className="flex items-baseline gap-4">
            <span className="font-display font-bold text-7xl tracking-tighter text-foreground">
              {summary?.runwayMonths}
              <span className="text-3xl text-muted-foreground font-medium ml-2 tracking-normal">mo</span>
            </span>
          </div>
        </div>
        
        <Link href="/ask">
          <Button variant="outline" className="gap-2">
            Ask Forge
          </Button>
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <MetricCard label="Current Balance" value={summary?.totalBalance || 0} />
        <MetricCard label="Monthly Revenue" value={summary?.monthlyRevenue || 0} trend={summary?.revenueGrowth} />
        <MetricCard label="Monthly Burn" value={summary?.monthlyBurn || 0} trend={summary?.burnChange} reverseTrend />
        <Card className="p-5 flex flex-col justify-between border-warning/30 bg-warning/5">
          <span className="text-sm font-medium text-warning-foreground">Needs Review</span>
          <div className="flex items-end justify-between mt-4">
            <span className="font-display font-bold text-3xl text-warning">{summary?.needsReviewCount || 0}</span>
            <Link href="/transactions?needsReview=true" className="text-xs font-medium hover:underline text-warning">
              Review Now →
            </Link>
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="col-span-2 p-6">
          <h3 className="text-lg font-bold mb-6 font-display">Cash Flow Trend</h3>
          <CashflowChart />
        </Card>
        <Card className="p-6">
          <h3 className="text-lg font-bold mb-6 font-display">Spend Breakdown</h3>
          <div className="flex items-center justify-center h-64 text-muted-foreground text-sm border border-dashed rounded bg-accent/30">
            [Donut Chart Placeholder]
          </div>
        </Card>
      </div>
    </div>
  );
}

function MetricCard({ label, value, trend, reverseTrend = false }: { label: string, value: number, trend?: number | null, reverseTrend?: boolean }) {
  return (
    <Card className="p-5 flex flex-col justify-between">
      <span className="text-sm font-medium text-muted-foreground">{label}</span>
      <div className="mt-4 flex items-end justify-between">
        <span className="font-display font-bold text-3xl">{formatCurrency(value)}</span>
      </div>
    </Card>
  );
}

function CashflowChart() {
  const { data: chartData } = useGetCashflowChart();
  
  if (!chartData) return <div className="h-64 bg-accent/30 rounded animate-pulse" />;
  
  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={chartData} margin={{ top: 0, right: 0, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="colorInflow" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="hsl(var(--success))" stopOpacity={0.3}/>
              <stop offset="95%" stopColor="hsl(var(--success))" stopOpacity={0}/>
            </linearGradient>
            <linearGradient id="colorOutflow" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="hsl(var(--destructive))" stopOpacity={0.3}/>
              <stop offset="95%" stopColor="hsl(var(--destructive))" stopOpacity={0}/>
            </linearGradient>
          </defs>
          <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }} dy={10} />
          <Tooltip 
            formatter={(value: number) => formatCurrency(value)}
            contentStyle={{ borderRadius: '8px', border: '1px solid hsl(var(--border))', boxShadow: 'var(--shadow-sm)' }}
          />
          <Area type="monotone" dataKey="inflow" stroke="hsl(var(--success))" strokeWidth={2} fillOpacity={1} fill="url(#colorInflow)" />
          <Area type="monotone" dataKey="outflow" stroke="hsl(var(--destructive))" strokeWidth={2} fillOpacity={1} fill="url(#colorOutflow)" />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
