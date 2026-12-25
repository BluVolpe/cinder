// Generate the public snapshot from the checked-in catalog without movie API credentials.
const fs = require('node:fs');
const path = require('node:path');
const {movies} = require('../docs/taste');
const source = require('../JSONdatabase/movies.json').movies;
const keys = ['imdbID', 'Title', 'Year', 'Rated', 'Runtime', 'Genre', 'Director', 'Actors', 'Plot', 'imdbRating', 'Poster'];
const lines = movies(source).map(film => {
  const record = Object.fromEntries(keys.map(k => [k, film[k] || 'N/A']));
  if (!/^https:\/\/m\.media-amazon\.com\/images\/[A-Za-z0-9/.@_-]+$/.test(record.Poster)) record.Poster = '';
  return JSON.stringify(record).replace(/</g, '\\u003c');
});
const file = path.join(__dirname, '../docs/catalog.js');
const data = '// Generated with node tools/catalog.js\nwindow.CinderFilms = [\n' + lines.join(',\n') + '\n];\n';
if (process.argv.includes('--check')) {
  if (fs.readFileSync(file, 'utf8') !== data) throw Error('Run node tools/catalog.js to refresh the browser catalog');
} else {
  fs.writeFileSync(file, data);
}
console.log(lines.length + ' movies');
