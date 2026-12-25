const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const config = require("../config/index");
const User = require("../models/user");

function issueSession(user, res) {
  const { email, firstName, lastName } = user;
  const token = jwt.sign({ userId: user.id }, config.jwtSecret, { expiresIn: "1h" });
  res.json({ token, _id: user.id, email, firstname: firstName, lastname: lastName });
}

module.exports = {
  async register(req, res, next) {
    try {
      const { email, password, firstname, lastname } = req.body;
      if (![email, password, firstname, lastname].every(s => typeof s === "string" && s.trim())) {
        return res.status(400).json({ message: "Please enter all fields" });
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return res.status(400).json({ message: "Incorrect email format" });
      }
      if (password.length < 6 || Buffer.byteLength(password) > 72) {
        return res.status(400).json({ message: "Choose a password with at least 6 characters and at most 72 bytes." });
      }
      if (await User.findOne({ email })) {
        return res.status(400).json({ message: "An account with this email already exists." });
      }
      const user = await User.create({
        email, firstName: firstname, lastName: lastname, password: await bcrypt.hash(password, 10)
      });
      issueSession(user, res);
    } catch (err) { next(err); }
  },

  async login(req, res, next) {
    try {
      const { email, password } = req.body;
      if (typeof email !== "string" || typeof password !== "string") return res.sendStatus(400);
      const user = await User.findOne({ email });
      if (!user || !await bcrypt.compare(password, user.password)) {
        return res.status(401).json({ message: "Incorrect email or password." });
      }
      issueSession(user, res);
    } catch (err) { next(err); }
  },

  async getUser(req, res, next) {
    try {
      const user = await User.findById(req.userId).select("-password");
      if (!user) return res.sendStatus(401);
      res.json(user);
    } catch (err) { next(err); }
  }
};
