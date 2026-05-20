import { Link, useLocation } from "wouter";
import { LayoutDashboard, TrendingDown, ReceiptText, CalendarCheck, MessageSquareText, ShieldAlert } from "lucide-react";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/runway", label: "Runway & Scenarios", icon: TrendingDown },
  { href: "/transactions", label: "Ledger", icon: ReceiptText },
  { href: "/compliance", label: "Compliance", icon: CalendarCheck },
  { href: "/ask", label: "Ask Forge", icon: MessageSquareText },
];

export function Sidebar() {
  const [location] = useLocation();

  return (
    <div className="w-[230px] flex-shrink-0 h-full bg-sidebar border-r border-sidebar-border flex flex-col text-sidebar-foreground">
      <div className="p-6 flex items-center gap-3">
        <div className="w-8 h-8 rounded bg-primary flex items-center justify-center">
          <ShieldAlert className="w-5 h-5 text-white" />
        </div>
        <span className="font-display font-bold text-xl tracking-tight">Forge</span>
      </div>

      <div className="flex-1 px-4 space-y-1 mt-4">
        {NAV_ITEMS.map((item) => {
          const isActive = location === item.href;
          const Icon = item.icon;
          
          return (
            <Link 
              key={item.href} 
              href={item.href}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-colors",
                isActive 
                  ? "bg-sidebar-accent text-sidebar-primary" 
                  : "text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-foreground"
              )}
            >
              <Icon className="w-4 h-4" />
              {item.label}
            </Link>
          );
        })}
      </div>

      <div className="p-4 border-t border-sidebar-border">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-sidebar-accent flex items-center justify-center text-xs font-medium">
            JD
          </div>
          <div className="flex flex-col">
            <span className="text-sm font-medium">Founder</span>
            <span className="text-xs text-sidebar-foreground/50">Acme Corp</span>
          </div>
        </div>
      </div>
    </div>
  );
}
