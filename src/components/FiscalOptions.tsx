import { Info } from "lucide-react";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
  TooltipProvider,
} from "@/components/ui/tooltip";
import { TAUX_VERSEMENT_LIBERATOIRE, TAUX_ABATTEMENT } from "@/lib/taxConstants";
import { formatPercent } from "@/lib/taxCalculations";
import type { ActivityType, RegimeFiscal } from "@/types/tax";

interface FiscalOptionsProps {
  activite: ActivityType;
  regimeFiscal: RegimeFiscal;
  beneficieACRE: boolean;
  onRegimeFiscalChange: (regime: RegimeFiscal) => void;
  onACREChange: (value: boolean) => void;
}

export function FiscalOptions({
  activite,
  regimeFiscal,
  beneficieACRE,
  onRegimeFiscalChange,
  onACREChange,
}: FiscalOptionsProps) {
  const tauxVL = TAUX_VERSEMENT_LIBERATOIRE[activite];
  const tauxAbattement = TAUX_ABATTEMENT[activite];
  const isVL = regimeFiscal === "versement_liberatoire";

  return (
    <TooltipProvider>
      <div className="space-y-4">
        {/* Versement libératoire */}
        <div className="flex items-center justify-between rounded-lg border p-4">
          <div className="space-y-0.5">
            <div className="flex items-center gap-1.5">
              <Label htmlFor="vl" className="text-sm font-medium cursor-pointer">
                Versement libératoire de l'IR
              </Label>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Info className="h-3.5 w-3.5 text-muted-foreground cursor-help" />
                </TooltipTrigger>
                <TooltipContent className="max-w-xs">
                  <p>
                    Payez votre impôt sur le revenu en même temps que vos cotisations
                    sociales, au taux de {formatPercent(tauxVL)} du CA. Idéal si votre
                    tranche marginale d'imposition est élevée. Réservé aux foyers dont le
                    revenu fiscal de référence N-2 ne dépasse pas 28 797 € par part.
                  </p>
                </TooltipContent>
              </Tooltip>
            </div>
            <p className="text-xs text-muted-foreground">
              {isVL
                ? `Taux appliqué : ${formatPercent(tauxVL)} du CA`
                : `Abattement forfaitaire : ${formatPercent(tauxAbattement)} → revenu imposable au barème`}
            </p>
          </div>
          <Switch
            id="vl"
            checked={isVL}
            onCheckedChange={(checked) =>
              onRegimeFiscalChange(checked ? "versement_liberatoire" : "micro")
            }
          />
        </div>

        {/* ACRE */}
        <div className="flex items-center justify-between rounded-lg border p-4">
          <div className="space-y-0.5">
            <div className="flex items-center gap-1.5">
              <Label htmlFor="acre" className="text-sm font-medium cursor-pointer">
                Bénéficier de l'ACRE
              </Label>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Info className="h-3.5 w-3.5 text-muted-foreground cursor-help" />
                </TooltipTrigger>
                <TooltipContent className="max-w-xs">
                  <p>
                    L'Aide aux Créateurs et Repreneurs d'Entreprise (ACRE) permet de
                    bénéficier d'une réduction de 50% sur les cotisations sociales pendant
                    les 12 premiers mois d'activité. Demande à faire à l'Urssaf lors de la
                    création.
                  </p>
                </TooltipContent>
              </Tooltip>
            </div>
            <p className="text-xs text-muted-foreground">
              Réduction de 50% sur les cotisations sociales (12 premiers mois)
            </p>
          </div>
          <Switch
            id="acre"
            checked={beneficieACRE}
            onCheckedChange={onACREChange}
          />
        </div>
      </div>
    </TooltipProvider>
  );
}
