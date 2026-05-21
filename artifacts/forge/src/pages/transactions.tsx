import { useState } from "react";
import { useListTransactions, useListCategories, useBulkCategoriseTransactions } from "@workspace/api-client-react";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { formatCurrency, formatDate, cn } from "@/lib/utils";
import { Search, Filter, AlertCircle, ArrowUpRight, ArrowDownRight, MoreHorizontal } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";

export default function TransactionsPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [needsReviewFilter, setNeedsReviewFilter] = useState(false);
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());

  const { data: categories } = useListCategories();
  const { data: transactionsData, isLoading, refetch } = useListTransactions({
    search: searchTerm || undefined,
    type: typeFilter !== "all" ? typeFilter : undefined,
    needsReview: needsReviewFilter || undefined,
    limit: 50
  });

  const bulkCategorise = useBulkCategoriseTransactions();

  const handleSelectAll = (checked: boolean) => {
    if (checked && transactionsData) {
      setSelectedIds(new Set((transactionsData?.transactions || []).map(t => t.id)));
    } else {
      setSelectedIds(new Set());
    }
  };

  const handleSelectOne = (id: number, checked: boolean) => {
    const newSet = new Set(selectedIds);
    if (checked) newSet.add(id);
    else newSet.delete(id);
    setSelectedIds(newSet);
  };

  const handleBulkCategorise = (categoryId: number) => {
    if (selectedIds.size === 0) return;
    
    bulkCategorise.mutate({
      data: {
        transactionIds: Array.from(selectedIds),
        categoryId
      }
    }, {
      onSuccess: () => {
        setSelectedIds(new Set());
        refetch();
      }
    });
  };

  return (
    <div className="space-y-6 pb-10 flex flex-col h-[calc(100vh-100px)]">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold">Ledger</h1>
          <p className="text-muted-foreground mt-1">Review and categorise your transactions.</p>
        </div>
        
        <div className="flex items-center gap-2 bg-accent/50 p-1 rounded-lg">
          <Button 
            variant={!needsReviewFilter ? "secondary" : "ghost"} 
            size="sm" 
            onClick={() => setNeedsReviewFilter(false)}
            className="text-xs"
          >
            All Transactions
          </Button>
          <Button 
            variant={needsReviewFilter ? "secondary" : "ghost"} 
            size="sm" 
            onClick={() => setNeedsReviewFilter(true)}
            className="text-xs text-warning"
          >
            Needs Review
            <Badge variant="secondary" className="ml-2 bg-warning/20 text-warning hover:bg-warning/20">{transactionsData?.transactions.filter(t => t.needsReview).length || 0}</Badge>
          </Button>
        </div>
      </div>

      <Card className="flex-1 flex flex-col overflow-hidden border-border">
        <div className="p-4 border-b border-border flex flex-col sm:flex-row gap-4 justify-between items-center bg-accent/10">
          <div className="flex items-center gap-3 w-full sm:w-auto">
            <div className="relative w-full sm:w-64">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input 
                placeholder="Search narration or amount..." 
                className="pl-9 h-9 bg-background"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger className="w-32 h-9 bg-background">
                <SelectValue placeholder="Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="inflow">Inflow</SelectItem>
                <SelectItem value="outflow">Outflow</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {selectedIds.size > 0 && (
            <div className="flex items-center gap-3 animate-in fade-in slide-in-from-bottom-2">
              <span className="text-sm font-medium text-muted-foreground">
                {selectedIds.size} selected
              </span>
              <Select onValueChange={(val) => handleBulkCategorise(Number(val))}>
                <SelectTrigger className="h-9 w-40 border-primary text-primary">
                  <SelectValue placeholder="Categorise as..." />
                </SelectTrigger>
                <SelectContent>
                  {categories?.map(c => (
                    <SelectItem key={c.id} value={c.id.toString()}>{c.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}
        </div>

        <div className="flex-1 overflow-auto">
          <Table>
            <TableHeader className="bg-background sticky top-0 z-10">
              <TableRow className="hover:bg-transparent">
                <TableHead className="w-12 text-center">
                  <Checkbox 
                    checked={transactionsData?.transactions.length > 0 && selectedIds.size === (transactionsData?.transactions?.length || 0)}
                    onCheckedChange={handleSelectAll}
                  />
                </TableHead>
                <TableHead className="w-[120px]">Date</TableHead>
                <TableHead>Narration</TableHead>
                <TableHead>Category</TableHead>
                <TableHead className="text-right">Amount</TableHead>
                <TableHead className="w-12"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={6} className="h-32 text-center text-muted-foreground">
                    Loading transactions...
                  </TableCell>
                </TableRow>
              ) : transactionsData?.transactions.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="h-32 text-center text-muted-foreground">
                    No transactions found.
                  </TableCell>
                </TableRow>
              ) : (
                transactionsData?.transactions.map((t) => {
                  const isInflow = t.type === 'inflow';
                  const isFlagged = t.needsReview || (t.aiConfidence && t.aiConfidence < 85);
                  
                  return (
                    <TableRow 
                      key={t.id} 
                      className={cn(
                        "group", 
                        selectedIds.has(t.id) && "bg-primary/5",
                        isFlagged && "bg-warning/5 border-l-2 border-l-warning"
                      )}
                    >
                      <TableCell className="text-center">
                        <Checkbox 
                          checked={selectedIds.has(t.id)}
                          onCheckedChange={(c) => handleSelectOne(t.id, c as boolean)}
                        />
                      </TableCell>
                      <TableCell className="text-xs whitespace-nowrap text-muted-foreground">
                        {formatDate(t.transactionDate)}
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-col">
                          <span className="font-medium text-sm">{t.parsedName || t.rawNarration.substring(0, 30)}</span>
                          <span className="text-xs text-muted-foreground truncate max-w-md font-mono mt-0.5" title={t.rawNarration}>
                            {t.rawNarration}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge 
                          variant="outline" 
                          className={cn(
                            "font-normal",
                            !t.categoryName && "text-muted-foreground border-dashed",
                            isFlagged && "border-warning text-warning"
                          )}
                        >
                          {t.categoryName || "Uncategorised"}
                          {isFlagged && <AlertCircle className="w-3 h-3 ml-1.5" />}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <span className={cn(
                          "font-mono font-medium flex items-center justify-end gap-1.5",
                          isInflow ? "text-success" : "text-foreground"
                        )}>
                          {isInflow ? <ArrowDownRight className="w-3.5 h-3.5" /> : <ArrowUpRight className="w-3.5 h-3.5 text-muted-foreground" />}
                          {formatCurrency(t.amount)}
                        </span>
                      </TableCell>
                      <TableCell>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity">
                              <MoreHorizontal className="w-4 h-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem>Edit Category</DropdownMenuItem>
                            <DropdownMenuItem>Mark as Reviewed</DropdownMenuItem>
                            <DropdownMenuItem className="text-destructive">Flag Issue</DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </div>
        
        <div className="p-3 border-t border-border flex items-center justify-between text-xs text-muted-foreground bg-accent/20">
          <span>Showing {transactionsData?.transactions.length || 0} of {transactionsData?.total || 0} transactions</span>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" disabled>Previous</Button>
            <Button variant="outline" size="sm">Next</Button>
          </div>
        </div>
      </Card>
    </div>
  );
}
