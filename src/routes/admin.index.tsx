import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import {
  listAllAdminData,
  saveMuseum,
  deleteMuseum,
  saveArtwork,
  deleteArtwork,
  saveSecuredDocument,
  deleteSecuredDocument,
} from "@/lib/admin.functions";
import { analyzeDossierFiles } from "@/lib/dossier-ai.functions";
import { PaymentsTab } from "@/components/admin/PaymentsTab";

export const Route = createFileRoute("/admin/")({
  component: Page,
});

type Tab = "museums" | "artworks" | "documents" | "payments";

function Page() {
  const fetchAll = useServerFn(listAllAdminData);
  const qc = useQueryClient();
  const { data, isLoading, error } = useQuery({
    queryKey: ["admin-all"],
    queryFn: () => fetchAll(),
  });
  const [tab, setTab] = useState<Tab>("museums");
  const refresh = () => qc.invalidateQueries({ queryKey: ["admin-all"] });

  if (isLoading) {
    return <div className="container-museum py-12 text-sm text-muted-foreground">Chargement…</div>;
  }
  if (error || !data) {
    return <div className="container-museum py-12 text-sm text-accent">Erreur de chargement.</div>;
  }

  const tabs: { id: Tab; label: string; count: number }[] = [
    { id: "museums", label: "Musées", count: data.museums.length },
    { id: "artworks", label: "Œuvres", count: data.artworks.length },
    { id: "documents", label: "Documents sécurisés", count: data.documents.length },
    { id: "payments", label: "Paiements", count: 0 },
  ];

  return (
    <div className="container-museum py-10">
      <nav className="flex gap-6 border-b border-border">
        {tabs.map((tb) => (
          <button
            key={tb.id}
            onClick={() => setTab(tb.id)}
            className={[
              "pb-3 -mb-px text-sm uppercase tracking-wider border-b-2 transition-colors",
              tab === tb.id ? "border-accent text-foreground" : "border-transparent text-muted-foreground hover:text-foreground",
            ].join(" ")}
          >
            {tb.label} <span className="font-mono text-[0.65rem] ml-1">({tb.count})</span>
          </button>
        ))}
      </nav>

      <div className="mt-8">
        {tab === "museums" && <MuseumsTab museums={data.museums} onChange={refresh} />}
        {tab === "artworks" && (
          <ArtworksTab artworks={data.artworks} museums={data.museums} onChange={refresh} />
        )}
        {tab === "documents" && (
          <DocumentsTab
            documents={data.documents}
            artworks={data.artworks}
            onChange={refresh}
          />
        )}
        {tab === "payments" && <PaymentsTab />}
      </div>
    </div>
  );
}

// ============================================================
// MUSEUMS
// ============================================================

type AdminData = Awaited<ReturnType<typeof listAllAdminData>>;
type Museum = AdminData["museums"][number];
type Artwork = AdminData["artworks"][number];
type Document = AdminData["documents"][number];

function MuseumsTab({ museums, onChange }: { museums: Museum[]; onChange: () => void }) {
  const [editing, setEditing] = useState<Partial<Museum> | null>(null);
  const save = useServerFn(saveMuseum);
  const del = useServerFn(deleteMuseum);
  const saveMut = useMutation({
    mutationFn: (v: Partial<Museum>) => save({ data: cleanMuseum(v) }),
    onSuccess: () => { setEditing(null); onChange(); },
  });
  const delMut = useMutation({
    mutationFn: (id: string) => del({ data: { id } }),
    onSuccess: onChange,
  });

  return (
    <div>
      <div className="flex justify-between items-baseline mb-6">
        <h2 className="text-xl">Musées partenaires</h2>
        <button onClick={() => setEditing({})} className="px-4 py-2 bg-foreground text-background uppercase text-xs tracking-wider hover:bg-accent">+ Nouveau musée</button>
      </div>
      <table className="w-full border border-border text-sm">
        <thead className="bg-muted">
          <tr><Th>Nom</Th><Th>Ville</Th><Th>Slug</Th><Th className="w-32">Actions</Th></tr>
        </thead>
        <tbody>
          {museums.map((m) => (
            <tr key={m.id} className="border-t border-border">
              <Td>{m.name}</Td>
              <Td className="text-muted-foreground">{m.city ?? "—"}</Td>
              <Td className="font-mono text-xs">{m.slug}</Td>
              <Td>
                <RowActions
                  onEdit={() => setEditing(m)}
                  onDelete={() => { if (confirm(`Supprimer "${m.name}" ?`)) delMut.mutate(m.id); }}
                />
              </Td>
            </tr>
          ))}
        </tbody>
      </table>

      {editing && (
        <Modal title={editing.id ? "Modifier le musée" : "Nouveau musée"} onClose={() => setEditing(null)}>
          <MuseumForm initial={editing} onSubmit={(v) => saveMut.mutate(v)} pending={saveMut.isPending} error={saveMut.error?.message ?? null} />
        </Modal>
      )}
    </div>
  );
}

