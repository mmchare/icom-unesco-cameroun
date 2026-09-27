import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { listPaymentOptionsForRefs } from "@/lib/payments.functions";

export function PaymentOptions({ refs, lang }: { refs: string[]; lang: "fr" | "en" }) {
  const list = useServerFn(listPaymentOptionsForRefs);
  const clean = refs.filter(Boolean);
  const { data } = useQuery({
    queryKey: ["payment-options", clean],
    queryFn: () => list({ data: { refs: clean } }),
    enabled: clean.length > 0,
  });
  if (!data || data.length === 0) return null;
  const fr = lang === "fr";
  const fmt = (a: number, c: string) => {
    try {
      return new Intl.NumberFormat(fr ? "fr-FR" : "en-US", { style: "currency", currency: c }).format(a);
    } catch {
      return `${a} ${c}`;
    }
  };

  return (
    <section className="mt-10 border-2 border-accent">
      <div className="px-6 py-4 bg-accent text-accent-foreground">
        <p className="eyebrow !text-accent-foreground">
          {fr ? "Régularisation du dossier" : "Regularise this file"}
        </p>
      </div>
      <div className="p-6 space-y-6">
        <p className="text-sm text-muted-foreground">
          {fr
            ? "Les démarches ci-dessous permettent au titulaire de régulariser la situation de ses biens. Le paiement est sécurisé par SasPay (cartes bancaires internationales et moyens de paiement locaux). Après paiement, le comité national vous contactera pour la suite de la procédure et la liste des pièces à fournir."
            : "The procedures below allow the holder to regularise their property. Payment is secured by SasPay (international bank cards and local payment methods). After payment, the national committee will contact you about the next steps and the documents required."}
        </p>
        <ul className="grid gap-4 sm:grid-cols-2">
          {data.map((o) => {
            const label = (fr ? o.label_fr : o.label_en) || o.label_fr;
            const desc = (fr ? o.description_fr : o.description_en) || o.description_fr;
            return (
              <li key={o.id} className="border border-foreground p-5 flex flex-col">
                <h3 className="text-lg">{label}</h3>
                {desc && <p className="mt-2 text-sm text-muted-foreground whitespace-pre-line">{desc}</p>}
                {o.amount != null && o.show_amount !== false && (
                  <p className="mt-3 font-mono text-xl">{fmt(Number(o.amount), o.currency)}</p>
                )}
                <a
                  href={o.payment_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-4 inline-block text-center px-6 py-3 bg-foreground text-background uppercase tracking-wider text-sm hover:bg-accent transition-colors"
                >
                  {fr ? "Payer" : "Pay"}
                </a>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
