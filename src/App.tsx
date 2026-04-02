import { useState, useMemo } from "react";
import { Calculator, BookOpen, ShoppingCart, Settings } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

import { ActivityTypeSelector } from "@/components/ActivityTypeSelector";
import { RevenueInput } from "@/components/RevenueInput";
import { FiscalOptions } from "@/components/FiscalOptions";
import { AchatsList } from "@/components/AchatsList";
import { TaxResults } from "@/components/TaxResults";
import { InfoPanel } from "@/components/InfoPanel";

import { calculerTaxes } from "@/lib/taxCalculations";
import type { ActivityType, Achat, RegimeFiscal } from "@/types/tax";

// ─── État initial ────────────────────────────────────────────────────────────

const DEFAULT_STATE = {
  chiffreAffaires: "",
  activite: "bnc_ssi" as ActivityType,
  regimeFiscal: "micro" as RegimeFiscal,
  beneficieACRE: false,
  achats: [] as Achat[],
};

// ─── Application ─────────────────────────────────────────────────────────────

export default function App() {
  const [chiffreAffaires, setChiffreAffaires] = useState(DEFAULT_STATE.chiffreAffaires);
  const [activite, setActivite] = useState<ActivityType>(DEFAULT_STATE.activite);
  const [regimeFiscal, setRegimeFiscal] = useState<RegimeFiscal>(DEFAULT_STATE.regimeFiscal);
  const [beneficieACRE, setBeneficieACRE] = useState(DEFAULT_STATE.beneficieACRE);
  const [achats, setAchats] = useState<Achat[]>(DEFAULT_STATE.achats);

  const ca = parseFloat(chiffreAffaires) || 0;
  const hasCA = ca > 0;

  const result = useMemo(() => {
    if (!hasCA) return null;
    return calculerTaxes(ca, activite, regimeFiscal, beneficieACRE, achats);
  }, [ca, activite, regimeFiscal, beneficieACRE, achats]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      {/* Header */}
      <header className="border-b bg-white/80 backdrop-blur-sm sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center gap-3">
          <div className="p-2 rounded-lg bg-primary text-primary-foreground">
            <Calculator className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-lg font-bold leading-none">Calculateur Auto-Entrepreneur</h1>
            <p className="text-xs text-muted-foreground">Taux 2026 — France</p>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_420px] gap-6">
          {/* Colonne gauche — Formulaire */}
          <div className="space-y-4">
            <Tabs defaultValue="calcul">
              <TabsList className="w-full">
                <TabsTrigger value="calcul" className="flex-1 gap-2">
                  <Calculator className="h-4 w-4" />
                  Calcul
                </TabsTrigger>
                <TabsTrigger value="achats" className="flex-1 gap-2">
                  <ShoppingCart className="h-4 w-4" />
                  Achats
                  {achats.length > 0 && (
                    <span className="ml-1 rounded-full bg-primary text-primary-foreground text-xs w-5 h-5 flex items-center justify-center">
                      {achats.length}
                    </span>
                  )}
                </TabsTrigger>
                <TabsTrigger value="options" className="flex-1 gap-2">
                  <Settings className="h-4 w-4" />
                  Options
                </TabsTrigger>
                <TabsTrigger value="info" className="flex-1 gap-2">
                  <BookOpen className="h-4 w-4" />
                  Infos
                </TabsTrigger>
              </TabsList>

              {/* Onglet Calcul */}
              <TabsContent value="calcul">
                <Card>
                  <CardHeader>
                    <CardTitle>Votre situation</CardTitle>
                    <CardDescription>
                      Renseignez votre chiffre d'affaires et votre type d'activité pour obtenir une
                      estimation de vos charges.
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <ActivityTypeSelector value={activite} onChange={setActivite} />
                    <Separator />
                    <RevenueInput
                      value={chiffreAffaires}
                      onChange={setChiffreAffaires}
                      activite={activite}
                    />
                  </CardContent>
                </Card>
              </TabsContent>

              {/* Onglet Achats */}
              <TabsContent value="achats">
                <Card>
                  <CardHeader>
                    <CardTitle>Achats professionnels</CardTitle>
                    <CardDescription>
                      Enregistrez vos dépenses professionnelles pour visualiser l'impact de la TVA.
                      En franchise de TVA, la TVA payée est un coût réel non récupérable.
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <AchatsList
                      achats={achats}
                      onChange={setAchats}
                      assujettieATVA={result?.assujettieATVA ?? false}
                    />
                  </CardContent>
                </Card>
              </TabsContent>

              {/* Onglet Options */}
              <TabsContent value="options">
                <Card>
                  <CardHeader>
                    <CardTitle>Options fiscales</CardTitle>
                    <CardDescription>
                      Configurez votre régime fiscal et vos aides pour affiner le calcul.
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <FiscalOptions
                      activite={activite}
                      regimeFiscal={regimeFiscal}
                      beneficieACRE={beneficieACRE}
                      onRegimeFiscalChange={setRegimeFiscal}
                      onACREChange={setBeneficieACRE}
                    />
                  </CardContent>
                </Card>
              </TabsContent>

              {/* Onglet Infos */}
              <TabsContent value="info">
                <InfoPanel />
              </TabsContent>
            </Tabs>
          </div>

          {/* Colonne droite — Résultats */}
          <div>
            {hasCA && result ? (
              <TaxResults result={result} beneficieACRE={beneficieACRE} />
            ) : (
              <Card className="h-full">
                <CardContent className="flex flex-col items-center justify-center h-full min-h-[300px] text-center gap-4 text-muted-foreground">
                  <div className="p-4 rounded-full bg-muted">
                    <Calculator className="h-8 w-8" />
                  </div>
                  <div>
                    <p className="font-medium text-foreground">Entrez votre CA pour commencer</p>
                    <p className="text-sm mt-1">
                      Les résultats s'afficheront ici dès que vous renseignerez votre chiffre
                      d'affaires.
                    </p>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </main>

      <footer className="border-t mt-12 py-6 text-center text-xs text-muted-foreground">
        <p>
          Calculateur basé sur les taux Urssaf 2026.{" "}
          <strong>À titre informatif uniquement</strong> — consultez un expert-comptable pour votre
          situation personnelle.
        </p>
      </footer>
    </div>
  );
}
