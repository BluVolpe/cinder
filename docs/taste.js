/* Shared scoring for the static browser and the optional Express API. */
(function () {
  'use strict';
  const grades = Object.freeze({Good: 2, Okay: 1, Bad: 0});
  const genres = film => film.Genre && film.Genre !== 'N/A' ? film.Genre.split(/,\s*/) : [];
  const movies = rows => [...new Map(rows.filter(m => m.Type === 'movie' && m.Title &&
    /^tt\d+$/.test(m.imdbID)).map(m => [m.imdbID, m])).values()];
  const gradeOK = value => typeof value === 'string' && Object.hasOwn(grades, value);

  function reviews(rows) {
    // The historical schema spells the key imbdId. Keep existing users' data.
    return Object.fromEntries(rows.filter(r => r.imbdId && gradeOK(r.ratingOption))
      .map(r => [r.imbdId, r.ratingOption]));
  }

  function profile(catalog, ratings) {
    const result = new Map();
    for (const film of catalog) {
      const grade = ratings[film.imdbID];
      if (!gradeOK(grade)) continue;
      for (const genre of genres(film)) {
        const stat = result.get(genre) || { genre, count: 0, total: 0 };
        stat.count++;
        stat.total += grades[grade];
        result.set(genre, stat);
      }
    }
    return [...result.values()].map(stat => ({
      ...stat, score: stat.total / (stat.count * 2),
      // Two neutral observations keep a single rating from dominating.
      preference: (stat.total - stat.count) / (stat.count + 2)
    })).sort((a, b) => b.score - a.score || b.count - a.count || a.genre.localeCompare(b.genre));
  }

  function recommendations(catalog, ratings) {
    const prefs = new Map(profile(catalog, ratings).map(s => [s.genre, s.preference]));
    if (!Object.values(ratings).some(gradeOK)) return [];
    return catalog.filter(m => !gradeOK(ratings[m.imdbID])).map(film => {
      const tags = genres(film);
      const affinity = tags.map(g => prefs.get(g) || 0).reduce((sum, n) => sum + n, 0);
      const reasons = tags.filter(g => prefs.get(g) > 0).sort((a, b) => prefs.get(b) - prefs.get(a));
      const score = tags.length ? affinity / Math.sqrt(tags.length) : -2;
      return {film, score, reasons};
    }).sort((a, b) => b.score - a.score ||
      (parseFloat(b.film.imdbRating) || 0) - (parseFloat(a.film.imdbRating) || 0) ||
      a.film.Title.localeCompare(b.film.Title));
  }

  const api = {movies, grades, genres, gradeOK, reviews, profile, recommendations};
  if (typeof module !== 'undefined') module.exports = api;
  else window.CinderTaste = api;
})();
