import { AlertCircle, AlertTriangle, Info, TrendingDown, TrendingUp, Percent } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { formatEuro, formatPercent } from "@/lib/taxCalculations";
import type { TaxCalculationResult } from "@/types/tax";

interface TaxResultsProps {
  result: TaxCalculationResult;
  beneficieACRE: boolean;
}

// ─── Ligne de détail ──────────────────────────────────────────────────────────

function DetailRow({
  label,
  value,
  sub,
  highlight = false,
  negative = false,
}: {
  label: string;
  value: string;
  sub?: string;
  highlight?: boolean;
  negative?: boolean;
}) {
  return (
    <div className={`flex items-center justify-between py-2 ${highlight ? "font-semibold" : ""}`}>
      <div>
        <span className={highlight ? "text-foreground" : "text-muted-foreground"}>{label}</span>
        {sub && <p className="text-xs text-muted-foreground">{sub}</p>}
      </div>
      <span className={negative ? "text-red-600" : highlight ? "text-foreground" : ""}>
        {negative ? "- " : ""}{value}
      </span>
    </div>
  );
}

// ─── Composant principal ─────────────────────────────────────────────────────

export function TaxResults({ result, beneficieACRE }: TaxResultsProps) {
  const cotisations = beneficieACRE ? result.cotisationsAvecACRE : result.cotisationsSociales;
  const tauxEffectif = beneficieACRE ? result.tauxACRE : result.tauxCotisations;

  return (
    <div className="space-y-4">
      {/* Alertes */}
      {result.alertes.map((alerte, i) => {
        const variant =
          alerte.type === "error"
            ? "destructive"
            : alerte.type === "warning"
            ? "warning"
            : "info";
        const Icon =
          alerte.type === "error"
            ? AlertCircle
            : alerte.type === "warning"
            ? AlertTriangle
            : Info;
        return (
          <Alert key={i} variant={variant}>
            <Icon className="h-4 w-4" />
            <AlertDescription>{alerte.message}</AlertDescription>
          </Alert>
        );
      })}

      {/* Résumé chiffres clés */}
      <div className="grid grid-cols-2 gap-3">
        <Card className="border-2 border-primary/20 bg-primary/5">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-1">
              <TrendingUp className="h-4 w-4 text-primary" />
              <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                CA Annuel
              </span>
            </div>
            <p className="text-2xl font-bold text-primary">
              {formatEuro(result.chiffreAffaires)}
            </p>
          </CardContent>
        </Card>

        <Card className="border-2 border-emerald-200 bg-emerald-50">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-1">
              <TrendingDown className="h-4 w-4 text-emerald-600" />
              <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                Revenu Net
              </span>
            </div>
            <p className="text-2xl font-bold text-emerald-700">
              {formatEuro(result.revenuNet)}
            </p>
            {beneficieACRE && (
              <p className="text-xs text-emerald-600 mt-1">
                Avec ACRE : {formatEuro(result.revenuNetAvecACRE)}
              </p>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Détail des cotisations */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <Percent className="h-4 w-4" />
            Cotisations sociales
            {beneficieACRE && (
              <Badge variant="success" className="ml-2">ACRE actif</Badge>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-1 pt-0">
          <DetailRow
            label={`Taux de cotisations`}
            value={formatPercent(tauxEffectif)}
            sub={
              beneficieACRE
                ? `Taux réduit ACRE (50% de ${formatPercent(result.tauxCotisations)})`
                : `Taux normal pour cette activité`
            }
          />
          <DetailRow
            label="Cotisations sociales"
            value={formatEuro(cotisations)}
            negative
          />
          <DetailRow
            label="Formation professionnelle (CFP)"
            value={formatEuro(result.cfp)}
            sub={`${formatPercent(result.tauxCFP)} du CA`}
            negative
          />
        </CardContent>
      </Card>

      {/* Impôt sur le revenu */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Impôt sur le revenu</CardTitle>
        </CardHeader>
        <CardContent className="space-y-1 pt-0">
          {result.versementLiberatoire !== undefined ? (
            <>
              <DetailRow
                label="Versement libératoire"
                value={formatEuro(result.versementLiberatoire)}
                sub={`${formatPercent(result.tauxVersementLiberatoire!)} du CA — impôt soldé à la source`}
                negative
              />
              <div className="rounded bg-blue-50 border border-blue-100 p-2 text-xs text-blue-800 mt-2">
                Le versement libératoire solde définitivement votre impôt sur le revenu sur ce CA.
              </div>
            </>
          ) : (
            <>
              <DetailRow
                label="Abattement forfaitaire"
                value={formatEuro(result.abattementForfaitaire)}
                sub={`${formatPercent(result.tauxAbattement)} du CA`}
              />
              <DetailRow
                label="Revenu imposable"
                value={formatEuro(result.revenuImposable)}
                sub="Soumis au barème progressif de l'IR"
                highlight
              />
              <div className="rounded bg-amber-50 border border-amber-100 p-2 text-xs text-amber-800 mt-2">
                Le revenu imposable s'ajoute aux autres revenus du foyer. L'impôt dépend de votre
                tranche marginale d'imposition (0%, 11%, 30%, 41%, 45%).
              </div>
            </>
          )}
        </CardContent>
      </Card>

      {/* TVA */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center justify-between">
            TVA
            <Badge variant={result.assujettieATVA ? "destructive" : "success"}>
              {result.assujettieATVA ? "Assujetti" : "Franchise en base"}
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 pt-0">
          <DetailRow
            label="Seuil de franchise"
            value={formatEuro(result.seuilTVA)}
            sub={`Tolérance jusqu'à ${formatEuro(result.seuilTVATolerance)}`}
          />
          {result.assujettieATVA ? (
            <div className="rounded bg-red-50 border border-red-100 p-2 text-xs text-red-800">
              Vous devez facturer la TVA à vos clients (20%, 10%, 5.5%) et la reverser à l'État.
              La TVA sur vos achats est récupérable.
            </div>
          ) : (
            <>
              <div className="rounded bg-green-50 border border-green-100 p-2 text-xs text-green-800">
                Franchise en base de TVA : mention obligatoire sur vos factures —{" "}
                <em>"TVA non applicable, art. 293B du CGI"</em>
              </div>
              {result.tvaSurAchats > 0 && (
                <DetailRow
                  label="TVA payée sur vos achats"
                  value={formatEuro(result.tvaSurAchats)}
                  sub="Non récupérable en franchise de TVA — c'est un coût réel"
                  negative
                />
              )}
            </>
          )}
        </CardContent>
      </Card>

      {/* Récapitulatif */}
      <Card className="border-2">
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Récapitulatif annuel</CardTitle>
        </CardHeader>
        <CardContent className="pt-0">
          <div className="space-y-1">
            <DetailRow
              label="Chiffre d'affaires"
              value={formatEuro(result.chiffreAffaires)}
              highlight
            />
            <Separator className="my-1" />
            <DetailRow
              label="Cotisations sociales"
              value={formatEuro(cotisations)}
              negative
            />
            <DetailRow
              label="Formation professionnelle"
              value={formatEuro(result.cfp)}
              negative
            />
            {result.versementLiberatoire !== undefined && (
              <DetailRow
                label="Versement libératoire (IR)"
                value={formatEuro(result.versementLiberatoire)}
                negative
              />
            )}
            {!result.assujettieATVA && result.tvaSurAchats > 0 && (
              <DetailRow
                label="TVA sur achats (non récupérable)"
                value={formatEuro(result.tvaSurAchats)}
                negative
              />
            )}
            <Separator className="my-2" />
            <DetailRow
              label="Revenu net estimé"
              value={formatEuro(result.revenuNet)}
              highlight
            />
            {!result.versementLiberatoire && (
              <p className="text-xs text-muted-foreground mt-1">
                * Hors impôt sur le revenu (selon votre tranche d'imposition).
              </p>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
