import { cn } from "@/lib/utils";

interface ChecklistToggleProps {
  value: string | undefined;
  onChange: (val: "sim" | "nao" | "na") => void;
  label: string;
}

export function ChecklistToggle({ value, onChange, label }: ChecklistToggleProps) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between py-3 border-b border-border/50 gap-3">
      <span className="text-sm font-medium text-foreground pr-4 leading-tight">{label}</span>
      
      <div className="flex items-center bg-muted/50 p-1 rounded-lg shrink-0">
        <button
          type="button"
          onClick={() => onChange("sim")}
          data-state={value === "sim" ? "active" : "inactive"}
          className={cn(
            "checklist-toggle px-4 py-2 rounded-md text-sm font-semibold transition-all duration-200",
            "hover:bg-background/80",
            value === "sim" 
              ? "bg-green-600 text-white shadow-sm" 
              : "text-muted-foreground"
          )}
        >
          SIM
        </button>
        <button
          type="button"
          onClick={() => onChange("nao")}
          data-state={value === "nao" ? "active" : "inactive"}
          className={cn(
            "checklist-toggle px-4 py-2 rounded-md text-sm font-semibold transition-all duration-200",
            "hover:bg-background/80",
            value === "nao" 
              ? "bg-destructive text-white shadow-sm" 
              : "text-muted-foreground"
          )}
        >
          NÃO
        </button>
        <button
          type="button"
          onClick={() => onChange("na")}
          data-state={value === "na" ? "active" : "inactive"}
          className={cn(
            "checklist-toggle px-4 py-2 rounded-md text-sm font-semibold transition-all duration-200",
            "hover:bg-background/80",
            value === "na" 
              ? "bg-slate-500 text-white shadow-sm" 
              : "text-muted-foreground"
          )}
        >
          N/A
        </button>
      </div>
    </div>
  );
}
