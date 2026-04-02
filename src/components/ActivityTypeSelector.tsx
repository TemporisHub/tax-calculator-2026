import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ACTIVITY_LABELS, TAUX_COTISATIONS, PLAFONDS_CA } from "@/lib/taxConstants";
import { formatPercent, formatEuro } from "@/lib/taxCalculations";
import type { ActivityType } from "@/types/tax";

interface ActivityTypeSelectorProps {
  value: ActivityType;
  onChange: (value: ActivityType) => void;
}

export function ActivityTypeSelector({ value, onChange }: ActivityTypeSelectorProps) {
  const activityTypes = Object.entries(ACTIVITY_LABELS) as [
    ActivityType,
    { label: string; description: string }
  ][];

  return (
    <div className="space-y-2">
      <Label htmlFor="activite">Type d'activité</Label>
      <Select value={value} onValueChange={(v) => onChange(v as ActivityType)}>
        <SelectTrigger id="activite">
          <SelectValue placeholder="Sélectionnez votre activité" />
        </SelectTrigger>
        <SelectContent>
          {activityTypes.map(([type, info]) => (
            <SelectItem key={type} value={type}>
              {info.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {value && (
        <div className="rounded-md bg-muted p-3 text-sm space-y-1">
          <p className="text-muted-foreground">{ACTIVITY_LABELS[value].description}</p>
          <div className="flex gap-4 mt-2 text-xs font-medium">
            <span>
              Cotisations sociales :{" "}
              <strong className="text-foreground">{formatPercent(TAUX_COTISATIONS[value])}</strong>
            </span>
            <span>
              Plafond CA :{" "}
              <strong className="text-foreground">{formatEuro(PLAFONDS_CA[value])}</strong>
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
