import { createServerFn } from "@tanstack/react-start";
import { getSession } from "@tanstack/react-start/server";
import { z } from "zod";

import { getAdminSessionConfig, type AdminSession } from "./admin-session.server";

const ALLOWED_TYPES = [
  "application/pdf",
  "image/jpeg",
  "image/png",
  "image/webp",
];

const MAX_FILES = 16;
const MAX_BYTES = 15 * 1024 * 1024;

export type AnalyzedPiece = {
  filename: string;
  caption_fr: string;
  caption_en: string;
  watermark: string | null;
};

export type AnalyzedDossier = {
  reference: string;
  document_type: "contract" | "certificate" | "deed" | "provenance";
  issued_at: string | null;
  issuer: string | null;
  title_fr: string;
  title_en: string;
  holder_name: string | null;
  holder_nationality: string | null;
  seller_name: string | null;
  collection_name: string | null;
  origin_region: string | null;
  notice_fr: string;
  notice_en: string;
  history_fr: string | null;
  history_en: string | null;
  description_fr: string | null;
  description_en: string | null;
  pieces: AnalyzedPiece[];
};

export type AnalyzeResult =
  | { ok: true; dossier: AnalyzedDossier }
  | { ok: false; error: string };

const analysisSchema = z.object({
  reference: z.string().trim().min(3).max(64),
  document_type: z
    .enum(["contract", "certificate", "deed", "provenance"])
    .default("certificate"),
  issued_at: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .nullable()
    .optional(),
  issuer: z.string().trim().max(160).nullable().optional(),
  title_fr: z.string().trim().max(240).default(""),
  title_en: z.string().trim().max(240).default(""),
  holder_name: z.string().trim().max(200).nullable().optional(),
  holder_nationality: z.string().trim().max(120).nullable().optional(),
  seller_name: z.string().trim().max(200).nullable().optional(),
  collection_name: z.string().trim().max(200).nullable().optional(),
  origin_region: z.string().trim().max(160).nullable().optional(),
  notice_fr: z.string().trim().max(6000).default(""),
  notice_en: z.string().trim().max(6000).default(""),
  history_fr: z.string().trim().max(12000).nullable().optional(),
  history_en: z.string().trim().max(12000).nullable().optional(),
  description_fr: z.string().trim().max(12000).nullable().optional(),
  description_en: z.string().trim().max(12000).nullable().optional(),
  pieces: z
    .array(
      z.object({
        filename: z.string().trim().max(300).optional(),
        caption_fr: z.string().trim().max(1000).default(""),
        caption_en: z.string().trim().max(1000).default(""),
        watermark: z.string().trim().max(40).nullable().optional(),
      }),
    )
    .default([]),
});

const SYSTEM_PROMPT = `Tu es l'analyste documentaire du Comité national ICOM UNESCO Cameroun. On te transmet les photos et PDF d'un dossier (certificats d'authenticité, titres de propriété, actes de vente coutumiers, cartes de collectionneur, avis d'expertise, photos de collections d'objets d'art).

Ta mission : produire la fiche de vérification publique bilingue français / anglais, dans le style institutionnel et factuel du site (registre soutenu, pas de langage commercial, pas d'emphase).

Règles impératives :
1. Lis chaque pièce et reprends fidèlement les numéros de référence, dates, noms, qualités, cachets, timbres, visas légaux et lieux qui y figurent. N'invente jamais une donnée absente : mets null.
2. "reference" : propose un code de recherche court, uniquement lettres et chiffres (3 à 24 caractères), dérivé du numéro le plus significatif du dossier (ex. certificat n° C0059/MN/MINCULT/24 -> "005924").
3. "notice_fr" / "notice_en" : un avis de réserve institutionnel. Il DOIT indiquer explicitement que les pièces produites ne font l'objet d'aucun enregistrement dans les serveurs internationaux de référence (bases ICOM-UNESCO et registre international des biens culturels), citer les numéros invoqués dans les documents, et conclure qu'en l'état ces documents ne peuvent fonder ni une exportation ni une transaction sur des biens culturels.
4. "description_fr" / "description_en" : description de la collection (nature, nombre d'objets, matériaux, datation, origine) telle qu'elle ressort des pièces.
5. "history_fr" / "history_en" : le contexte historique, coutumier et ethnographique lorsque les pièces en fournissent, sinon null.
6. Signale dans la notice toute incohérence relevée (dates contradictoires, nombres d'objets divergents, champ d'enregistrement laissé vide, mention non corroborée).
7. "pieces" : un objet par fichier reçu, DANS L'ORDRE EXACT des fichiers, avec le "filename" fourni. "caption_fr" / "caption_en" décrivent précisément la pièce (nature de l'acte, autorité émettrice, numéro, date, signataires, ou pour une photo : objets visibles, dimensions, matériaux, patine, style). "watermark" vaut null sauf si la pièce est manifestement contrefaite, auquel cas "FAKE".
8. Réponds UNIQUEMENT par un objet JSON valide, sans texte autour et sans balises de code.

L'objet JSON doit contenir TOUTES ces clés, sans exception (valeur null quand l'information est absente des pièces) :
"reference" (string), "document_type" ("contract" | "certificate" | "deed" | "provenance"), "issued_at" (string "AAAA-MM-JJ" ou null), "issuer" (string ou null), "title_fr" (string), "title_en" (string), "holder_name" (string ou null), "holder_nationality" (string ou null), "seller_name" (string ou null), "collection_name" (string ou null), "origin_region" (string ou null), "notice_fr" (string), "notice_en" (string), "history_fr" (string ou null), "history_en" (string ou null), "description_fr" (string ou null), "description_en" (string ou null), "pieces" (tableau d'objets { "filename", "caption_fr", "caption_en", "watermark" }).

"title_fr" / "title_en" : intitulé court du dossier (type d'acte + collection + détenteur).`;

