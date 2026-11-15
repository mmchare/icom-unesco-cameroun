import { useEffect, useRef, useState } from "react";
import type { PDFDocumentProxy } from "pdfjs-dist";
import workerUrl from "pdfjs-dist/build/pdf.worker.min.mjs?url";
import { ChevronLeft, ChevronRight, ExternalLink, LoaderCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

export function PdfViewer({ src, title, lang }: { src: string; title: string; lang: "fr" | "en" }) {
  const [pdf, setPdf] = useState<PDFDocumentProxy | null>(null);
  const [pageNumber, setPageNumber] = useState(1);
  const [error, setError] = useState(false);
  const [rendering, setRendering] = useState(true);
  const [width, setWidth] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const isFr = lang === "fr";

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const observer = new ResizeObserver(([entry]) => setWidth(Math.floor(entry.contentRect.width)));
    observer.observe(container);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    let cancelled = false;
    let task: ReturnType<typeof import("pdfjs-dist")["getDocument"]> | undefined;
    setPdf(null);
    setPageNumber(1);
    setError(false);
    setRendering(true);
    // PDF.js is browser-only: defer its runtime import until hydration.
    void import("pdfjs-dist").then(async (pdfjs) => {
      if (cancelled) return;
      pdfjs.GlobalWorkerOptions.workerSrc = workerUrl;
      task = pdfjs.getDocument({ url: src });
      const document = await task.promise;
      if (!cancelled) setPdf(document);
    }).catch(() => {
      if (!cancelled) { setError(true); setRendering(false); }
    });
    return () => { cancelled = true; void task?.destroy(); };
  }, [src]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!pdf || !canvas || width < 1) return;
    let cancelled = false;
    let task: ReturnType<Awaited<ReturnType<PDFDocumentProxy["getPage"]>>["render"]> | undefined;
    setRendering(true);
    void pdf.getPage(pageNumber).then(async (page) => {
      if (cancelled) return;
      const viewport = page.getViewport({ scale: width / page.getViewport({ scale: 1 }).width });
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(viewport.width * ratio);
      canvas.height = Math.floor(viewport.height * ratio);
      task = page.render({ canvas, viewport, transform: [ratio, 0, 0, ratio, 0, 0] });
      await task.promise;
      if (!cancelled) setRendering(false);
    }).catch((cause: unknown) => {
      if (!cancelled && !(cause instanceof Error && cause.name === "RenderingCancelledException")) {
        setError(true);
        setRendering(false);
      }
    });
    return () => { cancelled = true; task?.cancel(); };
  }, [pdf, pageNumber, width]);

  return (
    <div className="bg-muted" aria-label={title}>
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-3 py-2">
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="icon" disabled={!pdf || pageNumber <= 1 || rendering} onClick={() => setPageNumber((n) => n - 1)} aria-label={isFr ? "Page précédente" : "Previous page"} title={isFr ? "Page précédente" : "Previous page"}><ChevronLeft /></Button>
          <span className="min-w-20 text-center text-sm tabular-nums" aria-live="polite">{pageNumber} / {pdf?.numPages ?? "—"}</span>
          <Button variant="ghost" size="icon" disabled={!pdf || pageNumber >= pdf.numPages || rendering} onClick={() => setPageNumber((n) => n + 1)} aria-label={isFr ? "Page suivante" : "Next page"} title={isFr ? "Page suivante" : "Next page"}><ChevronRight /></Button>
        </div>
        <Button variant="outline" size="sm" asChild><a href={src} target="_blank" rel="noopener noreferrer"><ExternalLink />{isFr ? "Ouvrir le PDF" : "Open PDF"}</a></Button>
      </div>
      <div className="max-h-[80vh] overflow-y-auto">
        <div ref={containerRef} className="relative min-h-72 w-full">
          {rendering && !error && <div className="absolute inset-0 z-10 flex items-center justify-center bg-muted/80" role="status"><LoaderCircle className="size-6 animate-spin motion-reduce:animate-none" aria-label={isFr ? "Chargement du PDF" : "Loading PDF"} /></div>}
          {error ? <p role="alert" className="p-6 text-sm text-muted-foreground">{isFr ? "L’aperçu n’a pas pu être chargé. Vous pouvez ouvrir le PDF avec le bouton ci-dessus." : "The preview could not load. You can open the PDF using the button above."}</p> : <canvas ref={canvasRef} className="block h-auto w-full" aria-label={`${title} — ${isFr ? "page" : "page"} ${pageNumber}`} />}
        </div>
      </div>
    </div>
  );
}