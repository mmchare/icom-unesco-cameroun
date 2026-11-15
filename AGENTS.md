# Architecture rules

- Render document PDFs with the shared PdfViewer, importing PDF.js only after hydration; native embedded PDF plugins fail in framed previews and mobile browsers.