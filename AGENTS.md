# Architecture rules

- Render document PDFs with the shared PdfViewer, importing PDF.js only after hydration; native embedded PDF plugins fail in framed previews and mobile browsers.
- Public verification signs private files through exact-reference storage access using the publishable client, not the admin client, so external deployments need no privileged key; return browser-reachable storage URLs.