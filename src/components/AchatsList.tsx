import { useState } from "react";
import { Plus, Trash2, ShoppingBag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  CATEGORIE_ACHAT_LABELS,
  TVA_RATES,
  TVA_RATE_LABELS,
} from "@/lib/taxConstants";
import { calculerMontantTVA, calculerMontantTTC, formatEuro } from "@/lib/taxCalculations";
import type { Achat, TauxTVA, CategorieAchat } from "@/types/tax";

interface AchatsListProps {
  achats: Achat[];
  onChange: (achats: Achat[]) => void;
  assujettieATVA: boolean;
}

const DEFAULT_ACHAT = {
  description: "",
  montantHT: 0,
  tauxTVA: 20 as TauxTVA,
  dateAchat: new Date().toISOString().split("T")[0],
  categorie: "materiel" as CategorieAchat,
};

export function AchatsList({ achats, onChange, assujettieATVA }: AchatsListProps) {
  const [newAchat, setNewAchat] = useState({ ...DEFAULT_ACHAT });
  const [showForm, setShowForm] = useState(false);

  const totalHT = achats.reduce((s, a) => s + a.montantHT, 0);
  const totalTVA = achats.reduce((s, a) => s + calculerMontantTVA(a.montantHT, a.tauxTVA), 0);
  const totalTTC = achats.reduce((s, a) => s + calculerMontantTTC(a.montantHT, a.tauxTVA), 0);

  const handleAdd = () => {
    if (!newAchat.description || newAchat.montantHT <= 0) return;
    const achat: Achat = {
      ...newAchat,
      id: crypto.randomUUID(),
    };
    onChange([...achats, achat]);
    setNewAchat({ ...DEFAULT_ACHAT });
    setShowForm(false);
  };

  const handleDelete = (id: string) => {
    onChange(achats.filter((a) => a.id !== id));
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="font-semibold text-sm">Achats professionnels</h3>
          <p className="text-xs text-muted-foreground">
            {assujettieATVA
              ? "Vous êtes assujetti à la TVA — la TVA sur vos achats est récupérable."
              : "En franchise de TVA, vous ne récupérez pas la TVA sur vos achats."}
          </p>
        </div>
        <Button
          size="sm"
          variant="outline"
          onClick={() => setShowForm((v) => !v)}
        >
          <Plus className="h-4 w-4" />
          Ajouter
        </Button>
      </div>

      {/* Formulaire d'ajout */}
      {showForm && (
        <Card>
          <CardContent className="p-4 space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div className="col-span-2 space-y-1">
                <Label className="text-xs">Description</Label>
                <Input
                  placeholder="ex: Ordinateur portable"
                  value={newAchat.description}
                  onChange={(e) =>
                    setNewAchat((p) => ({ ...p, description: e.target.value }))
                  }
                />
              </div>

              <div className="space-y-1">
                <Label className="text-xs">Montant HT (€)</Label>
                <Input
                  type="number"
                  min="0"
                  step="0.01"
                  placeholder="0.00"
                  value={newAchat.montantHT || ""}
                  onChange={(e) =>
                    setNewAchat((p) => ({ ...p, montantHT: parseFloat(e.target.value) || 0 }))
                  }
                />
              </div>

              <div className="space-y-1">
                <Label className="text-xs">Taux TVA</Label>
                <Select
                  value={String(newAchat.tauxTVA)}
                  onValueChange={(v) =>
                    setNewAchat((p) => ({ ...p, tauxTVA: parseFloat(v) as TauxTVA }))
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {TVA_RATES.map((taux) => (
                      <SelectItem key={taux} value={String(taux)}>
                        {TVA_RATE_LABELS[taux]}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1">
                <Label className="text-xs">Catégorie</Label>
                <Select
                  value={newAchat.categorie}
                  onValueChange={(v) =>
                    setNewAchat((p) => ({ ...p, categorie: v as CategorieAchat }))
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(CATEGORIE_ACHAT_LABELS).map(([k, label]) => (
                      <SelectItem key={k} value={k}>
                        {label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1">
                <Label className="text-xs">Date d'achat</Label>
                <Input
                  type="date"
                  value={newAchat.dateAchat}
                  onChange={(e) =>
                    setNewAchat((p) => ({ ...p, dateAchat: e.target.value }))
                  }
                />
              </div>
            </div>

            {newAchat.montantHT > 0 && (
              <div className="text-xs text-muted-foreground bg-muted rounded p-2 flex gap-4">
                <span>HT : {formatEuro(newAchat.montantHT)}</span>
                <span>TVA : {formatEuro(calculerMontantTVA(newAchat.montantHT, newAchat.tauxTVA))}</span>
                <span className="font-medium text-foreground">
                  TTC : {formatEuro(calculerMontantTTC(newAchat.montantHT, newAchat.tauxTVA))}
                </span>
              </div>
            )}

            <div className="flex gap-2 justify-end">
              <Button size="sm" variant="ghost" onClick={() => setShowForm(false)}>
                Annuler
              </Button>
              <Button
                size="sm"
                onClick={handleAdd}
                disabled={!newAchat.description || newAchat.montantHT <= 0}
              >
                Ajouter
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Liste des achats */}
      {achats.length === 0 ? (
        <div className="text-center py-8 text-muted-foreground">
          <ShoppingBag className="h-8 w-8 mx-auto mb-2 opacity-40" />
          <p className="text-sm">Aucun achat enregistré</p>
        </div>
      ) : (
        <div className="space-y-2">
          {achats.map((achat) => (
            <div
              key={achat.id}
              className="flex items-center gap-3 rounded-md border p-3 text-sm"
            >
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-medium truncate">{achat.description}</span>
                  <Badge variant="outline" className="shrink-0 text-xs">
                    {CATEGORIE_ACHAT_LABELS[achat.categorie]}
                  </Badge>
                </div>
                <div className="text-xs text-muted-foreground mt-0.5 flex gap-3">
                  <span>HT : {formatEuro(achat.montantHT)}</span>
                  <span>TVA {achat.tauxTVA}% : {formatEuro(calculerMontantTVA(achat.montantHT, achat.tauxTVA))}</span>
                  <span>TTC : {formatEuro(calculerMontantTTC(achat.montantHT, achat.tauxTVA))}</span>
                </div>
              </div>
              <Button
                size="icon"
                variant="ghost"
                className="h-8 w-8 shrink-0 text-muted-foreground hover:text-destructive"
                onClick={() => handleDelete(achat.id)}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          ))}

          <Separator />

          {/* Totaux */}
          <div className="rounded-md bg-muted p-3 text-sm space-y-1">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Total HT</span>
              <span>{formatEuro(totalHT)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Total TVA</span>
              <span
                className={assujettieATVA ? "text-emerald-600 font-medium" : ""}
              >
                {formatEuro(totalTVA)}
                {assujettieATVA && " (récupérable)"}
              </span>
            </div>
            <Separator className="my-1" />
            <div className="flex justify-between font-semibold">
              <span>Total TTC</span>
              <span>{formatEuro(totalTTC)}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
