const jwt = require("jsonwebtoken");
const config = require("../config/index");

module.exports = (req, res, next) => {
  const token = req.header("token") || (req.header("authorization") || "").replace(/^Bearer\s+/i, "");
  try {
    const session = jwt.verify(token, config.jwtSecret, { algorithms: ["HS256"] });
    if (typeof session.userId !== "string" || !session.userId) return res.sendStatus(401);
    req.userId = session.userId;
  } catch (_) {
    return res.status(401).json({ message: "Sign in again." });
  }
  next();
};