function cleanMuseum(v: Partial<Museum>) {
  return {
    id: v.id || undefined,
    slug: v.slug ?? "",
    name: v.name ?? "",
    city: nullable(v.city),
    region: nullable(v.region),
    founded_year: v.founded_year ? Number(v.founded_year) : null,
    address: nullable(v.address),
    cover_image_url: nullable(v.cover_image_url),
    description_fr: nullable(v.description_fr),
    description_en: nullable(v.description_en),
    history_fr: nullable(v.history_fr),
    history_en: nullable(v.history_en),
  };
}

function MuseumForm({
  initial,
  onSubmit,
  pending,
  error,
}: {
  initial: Partial<Museum>;
  onSubmit: (v: Partial<Museum>) => void;
  pending: boolean;
  error: string | null;
}) {
  const [v, setV] = useState<Partial<Museum>>(initial);
  const set = <K extends keyof Museum>(k: K, val: Museum[K] | null | undefined) =>
    setV((p) => ({ ...p, [k]: val as Museum[K] }));

  return (
    <form onSubmit={(e) => { e.preventDefault(); onSubmit(v); }} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <Input label="Nom *" value={v.name ?? ""} onChange={(x) => set("name", x)} required />
        <Input label="Slug * (a-z, 0-9, -)" value={v.slug ?? ""} onChange={(x) => set("slug", x)} required />
        <Input label="Ville" value={v.city ?? ""} onChange={(x) => set("city", x)} />
        <Input label="Région" value={v.region ?? ""} onChange={(x) => set("region", x)} />
        <Input label="Année de fondation" type="number" value={v.founded_year ?? ""} onChange={(x) => set("founded_year", (x ? Number(x) : null) as Museum["founded_year"])} />
        <Input label="URL image de couverture" value={v.cover_image_url ?? ""} onChange={(x) => set("cover_image_url", x)} placeholder="https://…" />
      </div>
      <Input label="Adresse" value={v.address ?? ""} onChange={(x) => set("address", x)} />
      <Textarea label="Description (FR)" value={v.description_fr ?? ""} onChange={(x) => set("description_fr", x)} />
      <Textarea label="Description (EN)" value={v.description_en ?? ""} onChange={(x) => set("description_en", x)} />
      <Textarea label="Histoire (FR)" value={v.history_fr ?? ""} onChange={(x) => set("history_fr", x)} rows={5} />
      <Textarea label="Histoire (EN)" value={v.history_en ?? ""} onChange={(x) => set("history_en", x)} rows={5} />
      <SubmitBar pending={pending} error={error} />
    </form>
  );
}

// ============================================================
// ARTWORKS
// ============================================================

