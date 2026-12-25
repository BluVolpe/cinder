const router = require("express").Router();
const auth = require("../middleware/auth");
const User = require("../models/user");
const taste = require("../docs/taste");
const movies = taste.movies(require("../JSONdatabase/movies.json").movies);

router.get(["/movies/:user", "/recommended/:user"], auth, async (req, res, next) => {
  if (req.params.user !== req.userId) return res.sendStatus(403);
  try {
    const user = await User.findById(req.userId);
    if (!user) return res.sendStatus(404);
    if (req.path.startsWith("/movies/")) return res.json({ movies: user.reviews });
    const ranked = taste.recommendations(movies, taste.reviews(user.reviews));
    res.json({ recommendedMovies: ranked.slice(0, 12).map(r => r.film) });
  } catch (err) { next(err); }
});

module.exports = router;
