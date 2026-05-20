import { useState } from "react";
import { useGetRunway, useRunScenario } from "@workspace/api-client-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Input } from "@/components/ui/input";
import { formatCurrency, formatDate } from "@/lib/utils";
import { TrendingDown, TrendingUp, Users, DollarSign, Calculator, AlertTriangle } from "lucide-react";
import { cn } from "@/lib/utils";

const SCENARIOS = [
  { id: "new_hire", label: "New Hire", icon: Users, type: "cost", defaultVal: 50000 },
  { id: "revenue_growth", label: "Revenue Growth", icon: TrendingUp, type: "revenue", defaultVal: 15 },
  { id: "cost_cut", label: "Cost Cut", icon: TrendingDown, type: "savings", defaultVal: 10 },
  { id: "price_increase", label: "Price Increase", icon: DollarSign, type: "revenue", defaultVal: 5 },
];

export default function RunwayPage() {
  const { data: runway, isLoading: runwayLoading } = useGetRunway();
  const runScenario = useRunScenario();
  
  const [activeScenarios, setActiveScenarios] = useState<Record<string, number>>({});
  const [scenarioResult, setScenarioResult] = useState<any>(null);

  const toggleScenario = (id: string, defaultVal: number) => {
    setActiveScenarios(prev => {
      const next = { ...prev };
      if (next[id] !== undefined) {
        delete next[id];
      } else {
        next[id] = defaultVal;
      }
      return next;
    });
  };

  const updateScenarioValue = (id: string, value: number) => {
    setActiveScenarios(prev => ({ ...prev, [id]: value }));
  };

  const handleSimulate = () => {
    // For demo purposes, we'll just use the first active scenario to call the API
    // In a real app, the API might accept multiple scenarios or aggregate them
    const activeKeys = Object.keys(activeScenarios);
    if (activeKeys.length === 0) {
      setScenarioResult(null);
      return;
    }
    
    const key = activeKeys[0];
    const scenarioType = SCENARIOS.find(s => s.id === key)?.type || 'cost';
    
    runScenario.mutate({
      data: {
        type: scenarioType,
        value: activeScenarios[key],
        label: key
      }
    }, {
      onSuccess: (data) => setScenarioResult(data)
    });
  };

  if (runwayLoading) return <div className="animate-pulse">Loading runway...</div>;
  if (!runway) return <div>No runway data available.</div>;

  const displayMonths = scenarioResult ? scenarioResult.scenarioMonths : runway.months;
  const impactMonths = scenarioResult ? scenarioResult.impactMonths : 0;
  
  return (
    <div className="space-y-8 pb-10">
      <div>
        <h1 className="text-3xl font-display font-bold">Runway & Scenarios</h1>
        <p className="text-muted-foreground mt-1">Model the impact of your next big decision.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Card className="p-8">
            <div className="flex flex-col md:flex-row gap-8 items-start md:items-center justify-between">
              <div>
                <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-2">Adjusted Runway</h3>
                <div className="flex items-baseline gap-2">
                  <span className="text-7xl font-display font-bold tracking-tighter">
                    {displayMonths}
                    <span className="text-3xl text-muted-foreground font-medium ml-1">mo</span>
                  </span>
                  {impactMonths !== 0 && (
                    <span className={cn(
                      "text-lg font-medium ml-3 px-3 py-1 rounded-full",
                      impactMonths > 0 ? "bg-success/10 text-success" : "bg-destructive/10 text-destructive"
                    )}>
                      {impactMonths > 0 ? '+' : ''}{impactMonths} mo impact
                    </span>
                  )}
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-x-8 gap-y-4 text-sm">
                <div>
                  <span className="text-muted-foreground block mb-1">Current Balance</span>
                  <span className="font-semibold text-lg">{formatCurrency(runway.currentBalance)}</span>
                </div>
                <div>
                  <span className="text-muted-foreground block mb-1">Net Burn Rate</span>
                  <span className="font-semibold text-lg text-destructive">{formatCurrency(runway.netBurnRate)}/mo</span>
                </div>
                <div>
                  <span className="text-muted-foreground block mb-1">Monthly Burn</span>
                  <span className="font-semibold">{formatCurrency(runway.monthlyBurn)}</span>
                </div>
                <div>
                  <span className="text-muted-foreground block mb-1">Monthly Rev</span>
                  <span className="font-semibold text-success">{formatCurrency(runway.monthlyRevenue)}</span>
                </div>
              </div>
            </div>
            
            {scenarioResult && (
              <div className="mt-8 p-4 rounded-lg bg-accent border border-border flex items-start gap-4">
                <Calculator className="w-5 h-5 text-primary mt-0.5" />
                <div>
                  <p className="font-medium text-foreground">{scenarioResult.description}</p>
                  <p className="text-sm text-muted-foreground mt-1">{scenarioResult.recommendation}</p>
                </div>
              </div>
            )}
          </Card>

          <div>
            <h3 className="text-lg font-display font-bold mb-4 flex items-center gap-2">
              Simulator <span className="text-xs font-normal bg-accent px-2 py-0.5 rounded text-muted-foreground">Select to model</span>
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {SCENARIOS.map(scenario => {
                const isActive = activeScenarios[scenario.id] !== undefined;
                const Icon = scenario.icon;
                
                return (
                  <Card 
                    key={scenario.id} 
                    className={cn(
                      "p-5 transition-colors cursor-pointer border-2",
                      isActive ? "border-primary" : "border-border hover:border-primary/50"
                    )}
                    onClick={() => !isActive && toggleScenario(scenario.id, scenario.defaultVal)}
                  >
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <div className={cn("p-2 rounded bg-background", isActive ? "text-primary" : "text-muted-foreground")}>
                          <Icon className="w-4 h-4" />
                        </div>
                        <span className="font-semibold">{scenario.label}</span>
                      </div>
                      {isActive && (
                        <Button variant="ghost" size="sm" className="h-6 px-2 text-xs" onClick={(e) => { e.stopPropagation(); toggleScenario(scenario.id, scenario.defaultVal); }}>
                          Remove
                        </Button>
                      )}
                    </div>
                    
                    {isActive && (
                      <div className="space-y-4" onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-center gap-4">
                          <Slider 
                            value={[activeScenarios[scenario.id]]} 
                            min={0} 
                            max={scenario.type === 'cost' ? 500000 : 100} 
                            step={scenario.type === 'cost' ? 5000 : 1}
                            onValueChange={(vals) => updateScenarioValue(scenario.id, vals[0])}
                            className="flex-1"
                          />
                          <div className="w-24 flex items-center gap-1 text-sm font-medium">
                            {scenario.type === 'cost' ? '₹' : ''}
                            <Input 
                              type="number" 
                              value={activeScenarios[scenario.id]}
                              onChange={(e) => updateScenarioValue(scenario.id, Number(e.target.value))}
                              className="h-8 px-2 text-right"
                            />
                            {scenario.type !== 'cost' ? '%' : ''}
                          </div>
                        </div>
                      </div>
                    )}
                  </Card>
                );
              })}
            </div>
            
            {Object.keys(activeScenarios).length > 0 && (
              <Button onClick={handleSimulate} className="w-full mt-6" size="lg" disabled={runScenario.isPending}>
                {runScenario.isPending ? "Calculating..." : "Run Scenario"}
              </Button>
            )}
          </div>
        </div>

        <div className="space-y-6">
          <Card className="p-6">
            <h3 className="text-base font-semibold mb-4 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-warning" />
              Upcoming Outflows
            </h3>
            
            {runway.upcomingOutflows && runway.upcomingOutflows.length > 0 ? (
              <div className="space-y-4">
                {runway.upcomingOutflows.map((outflow, i) => (
                  <div key={i} className="flex items-center justify-between pb-4 border-b border-border last:border-0 last:pb-0">
                    <div>
                      <p className="font-medium text-sm">{outflow.label}</p>
                      <p className="text-xs text-muted-foreground">{formatDate(outflow.dueDate)}</p>
                    </div>
                    <span className="font-semibold text-sm text-destructive font-mono">
                      -{formatCurrency(outflow.amount)}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground italic">No major outflows detected.</p>
            )}
            
            <div className="mt-6 pt-4 border-t border-border">
              <div className="flex justify-between text-sm font-medium">
                <span>Total Fixed Liability</span>
                <span>{formatCurrency(runway.upcomingOutflows?.reduce((acc, curr) => acc + curr.amount, 0) || 0)}</span>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