function ArtworksTab({
  artworks,
  museums,
  onChange,
}: {
  artworks: Artwork[];
  museums: Museum[];
  onChange: () => void;
}) {
  const [editing, setEditing] = useState<Partial<Artwork> | null>(null);
  const save = useServerFn(saveArtwork);
  const del = useServerFn(deleteArtwork);
  const saveMut = useMutation({
    mutationFn: (v: Partial<Artwork>) => save({ data: cleanArtwork(v) }),
    onSuccess: () => { setEditing(null); onChange(); },
  });
  const delMut = useMutation({
    mutationFn: (id: string) => del({ data: { id } }),
    onSuccess: onChange,
  });

  return (
    <div>
      <div className="flex justify-between items-baseline mb-6">
        <h2 className="text-xl">Œuvres</h2>
        <button onClick={() => setEditing({})} className="px-4 py-2 bg-foreground text-background uppercase text-xs tracking-wider hover:bg-accent">+ Nouvelle œuvre</button>
      </div>
      <table className="w-full border border-border text-sm">
        <thead className="bg-muted">
          <tr><Th>Titre</Th><Th>Artiste</Th><Th>Musée</Th><Th>Slug</Th><Th className="w-32">Actions</Th></tr>
        </thead>
        <tbody>
          {artworks.map((a) => (
            <tr key={a.id} className="border-t border-border">
              <Td>{a.title}</Td>
              <Td className="text-muted-foreground">{a.artist ?? "—"}</Td>
              <Td className="text-muted-foreground">{a.museums?.name ?? "—"}</Td>
              <Td className="font-mono text-xs">{a.slug}</Td>
              <Td>
                <RowActions
                  onEdit={() => setEditing(a)}
                  onDelete={() => { if (confirm(`Supprimer "${a.title}" ?`)) delMut.mutate(a.id); }}
                />
              </Td>
            </tr>
          ))}
        </tbody>
      </table>

      {editing && (
        <Modal title={editing.id ? "Modifier l'œuvre" : "Nouvelle œuvre"} onClose={() => setEditing(null)}>
          <ArtworkForm initial={editing} museums={museums} onSubmit={(v) => saveMut.mutate(v)} pending={saveMut.isPending} error={saveMut.error?.message ?? null} />
        </Modal>
      )}
    </div>
  );
}

function cleanArtwork(v: Partial<Artwork>) {
  return {
    id: v.id || undefined,
    slug: v.slug ?? "",
    title: v.title ?? "",
    museum_id: v.museum_id || null,
    artist: nullable(v.artist),
    period: nullable(v.period),
    origin_region: nullable(v.origin_region),
    material: nullable(v.material),
    year_created: nullable(v.year_created),
    inventory_number: nullable(v.inventory_number),
    image_url: nullable(v.image_url),
    description_fr: nullable(v.description_fr),
    description_en: nullable(v.description_en),
  };
}

