import { AlertCircle, CheckCircle2 } from "lucide-react";
import { useGetDashboardSummary } from "@workspace/api-client-react";
import { formatCurrency, formatDate } from "@/lib/utils";

export function ComplianceBar() {
  const { data: summary, isLoading } = useGetDashboardSummary();

  if (isLoading || !summary || !summary.nextComplianceDue) {
    return null; // or a skeleton
  }

  const dueDate = new Date(summary.nextComplianceDue);
  const now = new Date();
  const daysUntil = Math.ceil((dueDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
  
  const isOverdue = daysUntil < 0;
  const isUrgent = daysUntil <= 7 && daysUntil >= 0;

  return (
    <div className={`w-full px-6 py-2.5 flex items-center justify-center gap-3 text-sm font-medium border-b
      ${isOverdue ? 'bg-destructive/10 text-destructive border-destructive/20' : 
        isUrgent ? 'bg-warning/10 text-warning border-warning/20' : 
        'bg-success/10 text-success border-success/20'}`}>
      
      {isOverdue || isUrgent ? (
        <AlertCircle className="w-4 h-4" />
      ) : (
        <CheckCircle2 className="w-4 h-4" />
      )}
      
      <span>
        Next Compliance: <strong>{summary.nextComplianceType}</strong> due {formatDate(summary.nextComplianceDue)}
        {summary.nextComplianceAmount && ` (${formatCurrency(summary.nextComplianceAmount)})`}
      </span>
      
      <span className="ml-2 px-2 py-0.5 rounded-full text-xs bg-background/50 border border-current">
        {isOverdue ? `${Math.abs(daysUntil)} days overdue` : 
         daysUntil === 0 ? 'Due today' : 
         `In ${daysUntil} days`}
      </span>
    </div>
  );
}
