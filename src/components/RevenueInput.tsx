import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { formatEuro } from "@/lib/taxCalculations";
import { PLAFONDS_CA } from "@/lib/taxConstants";
import type { ActivityType } from "@/types/tax";
import { cn } from "@/lib/utils";

interface RevenueInputProps {
  value: string;
  onChange: (value: string) => void;
  activite: ActivityType;
}

export function RevenueInput({ value, onChange, activite }: RevenueInputProps) {
  const ca = parseFloat(value) || 0;
  const plafond = PLAFONDS_CA[activite];
  const pourcentage = plafond > 0 ? (ca / plafond) * 100 : 0;

  const getProgressColor = () => {
    if (pourcentage >= 100) return "bg-red-500";
    if (pourcentage >= 90) return "bg-amber-500";
    if (pourcentage >= 75) return "bg-yellow-400";
    return "bg-emerald-500";
  };

  const getBadgeVariant = (): "success" | "warning" | "destructive" | "default" => {
    if (pourcentage >= 100) return "destructive";
    if (pourcentage >= 90) return "warning";
    return "success";
  };

  return (
    <div className="space-y-3">
      <Label htmlFor="ca">Chiffre d'affaires annuel (HT)</Label>
      <div className="relative">
        <Input
          id="ca"
          type="number"
          min="0"
          step="100"
          placeholder="0"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="pr-10 text-lg font-semibold"
        />
        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground font-medium">
          €
        </span>
      </div>

      {ca > 0 && (
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">
              Plafond légal : {formatEuro(plafond)}
            </span>
            <Badge variant={getBadgeVariant()}>
              {Math.min(pourcentage, 100).toFixed(1)}% du plafond
            </Badge>
          </div>

          <div className="h-2 w-full rounded-full bg-muted overflow-hidden">
            <div
              className={cn("h-full rounded-full transition-all duration-500", getProgressColor())}
              style={{ width: `${Math.min(pourcentage, 100)}%` }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