function ArtworkForm({
  initial,
  museums,
  onSubmit,
  pending,
  error,
}: {
  initial: Partial<Artwork>;
  museums: Museum[];
  onSubmit: (v: Partial<Artwork>) => void;
  pending: boolean;
  error: string | null;
}) {
  const [v, setV] = useState<Partial<Artwork>>(initial);
  const set = <K extends keyof Artwork>(k: K, val: Artwork[K] | null | undefined) =>
    setV((p) => ({ ...p, [k]: val as Artwork[K] }));

  return (
    <form onSubmit={(e) => { e.preventDefault(); onSubmit(v); }} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <Input label="Titre *" value={v.title ?? ""} onChange={(x) => set("title", x)} required />
        <Input label="Slug *" value={v.slug ?? ""} onChange={(x) => set("slug", x)} required />
        <Input label="Artiste" value={v.artist ?? ""} onChange={(x) => set("artist", x)} />
        <label className="block">
          <span className="eyebrow">Musée</span>
          <select
            value={v.museum_id ?? ""}
            onChange={(e) => set("museum_id", (e.target.value || null) as Artwork["museum_id"])}
            className="mt-2 w-full border border-foreground px-3 py-2 bg-background text-sm"
          >
            <option value="">—</option>
            {museums.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
          </select>
        </label>
        <Input label="Période" value={v.period ?? ""} onChange={(x) => set("period", x)} />
        <Input label="Région d'origine" value={v.origin_region ?? ""} onChange={(x) => set("origin_region", x)} />
        <Input label="Matériau" value={v.material ?? ""} onChange={(x) => set("material", x)} />
        <Input label="Année de création" value={v.year_created ?? ""} onChange={(x) => set("year_created", x)} />
        <Input label="N° d'inventaire" value={v.inventory_number ?? ""} onChange={(x) => set("inventory_number", x)} />
        <Input label="URL image" value={v.image_url ?? ""} onChange={(x) => set("image_url", x)} placeholder="https://…" />
      </div>
      <Textarea label="Description (FR)" value={v.description_fr ?? ""} onChange={(x) => set("description_fr", x)} />
      <Textarea label="Description (EN)" value={v.description_en ?? ""} onChange={(x) => set("description_en", x)} />
      <SubmitBar pending={pending} error={error} />
    </form>
  );
}

// ============================================================
// SECURED DOCUMENTS
// ============================================================

function DocumentsTab({
  documents,
  artworks,
  onChange,
}: {
  documents: Document[];
  artworks: Artwork[];
  onChange: () => void;
}) {
  const [editing, setEditing] = useState<Partial<Document> | null>(null);
  const save = useServerFn(saveSecuredDocument);
  const del = useServerFn(deleteSecuredDocument);

  const saveMut = useMutation({
    mutationFn: (payload: { meta: Partial<Document>; file: File | null; pieces: PieceDraft[] }) => {
      const fd = new FormData();
      fd.append("meta", JSON.stringify(cleanDocument(payload.meta)));
      if (payload.file) fd.append("file", payload.file);
      for (const p of payload.pieces) fd.append("pieces", p.file);
      fd.append(
        "pieces_meta",
        JSON.stringify(
          payload.pieces.map((p) => ({
            caption_fr: nullable(p.caption_fr),
            caption_en: nullable(p.caption_en),
            watermark: nullable(p.watermark),
          })),
        ),
      );
      return save({ data: fd });
    },
    onSuccess: () => { setEditing(null); onChange(); },
  });

  const delMut = useMutation({
    mutationFn: (id: string) => del({ data: { id } }),
    onSuccess: onChange,
  });

  return (
    <div>
      <div className="flex justify-between items-baseline mb-6">
        <h2 className="text-xl">Documents sécurisés</h2>
        <button onClick={() => setEditing({})} className="px-4 py-2 bg-foreground text-background uppercase text-xs tracking-wider hover:bg-accent">+ Nouveau document</button>
      </div>
      <table className="w-full border border-border text-sm">
        <thead className="bg-muted">
          <tr><Th>Référence</Th><Th>Type</Th><Th>Œuvre</Th><Th>Émis le</Th><Th className="w-32">Actions</Th></tr>
        </thead>
        <tbody>
          {documents.map((d) => (
            <tr key={d.id} className="border-t border-border">
              <Td className="font-mono text-xs">{d.reference}</Td>
              <Td className="text-muted-foreground">{d.document_type}</Td>
              <Td className="text-muted-foreground">{d.artworks?.title ?? "—"}</Td>
              <Td className="text-muted-foreground">{d.issued_at ?? "—"}</Td>
              <Td>
                <RowActions
                  onEdit={() => setEditing(d)}
                  onDelete={() => { if (confirm(`Supprimer la référence ${d.reference} ?`)) delMut.mutate(d.id); }}
                />
              </Td>
            </tr>
          ))}
        </tbody>
      </table>

      {editing && (
        <Modal title={editing.id ? "Modifier le document" : "Nouveau document sécurisé"} onClose={() => setEditing(null)}>
          <DocumentForm
            initial={editing}
            artworks={artworks}
            onSubmit={(meta, file, pieces) => saveMut.mutate({ meta, file, pieces })}
            pending={saveMut.isPending}
            error={saveMut.error?.message ?? null}
          />
        </Modal>
      )}
    </div>
  );
}

function cleanDocument(v: Partial<Document>) {
  return {
    id: v.id || undefined,
    reference: v.reference ?? "",
    document_type: (v.document_type ?? "certificate") as
      | "contract" | "certificate" | "deed" | "provenance",
    artwork_id: v.artwork_id || null,
    issued_at: v.issued_at || null,
    issuer: nullable(v.issuer),
    title_fr: nullable(v.title_fr),
    title_en: nullable(v.title_en),
    holder_name: nullable(v.holder_name),
    holder_nationality: nullable(v.holder_nationality),
    seller_name: nullable(v.seller_name),
    collection_name: nullable(v.collection_name),
    origin_region: nullable(v.origin_region),
    notice_fr: nullable(v.notice_fr),
    notice_en: nullable(v.notice_en),
    history_fr: nullable(v.history_fr),
    history_en: nullable(v.history_en),
    description_fr: nullable(v.description_fr),
    description_en: nullable(v.description_en),
  };
}

type PieceDraft = {
  file: File;
  caption_fr: string;
  caption_en: string;
  watermark: string;
};

function DocumentForm({
  initial,
  artworks,
  onSubmit,
  pending,
  error,
}: {
  initial: Partial<Document>;
  artworks: Artwork[];
  onSubmit: (v: Partial<Document>, file: File | null, pieces: PieceDraft[]) => void;
  pending: boolean;
  error: string | null;
}) {
  const [v, setV] = useState<Partial<Document>>(initial);
  const [file, setFile] = useState<File | null>(null);
  const [pieces, setPieces] = useState<PieceDraft[]>([]);
  const [hint, setHint] = useState("");
  const set = <K extends keyof Document>(k: K, val: Document[K] | null | undefined) =>
    setV((p) => ({ ...p, [k]: val as Document[K] }));

  const analyze = useServerFn(analyzeDossierFiles);
  const analyzeMut = useMutation({
    mutationFn: async () => {
      const fd = new FormData();
      for (const p of pieces) fd.append("files", p.file);
      if (file) fd.append("files", file);
      if (hint.trim()) fd.append("hint", hint.trim());
      return analyze({ data: fd });
    },
    onSuccess: (res) => {
      if (!res.ok) return;
      const d = res.dossier;
      setV((prev) => ({
        ...prev,
        reference: prev.reference || d.reference,
        document_type: d.document_type,
        issued_at: d.issued_at ?? prev.issued_at ?? null,
        issuer: d.issuer,
        title_fr: d.title_fr,
        title_en: d.title_en,
        holder_name: d.holder_name,
        holder_nationality: d.holder_nationality,
        seller_name: d.seller_name,
        collection_name: d.collection_name,
        origin_region: d.origin_region,
        notice_fr: d.notice_fr,
        notice_en: d.notice_en,
        history_fr: d.history_fr,
        history_en: d.history_en,
        description_fr: d.description_fr,
        description_en: d.description_en,
      }) as Partial<Document>);
      setPieces((prev) =>
        prev.map((p, i) => {
          const a = d.pieces[i];
          return a
            ? {
                ...p,
                caption_fr: a.caption_fr || p.caption_fr,
                caption_en: a.caption_en || p.caption_en,
                watermark: a.watermark ?? p.watermark,
              }
            : p;
        }),
      );
    },
  });

  const addFiles = (list: FileList | null) => {
    if (!list) return;
    setPieces((prev) => [
      ...prev,
      ...Array.from(list).map((f) => ({ file: f, caption_fr: "", caption_en: "", watermark: "" })),
    ]);
  };
  const setPiece = (i: number, patch: Partial<PieceDraft>) =>
    setPieces((prev) => prev.map((p, j) => (j === i ? { ...p, ...patch } : p)));
  const removePiece = (i: number) => setPieces((prev) => prev.filter((_, j) => j !== i));

  const analysisError = analyzeMut.error?.message ?? (analyzeMut.data && !analyzeMut.data.ok ? analyzeMut.data.error : null);

  return (
    <form onSubmit={(e) => { e.preventDefault(); onSubmit(v, file, pieces); }} className="space-y-6">
      <section className="border border-accent/60 bg-muted p-4 space-y-3">
        <div>
          <p className="eyebrow">Assistant — rédaction automatique du dossier</p>
          <p className="mt-1 text-xs text-muted-foreground leading-relaxed">
            Ajoutez d'abord les photos et PDF du dossier ci-dessous, puis lancez l'analyse : l'assistant lit les pièces,
            propose un code de recherche, rédige la notice bilingue, les mentions du détenteur et du vendeur, l'historique
            et la légende de chaque pièce. Tout reste modifiable avant enregistrement.
          </p>
        </div>
        <label className="block">
          <span className="eyebrow">Précisions à transmettre (facultatif)</span>
          <textarea
            value={hint}
            onChange={(e) => setHint(e.target.value)}
            rows={2}
            placeholder="Ex. : imposer le code 005924, signaler l'absence de carte de collectionneur…"
            className="mt-2 w-full border border-foreground px-3 py-2 bg-background text-sm outline-none focus:border-accent"
          />
        </label>
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => analyzeMut.mutate()}
            disabled={analyzeMut.isPending || (pieces.length === 0 && !file)}
            className="px-5 py-2.5 bg-foreground text-background uppercase tracking-wider text-xs hover:bg-accent transition-colors disabled:opacity-50"
          >
            {analyzeMut.isPending ? "Analyse en cours…" : "Analyser les pièces et remplir la fiche"}
          </button>
          {analyzeMut.data?.ok && <span className="text-xs text-muted-foreground">Fiche remplie — relisez puis enregistrez.</span>}
          {analysisError && <span className="text-xs text-accent">{analysisError}</span>}
        </div>
      </section>

      <div className="grid grid-cols-2 gap-4">
        <Input label="Référence * (lettres/chiffres/._-)" value={v.reference ?? ""} onChange={(x) => set("reference", x)} required />
        <label className="block">
          <span className="eyebrow">Type *</span>
          <select
            value={v.document_type ?? "certificate"}
            onChange={(e) => set("document_type", e.target.value)}
            className="mt-2 w-full border border-foreground px-3 py-2 bg-background text-sm"
          >
            <option value="certificate">Certificat d'authenticité</option>
            <option value="contract">Contrat</option>
            <option value="deed">Acte de cession</option>
            <option value="provenance">Acte de provenance</option>
            <option value="collector_card">Carte de collectionneur</option>
          </select>
        </label>
        <Input label="Titre du dossier (FR)" value={v.title_fr ?? ""} onChange={(x) => set("title_fr", x)} />
        <Input label="Titre du dossier (EN)" value={v.title_en ?? ""} onChange={(x) => set("title_en", x)} />
        <label className="block">
          <span className="eyebrow">Œuvre associée</span>
          <select
            value={v.artwork_id ?? ""}
            onChange={(e) => set("artwork_id", (e.target.value || null) as Document["artwork_id"])}
            className="mt-2 w-full border border-foreground px-3 py-2 bg-background text-sm"
          >
            <option value="">—</option>
            {artworks.map((a) => <option key={a.id} value={a.id}>{a.title}</option>)}
          </select>
        </label>
        <Input label="Émis le" type="date" value={v.issued_at ?? ""} onChange={(x) => set("issued_at", x)} />
        <Input label="Émetteur" value={v.issuer ?? ""} onChange={(x) => set("issuer", x)} />
        <Input label="Détenteur" value={v.holder_name ?? ""} onChange={(x) => set("holder_name", x)} />
        <Input label="Nationalité du détenteur" value={v.holder_nationality ?? ""} onChange={(x) => set("holder_nationality", x)} />
        <Input label="Vendeur / cédant" value={v.seller_name ?? ""} onChange={(x) => set("seller_name", x)} />
        <Input label="Collection" value={v.collection_name ?? ""} onChange={(x) => set("collection_name", x)} />
        <Input label="Région d'origine" value={v.origin_region ?? ""} onChange={(x) => set("origin_region", x)} />
      </div>

      <Textarea
        label="Avis de réserve / notice (FR)"
        value={v.notice_fr ?? ""}
        onChange={(x) => set("notice_fr", x)}
        rows={6}
        helper="Encadré mis en avant en tête du résultat de recherche."
      />
      <Textarea label="Notice (EN)" value={v.notice_en ?? ""} onChange={(x) => set("notice_en", x)} rows={6} />
      <Textarea label="Description de la collection (FR)" value={v.description_fr ?? ""} onChange={(x) => set("description_fr", x)} rows={5} />
      <Textarea label="Collection description (EN)" value={v.description_en ?? ""} onChange={(x) => set("description_en", x)} rows={5} />
      <Textarea label="Historique (FR)" value={v.history_fr ?? ""} onChange={(x) => set("history_fr", x)} rows={5} />
      <Textarea label="History (EN)" value={v.history_en ?? ""} onChange={(x) => set("history_en", x)} rows={5} />

      <section className="border border-border p-4 space-y-4">
        <div>
          <p className="eyebrow">Photos et documents du dossier</p>
          <p className="mt-1 text-xs text-muted-foreground">JPG, PNG, WEBP ou PDF — 20 Mo par pièce, 24 pièces maximum.</p>
        </div>
        <input
          type="file"
          multiple
          accept="image/jpeg,image/png,image/webp,application/pdf"
          onChange={(e) => { addFiles(e.target.files); e.target.value = ""; }}
          className="block w-full text-sm file:mr-3 file:border-0 file:bg-foreground file:text-background file:px-4 file:py-2 file:uppercase file:tracking-wider file:text-xs hover:file:bg-accent"
        />
        {pieces.map((p, i) => (
          <div key={`${p.file.name}-${i}`} className="border-t border-border pt-4 space-y-3">
            <div className="flex items-center justify-between gap-3">
              <span className="text-sm truncate">{i + 1}. {p.file.name}</span>
              <button type="button" onClick={() => removePiece(i)} className="text-xs uppercase tracking-wider text-muted-foreground hover:text-accent">Retirer</button>
            </div>
            <Textarea label="Légende (FR)" value={p.caption_fr} onChange={(x) => setPiece(i, { caption_fr: x })} rows={3} />
            <Textarea label="Caption (EN)" value={p.caption_en} onChange={(x) => setPiece(i, { caption_en: x })} rows={3} />
            <Input label="Filigrane (ex. FAKE — laisser vide sinon)" value={p.watermark} onChange={(x) => setPiece(i, { watermark: x })} />
          </div>
        ))}
      </section>

      <label className="block">
        <span className="eyebrow">Document PDF principal (facultatif)</span>
        <input
          type="file"
          accept="application/pdf"
          onChange={(e) => setFile(e.target.files?.[0] ?? null)}
          className="mt-2 block w-full text-sm file:mr-3 file:border-0 file:bg-foreground file:text-background file:px-4 file:py-2 file:uppercase file:tracking-wider file:text-xs hover:file:bg-accent"
        />
        <p className="mt-1 text-xs text-muted-foreground">PDF uniquement, 20 Mo max.</p>
      </label>
      <SubmitBar pending={pending} error={error} />
    </form>
  );
}


