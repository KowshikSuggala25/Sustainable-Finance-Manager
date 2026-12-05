import { Button } from "../components/ui/button";
import { TrendingUp, TrendingDown } from "lucide-react";

interface TransactionToggleProps {
  activeType: "all" | "income" | "expense";
  onTypeChange: (type: "all" | "income" | "expense") => void;
}

export const TransactionToggle = ({
  activeType,
  onTypeChange,
}: TransactionToggleProps) => {
  return (
    <div className="flex w-full items-center justify-between gap-1 p-1 bg-muted/20 rounded-lg border border-white/10 sm:w-auto sm:justify-start">
      <Button
        variant={activeType === "all" ? "default" : "ghost"}
        size="sm"
        onClick={() => onTypeChange("all")}
        className={`px-3 py-2 transition-all duration-200 sm:px-4 max-sm:h-11 ${
          activeType === "all"
            ? "gradient-primary glow-primary shadow-lg"
            : "text-muted-foreground hover:text-foreground"
        }`}
      >
        All
      </Button>

      <Button
        variant={activeType === "income" ? "default" : "ghost"}
        size="sm"
        aria-label="Income"
        onClick={() => onTypeChange("income")}
        className={`px-4 py-2 gap-2 transition-all duration-200 max-sm:h-11 max-sm:w-11 max-sm:px-0 ${
          activeType === "income"
            ? "gradient-success glow-success shadow-lg"
            : "text-muted-foreground hover:text-foreground"
        }`}
      >
        <TrendingUp className="w-4 h-4" />
        <span className="hidden sm:inline">Income</span>
      </Button>

      <Button
        variant={activeType === "expense" ? "default" : "ghost"}
        size="sm"
        aria-label="Expense"
        onClick={() => onTypeChange("expense")}
        className={`px-4 py-2 gap-2 transition-all duration-200 max-sm:h-11 max-sm:w-11 max-sm:px-0 ${
          activeType === "expense"
            ? "gradient-danger glow-danger shadow-lg"
            : "text-muted-foreground hover:text-foreground"
        }`}
      >
        <TrendingDown className="w-4 h-4" />
        <span className="hidden sm:inline">Expense</span>
      </Button>
    </div>
  );
};
