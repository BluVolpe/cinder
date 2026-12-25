const router = require("express").Router();
router.use("/auth", require("./auth"));
router.use("/movies", require("./movies"));
router.use("/user", require("./userMovies"));
module.exports = router;
