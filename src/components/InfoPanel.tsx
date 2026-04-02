import { ExternalLink } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  TAUX_COTISATIONS,
  TAUX_ABATTEMENT,
  TAUX_VERSEMENT_LIBERATOIRE,
  PLAFONDS_CA,
  SEUILS_TVA,
  ACTIVITY_LABELS,
} from "@/lib/taxConstants";
import { formatPercent, formatEuro } from "@/lib/taxCalculations";
import type { ActivityType } from "@/types/tax";

const ALL_ACTIVITIES: ActivityType[] = ["bic_vente", "bic_service", "bnc_ssi", "bnc_cipav"];

function RateRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between text-sm py-1">
      <span className="text-muted-foreground">{label}</span>
      <span className="font-medium">{value}</span>
    </div>
  );
}

export function InfoPanel() {
  return (
    <div className="space-y-4">
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Taux 2026 par activité</CardTitle>
        </CardHeader>
        <CardContent className="pt-0 space-y-4">
          {ALL_ACTIVITIES.map((activite) => (
            <div key={activite}>
              <div className="flex items-center gap-2 mb-2">
                <span className="text-sm font-semibold">{ACTIVITY_LABELS[activite].label}</span>
              </div>
              <div className="space-y-0">
                <RateRow
                  label="Cotisations sociales"
                  value={formatPercent(TAUX_COTISATIONS[activite])}
                />
                <RateRow
                  label="Abattement IR"
                  value={formatPercent(TAUX_ABATTEMENT[activite])}
                />
                <RateRow
                  label="Versement libératoire"
                  value={formatPercent(TAUX_VERSEMENT_LIBERATOIRE[activite])}
                />
                <RateRow
                  label="Plafond CA"
                  value={formatEuro(PLAFONDS_CA[activite])}
                />
                <RateRow
                  label="Seuil TVA"
                  value={formatEuro(SEUILS_TVA[activite].normal)}
                />
              </div>
              <Separator className="mt-3" />
            </div>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Taux de TVA applicables</CardTitle>
        </CardHeader>
        <CardContent className="pt-0 space-y-2">
          {[
            { taux: "20%", label: "Taux normal", exemples: "La plupart des biens et services" },
            {
              taux: "10%",
              label: "Taux intermédiaire",
              exemples: "Restauration, travaux de rénovation, transports",
            },
            {
              taux: "5,5%",
              label: "Taux réduit",
              exemples: "Alimentation, livres, équipements pour handicapés",
            },
            { taux: "0%", label: "Exonéré", exemples: "Certaines opérations spécifiques" },
          ].map((item) => (
            <div key={item.taux} className="flex items-start gap-3 text-sm">
              <Badge variant="outline" className="shrink-0 w-10 justify-center">
                {item.taux}
              </Badge>
              <div>
                <p className="font-medium">{item.label}</p>
                <p className="text-xs text-muted-foreground">{item.exemples}</p>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Ressources officielles</CardTitle>
        </CardHeader>
        <CardContent className="pt-0 space-y-2">
          {[
            {
              label: "Urssaf — Auto-entrepreneur",
              url: "https://www.autoentrepreneur.urssaf.fr",
            },
            {
              label: "Impôts.gouv.fr",
              url: "https://www.impots.gouv.fr",
            },
            {
              label: "Service-public.fr — Micro-entreprise",
              url: "https://www.service-public.fr/professionnels-entreprises/vosdroits/F23267",
            },
          ].map((link) => (
            <a
              key={link.url}
              href={link.url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 text-sm text-primary hover:underline"
            >
              <ExternalLink className="h-3.5 w-3.5 shrink-0" />
              {link.label}
            </a>
          ))}
        </CardContent>
      </Card>

      <p className="text-xs text-muted-foreground text-center px-2">
        Données basées sur les taux 2026 (Urssaf). Cette application est fournie à titre
        indicatif — consultez un expert-comptable pour votre situation personnelle.
      </p>
    </div>
  );
}
