# Cinder

[Open Cinder in your browser](https://bluvolpe.github.io/cinder/)

Rate movies as **Good**, **Okay** or **Bad** and get suggestions based on your genre preferences. Skip a movie without rating it, bookmark it for later, or find a film by title, director, actor or year. Select a title under **My ratings** to change or remove a rating.

## Browser edition

GitHub Pages serves only `docs/` from the `main` branch. The browser edition uses the existing Cinder catalog. It needs no database, account, API key or build server. Ratings, watchlist, skips and the current selection stay in this browser on this device. Clearing site data clears that history. If storage is unavailable, Cinder shows a warning and works for the current session. Posters use the original Amazon-hosted URLs with local illustrations as a fallback.

Open `docs/index.html` directly, or run the following from the project root and visit [localhost](http://127.0.0.1:8080).

```sh
python3 -m http.server 8080 --bind 127.0.0.1 --directory docs
```

### Updating the catalog

Edit `JSONdatabase/movies.json`, regenerate the browser snapshot and commit both files. The generator keeps one movie per IMDb ID, drops non-movie entries and failed lookups, and exports only the fields displayed or searched by Cinder.

```sh
node tools/catalog.js
node tools/catalog.js --check
node --test tests/taste.test.js
```

Use Node 20 or newer for the tests. The optional `node tests/browser.cjs` suite uses Playwright with Chromium and a temporary local server at the same path as the live site. Set `CHROMIUM_PATH` for a custom executable. The tests block external poster loading and exercise discovery, filtering, ratings, recommendations and storage at three viewport sizes.

### Recommendations

A Good rating earns two points, Okay earns one and Bad earns zero. My ratings shows the percentage of possible points earned by each genre. For you ranks unrated films using the genres you rated, with less weight on small samples. IMDb scores from the catalog break ties. The Express server and browser edition share this logic in `docs/taste.js`.

## Account edition

The original React client and Express/MongoDB API live in the same repository. The code under `client/` uses the development proxy or a same-origin production server. These accounts and reviews are separate from browser-local data.

For local account development, copy `.env.example` to `.env`, set a new private `JWT_SECRET`, and point `MONGODB_URI` to your MongoDB instance. Keep credentials out of the public files and Git history. Never reuse credentials previously checked into this project.

```sh
npm install
npm start
```

The default development ports are 3000 for the React client and 3001 for Express. This edition retains the original legacy dependency stack. Review and update those dependencies before running a public account service.

[Project repository](https://github.com/BluVolpe/cinder) · [MIT license](https://opensource.org/licenses/MIT)
