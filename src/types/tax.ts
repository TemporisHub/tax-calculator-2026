// ─── Types de l'activité ──────────────────────────────────────────────────────

export type ActivityType =
  | "bic_vente"       // Vente de marchandises, fourniture de logement
  | "bic_service"     // Prestations de services commerciales/artisanales
  | "bnc_ssi"         // Professions libérales non réglementées (SSI)
  | "bnc_cipav";      // Professions libérales réglementées (Cipav)

export type RegimeFiscal = "micro" | "versement_liberatoire";

// ─── Achat / Déduction ───────────────────────────────────────────────────────

export interface Achat {
  id: string;
  description: string;
  montantHT: number;
  tauxTVA: TauxTVA;  // 0, 5.5, 10, 20
  dateAchat: string;
  categorie: CategorieAchat;
}

export type TauxTVA = 0 | 5.5 | 10 | 20;

export type CategorieAchat =
  | "materiel"
  | "logiciel"
  | "fournitures"
  | "transport"
  | "formation"
  | "communication"
  | "sous_traitance"
  | "autre";

// ─── Résultats du calcul ─────────────────────────────────────────────────────

export interface TaxCalculationResult {
  // Informations générales
  chiffreAffaires: number;
  activite: ActivityType;

  // Cotisations sociales
  cotisationsSociales: number;
  tauxCotisations: number;
  cotisationsAvecACRE: number;
  tauxACRE: number;

  // Contribution à la formation professionnelle
  cfp: number;
  tauxCFP: number;

  // Impôt sur le revenu
  abattementForfaitaire: number;
  tauxAbattement: number;
  revenuImposable: number;
  versementLiberatoire?: number;
  tauxVersementLiberatoire?: number;

  // TVA
  assujettieATVA: boolean;
  seuilTVA: number;
  seuilTVATolerance: number;
  tvaSurAchats: number;

  // Totaux
  totalCharges: number;
  revenuNet: number;
  revenuNetAvecACRE: number;

  // Alertes et informations
  alertes: Alerte[];

  // Plafond CA
  plafondCA: number;
  pourcentagePlafond: number;
}

export interface Alerte {
  type: "warning" | "error" | "info";
  message: string;
}

// ─── Paramètres du formulaire ─────────────────────────────────────────────────

export interface FormState {
  chiffreAffaires: string;
  activite: ActivityType;
  regimeFiscal: RegimeFiscal;
  beneficieACRE: boolean;
  achats: Achat[];
}