// ============================================================
// shared UI
// ============================================================

function nullable(v: string | null | undefined): string | null {
  if (v === undefined || v === null) return null;
  const t = String(v).trim();
  return t.length === 0 ? null : t;
}

function Th({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <th className={`text-left px-3 py-2 eyebrow ${className}`}>{children}</th>;
}
function Td({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <td className={`px-3 py-3 ${className}`}>{children}</td>;
}

function RowActions({ onEdit, onDelete }: { onEdit: () => void; onDelete: () => void }) {
  return (
    <div className="flex gap-2">
      <button onClick={onEdit} className="text-xs uppercase tracking-wider text-foreground hover:text-accent">Éditer</button>
      <button onClick={onDelete} className="text-xs uppercase tracking-wider text-muted-foreground hover:text-accent">Suppr.</button>
    </div>
  );
}

function Modal({ title, children, onClose }: { title: string; children: React.ReactNode; onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-50 bg-black/70 overflow-y-auto" onClick={onClose}>
      <div className="min-h-full flex items-start justify-center p-6">
        <div className="bg-background border border-foreground w-full max-w-3xl my-8" onClick={(e) => e.stopPropagation()}>
          <div className="px-6 py-4 border-b border-border flex items-center justify-between">
            <h3 className="text-lg">{title}</h3>
            <button onClick={onClose} className="text-muted-foreground hover:text-foreground">✕</button>
          </div>
          <div className="p-6">{children}</div>
        </div>
      </div>
    </div>
  );
}

function Input({
  label,
  value,
  onChange,
  type = "text",
  required,
  placeholder,
}: {
  label: string;
  value: string | number;
  onChange: (v: string) => void;
  type?: string;
  required?: boolean;
  placeholder?: string;
}) {
  return (
    <label className="block">
      <span className="eyebrow">{label}</span>
      <input
        type={type}
        value={value as string | number}
        onChange={(e) => onChange(e.target.value)}
        required={required}
        placeholder={placeholder}
        className="mt-2 w-full border border-foreground px-3 py-2 bg-background text-sm outline-none focus:border-accent"
      />
    </label>
  );
}

function Textarea({
  label,
  value,
  onChange,
  rows = 3,
  helper,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  rows?: number;
  helper?: string;
}) {
  return (
    <label className="block">
      <span className="eyebrow">{label}</span>
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        rows={rows}
        className="mt-2 w-full border border-foreground px-3 py-2 bg-background text-sm outline-none focus:border-accent"
      />
      {helper && <p className="mt-1 text-xs text-muted-foreground italic">{helper}</p>}
    </label>
  );
}

function SubmitBar({ pending, error }: { pending: boolean; error: string | null }) {
  return (
    <div className="pt-4 border-t border-border flex items-center justify-between">
      {error ? <p className="text-sm text-accent">{error}</p> : <span />}
      <button
        type="submit"
        disabled={pending}
        className="px-6 py-3 bg-foreground text-background uppercase tracking-wider text-sm hover:bg-accent transition-colors disabled:opacity-60"
      >
        {pending ? "Enregistrement…" : "Enregistrer"}
      </button>
    </div>
  );
}
