import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import {
  adminListPaymentOptions,
  savePaymentOption,
  deletePaymentOption,
  PAYMENT_KINDS,
  type PaymentKind,
  type PaymentOption,
} from "@/lib/payments.functions";

type Draft = Omit<PaymentOption, "id" | "amount"> & { id?: string; amount: string };

const PRESETS: Record<PaymentKind, { fr: string; en: string }> = {
  international_registration: {
    fr: "Les pièces produites ne figurent dans aucun serveur international de référence (bases ICOM-UNESCO, registre international des biens culturels). Cette démarche permet d'inscrire la collection et d'obtenir un numéro d'enregistrement opposable.",
    en: "The documents produced are not recorded in any international reference server (ICOM-UNESCO databases, international register of cultural property). This procedure registers the collection and provides an enforceable registration number.",
  },
  collector_card: {
    fr: "Le titulaire ne dispose pas de carte de collectionneur reconnue. Cette démarche permet d'obtenir la carte de collectionneur ICOM-UNESCO nécessaire à toute détention et transaction légale.",
    en: "The holder has no recognised collector card. This procedure provides the ICOM-UNESCO collector card required for any lawful holding and transaction.",
  },
  expertise: {
    fr: "Expertise contradictoire des objets par les experts agréés du comité national afin d'en établir l'authenticité, la datation et la provenance.",
    en: "Independent examination of the objects by the national committee's accredited experts to establish authenticity, dating and provenance.",
  },
  export_certificate: {
    fr: "Constitution du dossier de certificat d'exportation des biens culturels auprès des autorités compétentes.",
    en: "Preparation of the cultural property export certificate file with the competent authorities.",
  },
  other: { fr: "", en: "" },
};

const empty = (ref = ""): Draft => ({
  reference_key: ref,
  kind: "international_registration",
  label_fr: PAYMENT_KINDS.international_registration.fr,
  label_en: PAYMENT_KINDS.international_registration.en,
  description_fr: PRESETS.international_registration.fr,
  description_en: PRESETS.international_registration.en,
  amount: "",
  currency: "USD",
  payment_url: "",
  active: true,
  show_amount: true,
  sort_order: 0,
});

const field = "mt-2 w-full border border-foreground px-3 py-2 bg-background text-sm outline-none focus:border-accent";

