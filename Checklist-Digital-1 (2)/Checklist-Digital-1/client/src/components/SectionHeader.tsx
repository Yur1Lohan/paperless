import { cn } from "@/lib/utils";

interface SectionHeaderProps {
  title: string;
  icon?: React.ReactNode;
  className?: string;
}

export function SectionHeader({ title, icon, className }: SectionHeaderProps) {
  return (
    <div className={cn("flex items-center gap-3 pb-2 mb-4 border-b-2 border-primary/10", className)}>
      {icon && <div className="text-secondary">{icon}</div>}
      <h3 className="font-heading text-xl font-bold uppercase tracking-wide text-primary">
        {title}
      </h3>
    </div>
  );
}
