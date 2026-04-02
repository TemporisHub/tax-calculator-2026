import type { ActivityType, Achat, TaxCalculationResult, Alerte, RegimeFiscal } from "@/types/tax";
import {
  TAUX_COTISATIONS,
  TAUX_ACRE_REDUCTION,
  TAUX_CFP,
  TAUX_VERSEMENT_LIBERATOIRE,
  TAUX_ABATTEMENT,
  PLAFONDS_CA,
  SEUILS_TVA,
} from "@/lib/taxConstants";

// ─── Calcul principal ─────────────────────────────────────────────────────────

export function calculerTaxes(
  chiffreAffaires: number,
  activite: ActivityType,
  regimeFiscal: RegimeFiscal,
  beneficieACRE: boolean,
  achats: Achat[]
): TaxCalculationResult {
  const alertes: Alerte[] = [];

  // Cotisations sociales
  const tauxCotisations = TAUX_COTISATIONS[activite];
  const cotisationsSociales = chiffreAffaires * tauxCotisations;
  const tauxCotisationsAvecACRE = tauxCotisations * (1 - TAUX_ACRE_REDUCTION);
  const cotisationsAvecACRE = chiffreAffaires * tauxCotisationsAvecACRE;

  // Contribution à la formation professionnelle
  const tauxCFP = TAUX_CFP[activite];
  const cfp = chiffreAffaires * tauxCFP;

  // Abattement et revenu imposable
  const tauxAbattement = TAUX_ABATTEMENT[activite];
  const abattementForfaitaire = chiffreAffaires * tauxAbattement;
  const revenuImposable = chiffreAffaires - abattementForfaitaire;

  // Versement libératoire (optionnel)
  let versementLiberatoire: number | undefined;
  let tauxVersementLiberatoire: number | undefined;
  if (regimeFiscal === "versement_liberatoire") {
    tauxVersementLiberatoire = TAUX_VERSEMENT_LIBERATOIRE[activite];
    versementLiberatoire = chiffreAffaires * tauxVersementLiberatoire;
  }

  // TVA sur les achats (récupérable si assujetti à TVA)
  const seuilsTVA = SEUILS_TVA[activite];
  const assujettieATVA = chiffreAffaires > seuilsTVA.normal;
  const tvaSurAchats = calculerTVASurAchats(achats);

  // Plafond CA
  const plafondCA = PLAFONDS_CA[activite];
  const pourcentagePlafond = (chiffreAffaires / plafondCA) * 100;

  // Construction des alertes
  alertes.push(...genererAlertes(chiffreAffaires, activite, assujettieATVA, seuilsTVA, plafondCA));

  // Totaux
  const cotisationsEffectives = beneficieACRE ? cotisationsAvecACRE : cotisationsSociales;
  const totalCharges =
    cotisationsEffectives +
    cfp +
    (versementLiberatoire ?? 0);

  const revenuNet = chiffreAffaires - totalCharges;
  const revenuNetAvecACRE = chiffreAffaires - (cotisationsAvecACRE + cfp + (versementLiberatoire ?? 0));

  return {
    chiffreAffaires,
    activite,
    cotisationsSociales,
    tauxCotisations,
    cotisationsAvecACRE,
    tauxACRE: tauxCotisationsAvecACRE,
    cfp,
    tauxCFP,
    abattementForfaitaire,
    tauxAbattement,
    revenuImposable,
    versementLiberatoire,
    tauxVersementLiberatoire,
    assujettieATVA,
    seuilTVA: seuilsTVA.normal,
    seuilTVATolerance: seuilsTVA.tolerance,
    tvaSurAchats,
    totalCharges,
    revenuNet,
    revenuNetAvecACRE,
    alertes,
    plafondCA,
    pourcentagePlafond,
  };
}

// ─── Calcul de la TVA sur les achats ─────────────────────────────────────────

export function calculerTVASurAchats(achats: Achat[]): number {
  return achats.reduce((total, achat) => {
    const montantTVA = achat.montantHT * (achat.tauxTVA / 100);
    return total + montantTVA;
  }, 0);
}

export function calculerMontantTTC(montantHT: number, tauxTVA: number): number {
  return montantHT * (1 + tauxTVA / 100);
}

export function calculerMontantTVA(montantHT: number, tauxTVA: number): number {
  return montantHT * (tauxTVA / 100);
}

// ─── Génération des alertes ───────────────────────────────────────────────────

function genererAlertes(
  ca: number,
  _activite: ActivityType,
  assujettieATVA: boolean,
  seuilsTVA: { normal: number; tolerance: number },
  plafondCA: number
): Alerte[] {
  const alertes: Alerte[] = [];

  // Dépassement du plafond CA
  if (ca > plafondCA) {
    alertes.push({
      type: "error",
      message: `Votre CA de ${formatEuro(ca)} dépasse le plafond autorisé de ${formatEuro(plafondCA)}. Vous devez basculer vers un autre régime (EURL, SASU…).`,
    });
  } else if (ca > plafondCA * 0.9) {
    alertes.push({
      type: "warning",
      message: `Attention : vous approchez du plafond de CA (${formatEuro(plafondCA)}). Vous êtes à ${Math.round((ca / plafondCA) * 100)}%.`,
    });
  }

  // TVA
  if (assujettieATVA) {
    alertes.push({
      type: "error",
      message: `Votre CA dépasse le seuil de franchise en base de TVA (${formatEuro(seuilsTVA.normal)}). Vous devez facturer la TVA à vos clients et la déclarer.`,
    });
  } else if (ca > seuilsTVA.normal * 0.9) {
    alertes.push({
      type: "warning",
      message: `Vous approchez du seuil de TVA (${formatEuro(seuilsTVA.normal)}). Seuil de tolérance : ${formatEuro(seuilsTVA.tolerance)}.`,
    });
  } else {
    alertes.push({
      type: "info",
      message: `Franchise en base de TVA active. Vous n'avez pas à facturer la TVA (seuil : ${formatEuro(seuilsTVA.normal)}).`,
    });
  }

  // ACRE info
  alertes.push({
    type: "info",
    message:
      "ACRE : si vous êtes en première année d'activité, vous pouvez bénéficier de 50% de réduction sur vos cotisations sociales.",
  });

  return alertes;
}

// ─── Utilitaires de formatage ─────────────────────────────────────────────────

export function formatEuro(montant: number): string {
  return new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency: "EUR",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(montant);
}

export function formatPercent(taux: number): string {
  return new Intl.NumberFormat("fr-FR", {
    style: "percent",
    minimumFractionDigits: 1,
    maximumFractionDigits: 2,
  }).format(taux);
}
