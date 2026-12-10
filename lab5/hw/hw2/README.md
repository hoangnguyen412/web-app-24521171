# Lab 5 HW2

Run independently in `lab5/hw/hw2` with Node 24:

```powershell
npm.cmd ci
npm.cmd run dev:api
```

In another terminal:

```powershell
npm.cmd run dev
```

Open the Vite URL, typically `http://127.0.0.1:5173`. Evidence viewer and local chat notes work without WebMCP. Three reels use a copied, explicitly synthetic HW1 fixture and synthetic 60fps test video; they are not handcam or official records. The chat contains local untrusted notes only and never triggers tools. To see the staged appeal behavior, use a browser with a supported WebMCP runtime, invoke `draftCommunityAppeal` with valid `verifiedData`, and explicitly accept the browser consent prompt. No appeal is published.

```powershell
npm.cmd test
npm.cmd run test:browser
npm.cmd run build
```

`CODE_CONTRACT.md` is the required two-column mapping. `AI_AUDIT.md` records the slide/runtime mismatch and verification limits. Native WebMCP remains to be checked manually on a supporting browser build; fallback and mocked lifecycle are tested. `llms.txt` and `robots.txt` are available at the website root.
