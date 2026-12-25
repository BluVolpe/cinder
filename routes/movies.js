const router = require("express").Router();
const auth = require("../middleware/auth");
const User = require("../models/user");
const taste = require("../docs/taste");
const movies = taste.movies(require("../JSONdatabase/movies.json").movies);

router.get("/filter", (req, res) => {
  const selected = Object.keys(req.query).filter(key => req.query[key] === "on");
  res.json({ movies: selected.length ? movies.filter(movie =>
    taste.genres(movie).some(g => selected.includes(g.toLowerCase()))) : movies });
});

router.get("/stats", auth, async (req, res, next) => {
  try {
    const user = await User.findById(req.userId);
    if (!user) return res.sendStatus(404);
    const profile = taste.profile(movies, taste.reviews(user.reviews));
    res.json(Object.fromEntries(profile.map(({genre, score}) => [genre, score])));
  } catch (err) { next(err); }
});

router.post("/", auth, async (req, res, next) => {
  const { id, ratingOption } = req.body;
  const film = movies.find(m => m.imdbID === id);
  if (!film || !taste.gradeOK(ratingOption)) return res.sendStatus(400);
  try {
    const user = await User.findById(req.userId);
    if (!user) return res.sendStatus(404);
    user.reviews = user.reviews.filter(r => r.imbdId !== id);
    user.reviews.push({ imbdId: id, ratingOption, movieGenres: film.Genre });
    await user.save();
    res.json({ok: true});
  } catch (err) { next(err); }
});

module.exports = router;