export function PaymentsTab() {
  const list = useServerFn(adminListPaymentOptions);
  const save = useServerFn(savePaymentOption);
  const del = useServerFn(deletePaymentOption);
  const qc = useQueryClient();
  const { data = [], isLoading } = useQuery({ queryKey: ["admin-payments"], queryFn: () => list() });
  const [editing, setEditing] = useState<Draft | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const refresh = () => qc.invalidateQueries({ queryKey: ["admin-payments"] });

  const saveMut = useMutation({
    mutationFn: (d: Draft) =>
      save({
        data: {
          ...d,
          amount: d.amount.trim() === "" ? null : Number(d.amount.replace(",", ".")),
          label_en: d.label_en || null,
          description_fr: d.description_fr || null,
          description_en: d.description_en || null,
        },
      }),
    onSuccess: () => {
      setEditing(null);
      setErr(null);
      refresh();
    },
    onError: (e: Error) => setErr(e.message),
  });

  const set = <K extends keyof Draft>(k: K, v: Draft[K]) => setEditing((p) => (p ? { ...p, [k]: v } : p));
  const changeKind = (k: PaymentKind) =>
    setEditing((p) =>
      p
        ? {
            ...p,
            kind: k,
            label_fr: k === "other" ? p.label_fr : PAYMENT_KINDS[k].fr,
            label_en: k === "other" ? p.label_en : PAYMENT_KINDS[k].en,
            description_fr: PRESETS[k].fr || p.description_fr,
            description_en: PRESETS[k].en || p.description_en,
          }
        : p,
    );

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <p className="text-sm text-muted-foreground max-w-2xl">
          Créez un lien de paiement dans SasPay (app.saspay.me), puis collez-le ici en l'associant au code de
          recherche d'un document. Le bouton « Payer » apparaîtra sous le résultat de la vérification.
        </p>
        <button
          onClick={() => setEditing(empty())}
          className="px-4 py-2 bg-foreground text-background uppercase tracking-wider text-xs hover:bg-accent"
        >
          + Nouveau paiement
        </button>
      </div>

      {isLoading ? (
        <p className="mt-6 text-sm text-muted-foreground">Chargement…</p>
      ) : data.length === 0 ? (
        <p className="mt-6 text-sm text-muted-foreground">Aucun paiement configuré.</p>
      ) : (
        <div className="mt-6 overflow-x-auto">
          <table className="w-full text-sm border border-border">
            <thead className="bg-muted">
              <tr>
                {["Code", "Service", "Montant", "Statut", ""].map((h) => (
                  <th key={h} className="text-left px-3 py-2 eyebrow">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {data.map((o) => (
                <tr key={o.id} className="border-t border-border">
                  <td className="px-3 py-3 font-mono">{o.reference_key}</td>
                  <td className="px-3 py-3">{o.label_fr}</td>
                  <td className="px-3 py-3 font-mono">{o.amount != null ? `${o.amount} ${o.currency}` : "—"}</td>
                  <td className="px-3 py-3">{o.active ? "Visible" : "Masqué"}</td>
                  <td className="px-3 py-3">
                    <div className="flex gap-2">
                      <button
                        onClick={() => setEditing({ ...o, amount: o.amount != null ? String(o.amount) : "" })}
                        className="text-xs uppercase tracking-wider hover:text-accent"
                      >
                        Éditer
                      </button>
                      <button
                        onClick={async () => {
                          if (!confirm("Supprimer ce paiement ?")) return;
                          await del({ data: { id: o.id } });
                          refresh();
                        }}
                        className="text-xs uppercase tracking-wider text-muted-foreground hover:text-accent"
                      >
                        Suppr.
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {editing && (
        <div className="fixed inset-0 z-50 bg-black/70 overflow-y-auto" onClick={() => setEditing(null)}>
          <div className="min-h-full flex items-start justify-center p-6">
            <form
              onClick={(e) => e.stopPropagation()}
              onSubmit={(e) => {
                e.preventDefault();
                saveMut.mutate(editing);
              }}
              className="bg-background border border-foreground w-full max-w-2xl my-8 p-6 space-y-4"
            >
              <h3 className="text-lg">{editing.id ? "Modifier le paiement" : "Nouveau paiement"}</h3>
              <label className="block">
                <span className="eyebrow">Code du document (tel que tapé dans la recherche)</span>
                <input required value={editing.reference_key} onChange={(e) => set("reference_key", e.target.value)} className={field} placeholder="ex. 24170564 ou 09-35-00489" />
              </label>
              <label className="block">
                <span className="eyebrow">Type de démarche</span>
                <select value={editing.kind} onChange={(e) => changeKind(e.target.value as PaymentKind)} className={field}>
                  {Object.entries(PAYMENT_KINDS).map(([k, v]) => (
                    <option key={k} value={k}>{v.fr}</option>
                  ))}
                </select>
              </label>
              <div className="grid sm:grid-cols-2 gap-4">
                <label className="block"><span className="eyebrow">Intitulé FR</span>
                  <input required value={editing.label_fr} onChange={(e) => set("label_fr", e.target.value)} className={field} /></label>
                <label className="block"><span className="eyebrow">Intitulé EN</span>
                  <input value={editing.label_en ?? ""} onChange={(e) => set("label_en", e.target.value)} className={field} /></label>
              </div>
              <label className="block"><span className="eyebrow">Description FR</span>
                <textarea rows={3} value={editing.description_fr ?? ""} onChange={(e) => set("description_fr", e.target.value)} className={field} /></label>
              <label className="block"><span className="eyebrow">Description EN</span>
                <textarea rows={3} value={editing.description_en ?? ""} onChange={(e) => set("description_en", e.target.value)} className={field} /></label>
              <div className="grid sm:grid-cols-3 gap-4">
                <label className="block"><span className="eyebrow">Montant</span>
                  <input inputMode="decimal" value={editing.amount} onChange={(e) => set("amount", e.target.value)} className={field} placeholder="ex. 250" /></label>
                <label className="block"><span className="eyebrow">Devise</span>
                  <select value={editing.currency} onChange={(e) => set("currency", e.target.value)} className={field}>
                    {["USD", "EUR", "XAF", "XOF", "GBP", "CAD"].map((c) => <option key={c}>{c}</option>)}
                  </select></label>
                <label className="block"><span className="eyebrow">Ordre</span>
                  <input type="number" value={editing.sort_order} onChange={(e) => set("sort_order", Number(e.target.value) || 0)} className={field} /></label>
              </div>
              <label className="block"><span className="eyebrow">Lien de paiement SasPay</span>
                <input required type="url" value={editing.payment_url} onChange={(e) => set("payment_url", e.target.value)} className={field} placeholder="https://app.saspay.me/..." /></label>
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={editing.active} onChange={(e) => set("active", e.target.checked)} />
                Afficher le bouton « Payer » sur la page de vérification
              </label>
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={editing.show_amount} onChange={(e) => set("show_amount", e.target.checked)} />
                Afficher le prix sur le site (décocher pour masquer le montant)
              </label>
              <div className="pt-4 border-t border-border flex items-center justify-between">
                {err ? <p className="text-sm text-accent">{err}</p> : <span />}
                <button type="submit" disabled={saveMut.isPending} className="px-6 py-3 bg-foreground text-background uppercase tracking-wider text-sm hover:bg-accent disabled:opacity-60">
                  {saveMut.isPending ? "Enregistrement…" : "Enregistrer"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
