import { useListComplianceEvents, useUpdateComplianceEvent } from "@workspace/api-client-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { formatCurrency, formatDate } from "@/lib/utils";
import { CalendarCheck, AlertCircle, CheckCircle2, FileText, Clock } from "lucide-react";
import { cn } from "@/lib/utils";

export default function CompliancePage() {
  const { data: events, isLoading, refetch } = useListComplianceEvents();
  const updateEvent = useUpdateComplianceEvent();

  const handleMarkPaid = (id: number) => {
    updateEvent.mutate({
      id,
      data: { status: 'paid' }
    }, {
      onSuccess: () => refetch()
    });
  };

  if (isLoading) return <div className="animate-pulse">Loading compliance calendar...</div>;

  const upcoming = events?.filter(e => e.status !== 'paid') || [];
  const paid = events?.filter(e => e.status === 'paid') || [];

  return (
    <div className="space-y-8 pb-10 max-w-4xl mx-auto">
      <div>
        <h1 className="text-3xl font-display font-bold">Compliance Calendar</h1>
        <p className="text-muted-foreground mt-1">Never miss a GST or Advance Tax deadline again.</p>
      </div>

      <div className="space-y-6">
        <h2 className="text-xl font-semibold flex items-center gap-2">
          <Clock className="w-5 h-5 text-primary" /> Action Required
        </h2>
        
        {upcoming.length === 0 ? (
          <Card className="p-8 text-center border-dashed bg-accent/30 text-muted-foreground">
            <CheckCircle2 className="w-12 h-12 text-success mx-auto mb-3 opacity-50" />
            <p>You're all caught up! No upcoming compliance tasks.</p>
          </Card>
        ) : (
          <div className="grid gap-4">
            {upcoming.map(event => {
              const daysUntil = Math.ceil((new Date(event.dueDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24));
              const isOverdue = daysUntil < 0;
              const isUrgent = daysUntil <= 7 && daysUntil >= 0;
              
              return (
                <Card 
                  key={event.id} 
                  className={cn(
                    "p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-l-4",
                    isOverdue ? "border-l-destructive bg-destructive/5" : 
                    isUrgent ? "border-l-warning bg-warning/5" : "border-l-primary"
                  )}
                >
                  <div className="flex items-start gap-4">
                    <div className={cn(
                      "p-3 rounded-full mt-1 sm:mt-0",
                      isOverdue ? "bg-destructive/10 text-destructive" :
                      isUrgent ? "bg-warning/10 text-warning" : "bg-primary/10 text-primary"
                    )}>
                      <FileText className="w-6 h-6" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-bold text-lg">{event.eventType}</h3>
                        <span className={cn(
                          "text-xs font-semibold px-2 py-0.5 rounded-full border",
                          isOverdue ? "text-destructive border-destructive" :
                          isUrgent ? "text-warning border-warning" : "text-muted-foreground border-border"
                        )}>
                          {isOverdue ? "OVERDUE" : isUrgent ? "DUE SOON" : "UPCOMING"}
                        </span>
                      </div>
                      <p className="text-sm text-muted-foreground mb-2">
                        Due by <span className="font-semibold text-foreground">{formatDate(event.dueDate)}</span>
                      </p>
                      {event.notes && <p className="text-xs text-muted-foreground/80 italic">{event.notes}</p>}
                    </div>
                  </div>
                  
                  <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-center gap-4 sm:gap-3 ml-14 sm:ml-0 border-t sm:border-t-0 pt-4 sm:pt-0">
                    <div className="text-right">
                      <span className="text-xs text-muted-foreground block mb-0.5">Estimated Amount</span>
                      <span className="font-mono font-bold text-lg">
                        {event.estimatedAmount ? formatCurrency(event.estimatedAmount) : "TBD"}
                      </span>
                    </div>
                    <Button 
                      variant={isOverdue || isUrgent ? "default" : "outline"} 
                      onClick={() => handleMarkPaid(event.id)}
                      disabled={updateEvent.isPending}
                    >
                      Mark as Paid
                    </Button>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </div>

      {paid.length > 0 && (
        <div className="space-y-6 pt-8 border-t border-border mt-8">
          <h2 className="text-xl font-semibold flex items-center gap-2 text-muted-foreground">
            <CheckCircle2 className="w-5 h-5" /> Completed
          </h2>
          <div className="grid gap-3 opacity-70 hover:opacity-100 transition-opacity">
            {paid.map(event => (
              <div key={event.id} className="p-4 rounded-lg bg-accent/50 border border-border flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <CalendarCheck className="w-5 h-5 text-success" />
                  <div>
                    <p className="font-medium text-sm line-through">{event.eventType}</p>
                    <p className="text-xs text-muted-foreground">Due was {formatDate(event.dueDate)}</p>
                  </div>
                </div>
                <span className="font-mono text-sm text-muted-foreground">
                  {event.estimatedAmount ? formatCurrency(event.estimatedAmount) : "-"}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
