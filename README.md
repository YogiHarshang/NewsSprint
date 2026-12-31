# NewsSprint – React news website

Features: category headlines, keyword search, multilingual news, country filters, light/dark theme, persistent bookmarks, refresh and responsive Bootstrap layout.

## Run on Windows
1. Install Node.js LTS from https://nodejs.org/.
2. Open the extracted `newssite` folder in VS Code.
3. In the VS Code terminal run `npm install`.
4. Get your API key from https://gnews.io/ (the API used by the original project, not Google News API).
5. Copy `.env.example` to `.env` in the same folder as `package.json`. Set `REACT_APP_GNEWS_KEY=your_actual_key` (no spaces or quotes).
6. Run `npm start` and open http://localhost:3000.

News search searches the GNews catalog, not just visible cards. Language changes request original-language articles; they do not translate articles or interface labels. Country and language combinations can return no results. Bookmarks and settings use browser local storage. The client-side API key is visible to browser users; use a backend proxy for production. API quotas, availability and browser access depend on your GNews plan. Internet access is required for news and initial package installation.

Use `npm run build` to create a production build. The ZIP excludes node_modules and build output to keep it small; npm install restores dependencies.
