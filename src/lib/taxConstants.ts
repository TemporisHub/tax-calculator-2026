import type { ActivityType, TauxTVA, CategorieAchat } from "@/types/tax";

// ─── Taux de cotisations sociales 2026 (source : Urssaf) ─────────────────────

export const TAUX_COTISATIONS: Record<ActivityType, number> = {
  bic_vente: 0.123,     // Vente de marchandises : 12.3%
  bic_service: 0.212,   // Services BIC : 21.2%
  bnc_ssi: 0.256,       // Libéral non réglementé (SSI) : 25.6%
  bnc_cipav: 0.232,     // Libéral réglementé (Cipav) : 23.2%
};

// ─── ACRE : réduction de 50% pendant 12 premiers mois ────────────────────────

export const TAUX_ACRE_REDUCTION = 0.5; // 50% de réduction

// ─── Contribution à la Formation Professionnelle (CFP) ───────────────────────

export const TAUX_CFP: Record<ActivityType, number> = {
  bic_vente: 0.001,     // Commerçants : 0.1%
  bic_service: 0.003,   // Artisans : 0.3%
  bnc_ssi: 0.002,       // Libéraux : 0.2%
  bnc_cipav: 0.002,     // Libéraux : 0.2%
};

// ─── Versement libératoire de l'impôt sur le revenu ──────────────────────────

export const TAUX_VERSEMENT_LIBERATOIRE: Record<ActivityType, number> = {
  bic_vente: 0.01,      // Vente marchandises : 1.0%
  bic_service: 0.017,   // Services BIC : 1.7%
  bnc_ssi: 0.022,       // BNC : 2.2%
  bnc_cipav: 0.022,     // BNC : 2.2%
};

// ─── Abattement forfaitaire pour l'IR (si pas de versement libératoire) ───────

export const TAUX_ABATTEMENT: Record<ActivityType, number> = {
  bic_vente: 0.71,      // 71% pour vente marchandises
  bic_service: 0.50,    // 50% pour services BIC
  bnc_ssi: 0.34,        // 34% pour BNC
  bnc_cipav: 0.34,      // 34% pour BNC
};

// ─── Plafonds de chiffre d'affaires ──────────────────────────────────────────

export const PLAFONDS_CA: Record<ActivityType, number> = {
  bic_vente: 188_700,   // Vente marchandises / hébergement
  bic_service: 77_700,  // Services BIC
  bnc_ssi: 77_700,      // BNC
  bnc_cipav: 77_700,    // BNC Cipav
};

// ─── Seuils de franchise en base de TVA ──────────────────────────────────────

export const SEUILS_TVA: Record<ActivityType, { normal: number; tolerance: number }> = {
  bic_vente: { normal: 85_000, tolerance: 93_500 },
  bic_service: { normal: 37_500, tolerance: 41_250 },
  bnc_ssi: { normal: 37_500, tolerance: 41_250 },
  bnc_cipav: { normal: 37_500, tolerance: 41_250 },
};

// ─── Labels et descriptions ───────────────────────────────────────────────────

export const ACTIVITY_LABELS: Record<ActivityType, { label: string; description: string }> = {
  bic_vente: {
    label: "Vente de marchandises (BIC)",
    description:
      "Achat-revente de marchandises, fourniture de logement (hôtels, chambres d'hôtes…)",
  },
  bic_service: {
    label: "Prestations de services (BIC)",
    description:
      "Services commerciaux ou artisanaux : artisan, restauration, réparation, nettoyage…",
  },
  bnc_ssi: {
    label: "Professions libérales non réglementées (BNC/SSI)",
    description:
      "Consultant, graphiste, développeur, coach, traducteur… affiliés à la SSI",
  },
  bnc_cipav: {
    label: "Professions libérales réglementées (BNC/Cipav)",
    description:
      "Architecte, expert-comptable, avocat, médecin, kinésithérapeute… affiliés à la Cipav",
  },
};

export const CATEGORIE_ACHAT_LABELS: Record<CategorieAchat, string> = {
  materiel: "Matériel / Équipement",
  logiciel: "Logiciel / Abonnement SaaS",
  fournitures: "Fournitures de bureau",
  transport: "Transport / Déplacements",
  formation: "Formation professionnelle",
  communication: "Communication / Marketing",
  sous_traitance: "Sous-traitance",
  autre: "Autre",
};

export const TVA_RATES: TauxTVA[] = [0, 5.5, 10, 20];

export const TVA_RATE_LABELS: Record<TauxTVA, string> = {
  0: "0% (exonéré)",
  5.5: "5,5% (réduit)",
  10: "10% (intermédiaire)",
  20: "20% (normal)",
};