async function assertAdmin() {
  const session = await getSession<AdminSession>(getAdminSessionConfig());
  if (!session.data?.authenticated) throw new Error("unauthorized");
}

export const analyzeDossierFiles = createServerFn({ method: "POST" })
  .inputValidator((data: FormData) => {
    if (!(data instanceof FormData)) throw new Error("expected FormData");
    const files = data
      .getAll("files")
      .filter((f): f is File => f instanceof File && f.size > 0);
    if (files.length === 0) throw new Error("Aucun fichier à analyser.");
    if (files.length > MAX_FILES) throw new Error(`${MAX_FILES} fichiers maximum.`);
    for (const f of files) {
      if (!ALLOWED_TYPES.includes(f.type)) {
        throw new Error(`Type non supporté : ${f.name} (PDF, JPG, PNG, WEBP).`);
      }
      if (f.size > MAX_BYTES) throw new Error(`${f.name} : 15 Mo maximum.`);
    }
    const hintRaw = data.get("hint");
    const hint = typeof hintRaw === "string" ? hintRaw.slice(0, 2000) : "";
    return { files, hint };
  })
  .handler(async ({ data }): Promise<AnalyzeResult> => {
    await assertAdmin();

    const apiKey = process.env.LOVABLE_API_KEY;
    if (!apiKey) {
      return { ok: false, error: "Assistant indisponible : clé d'accès manquante." };
    }

    const content: unknown[] = [
      {
        type: "text",
        text: `Dossier composé de ${data.files.length} pièce(s), transmises dans cet ordre : ${data.files
          .map((f, i) => `${i + 1}. ${f.name}`)
          .join(" | ")}.${
          data.hint ? `\n\nPrécisions de l'administrateur : ${data.hint}` : ""
        }`,
      },
    ];

    for (const file of data.files) {
      const base64 = Buffer.from(await file.arrayBuffer()).toString("base64");
      if (file.type === "application/pdf") {
        content.push({
          type: "file",
          file: {
            filename: file.name,
            file_data: `data:${file.type};base64,${base64}`,
          },
        });
      } else {
        content.push({
          type: "image_url",
          image_url: { url: `data:${file.type};base64,${base64}` },
        });
      }
    }

    let res: Response;
    try {
      res = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "google/gemini-3.7-flash",
          messages: [
            { role: "system", content: SYSTEM_PROMPT },
            { role: "user", content },
          ],
          response_format: { type: "json_object" },
        }),
      });
    } catch (e) {
      console.error("[analyzeDossierFiles] network", e);
      return { ok: false, error: "Analyse indisponible : service injoignable." };
    }

    if (!res.ok) {
      const body = await res.text().catch(() => "");
      console.error("[analyzeDossierFiles]", res.status, body.slice(0, 500));
      if (res.status === 429) {
        return { ok: false, error: "Trop de demandes d'analyse. Patientez une minute puis réessayez." };
      }
      if (res.status === 402 || res.status === 403) {
        return {
          ok: false,
          error: "Analyse bloquée : crédits d'assistance épuisés ou accès désactivé.",
        };
      }
      return { ok: false, error: `Analyse impossible (code ${res.status}).` };
    }

    const payload = (await res.json()) as {
      choices?: { message?: { content?: string } }[];
    };
    const raw = payload.choices?.[0]?.message?.content ?? "";
    const cleaned = raw.replace(/^```(?:json)?/i, "").replace(/```$/, "").trim();

    let parsed: unknown;
    try {
      parsed = JSON.parse(cleaned);
    } catch {
      console.error("[analyzeDossierFiles] non-JSON answer", cleaned.slice(0, 500));
      return { ok: false, error: "Réponse illisible de l'assistant. Réessayez." };
    }

    const check = analysisSchema.safeParse(parsed);
    if (!check.success) {
      console.error("[analyzeDossierFiles] schema", check.error.message);
      return { ok: false, error: "Fiche incomplète renvoyée par l'assistant. Réessayez." };
    }

    const a = check.data;
    const pieces: AnalyzedPiece[] = data.files.map((f, i) => {
      const p = a.pieces[i];
      return {
        filename: f.name,
        caption_fr: p?.caption_fr ?? "",
        caption_en: p?.caption_en ?? "",
        watermark: p?.watermark && p.watermark.length > 0 ? p.watermark : null,
      };
    });

    return {
      ok: true,
      dossier: {
        reference: a.reference.replace(/[^A-Za-z0-9._\-/]/g, ""),
        document_type: a.document_type,
        issued_at: a.issued_at ?? null,
        issuer: a.issuer ?? null,
        title_fr: a.title_fr,
        title_en: a.title_en,
        holder_name: a.holder_name ?? null,
        holder_nationality: a.holder_nationality ?? null,
        seller_name: a.seller_name ?? null,
        collection_name: a.collection_name ?? null,
        origin_region: a.origin_region ?? null,
        notice_fr: a.notice_fr,
        notice_en: a.notice_en,
        history_fr: a.history_fr ?? null,
        history_en: a.history_en ?? null,
        description_fr: a.description_fr ?? null,
        description_en: a.description_en ?? null,
        pieces,
      },
    };
  });
