const test = require('node:test');
const assert = require('node:assert/strict');
const taste = require('../docs/taste');
const movies = taste.movies(require('../JSONdatabase/movies.json').movies);
const mini = [
  {imdbID:'tt1', Title:'One', Genre:'Comedy, Family'},
  {imdbID:'tt2', Title:'Two', Genre:'Drama'},
  {imdbID:'tt3', Title:'Three', Genre:'Family'},
  {imdbID:'tt4', Title:'Four', Genre:'Drama, Comedy'},
  {imdbID:'tt5', Title:'Five', Genre:'History'}
];

test('movies only, one row per ID, invalid responses ignored', () => {
  assert.equal(movies.length, new Set(movies.map(m => m.imdbID)).size);
  assert.ok(movies.length > 200);
  assert.ok(movies.every(m => m.Type === 'movie' && m.Title));
  assert.deepEqual(taste.movies([{},movies[0],movies[0]]), [movies[0]]);
});
test('last valid review wins and ratings have three grades', () => {
  assert.deepEqual(taste.reviews(['Good','Bad','Okay',null,'constructor'].map(ratingOption =>
    ({imbdId:'tt1',ratingOption}))), {tt1:'Okay'});
  assert.ok(!taste.gradeOK('__proto__'));
});
test('genre scores use all matching ratings', () => {
  const stats=taste.profile(mini,{tt1:'Good',tt2:'Okay',tt4:'Bad'});
  assert.deepEqual(stats.map(s=>[s.genre,s.score]),[['Family',1],['Comedy',.5],['Drama',.25]]);
});
test('a single genre is enough, rated movies are excluded and disliked genres score lower', () => {
  assert.deepEqual(taste.recommendations(mini,{}),[]);
  assert.equal(taste.recommendations(mini,{tt2:'Good'})[0].film.imdbID,'tt4');
  assert.deepEqual(taste.recommendations(mini,{tt1:'Good',tt2:'Bad',tt4:'Bad'}).map(s=>s.film.imdbID), ['tt3','tt5']);
  assert.equal(taste.recommendations(mini,{tt2:'Bad'}).at(-1).film.imdbID,'tt4');
});
test('every movie can be rated without repeats, including films missing metadata', () => {
  const ratings={};
  for(const film of movies) {
    ratings[film.imdbID]='Good';
    const ids = taste.recommendations(movies,ratings).map(p=>p.film.imdbID);
    assert.equal(ids.length,movies.length-Object.keys(ratings).length);
    assert.ok(!ids.some(id=>ratings[id]));
  }
});
