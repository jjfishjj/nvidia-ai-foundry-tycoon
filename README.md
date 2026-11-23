# NVIDIA AI Foundry Tycoon｜AI 算力工廠

以 React、Vite 與 Three.js 製作的 AI 算力工廠經營遊戲。

## 本機執行

需求：Node.js 20 或更新版本。

```bash
npm ci
npm run dev
```

## 建置

```bash
npm ci
npx vite build --outDir dist --emptyOutDir
```

產物會放在 `dist/`。GitHub Actions 會在推送至 `main` 時自動建置並發布至 GitHub Pages；Pull request 會執行建置檢查，但不會發布。
