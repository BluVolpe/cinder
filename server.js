const express = require("express");
const path = require("path");
const mongoose = require("mongoose");
require("dotenv").config();
const config = require("./config/index");
const routes = require("./routes");

const app = express();
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
const production = process.env.NODE_ENV === "production";
const client = path.join(__dirname, "client", "build");
if (production) app.use(express.static(client));
app.use(routes);
if (production) {
  app.get(["/", "/login", "/register", "/dashboard", "/pageone", "/recommended"],
    (_, res) => res.sendFile(path.join(client, "index.html")));
}
app.use((_, res) => res.sendStatus(404));
app.use((err, req, res, next) => {
  if (res.headersSent) return next(err);
  res.sendStatus(err.status === 400 ? 400 : 500);
});

async function start() {
  if (!config.MONGO_URI || !config.jwtSecret) {
    throw new Error("Set MONGODB_URI and JWT_SECRET in .env or open docs/index.html for local ratings.");
  }
  await mongoose.connect(config.MONGO_URI, {
    useNewUrlParser: true, useUnifiedTopology: true, useCreateIndex: true, useFindAndModify: false
  });
  const port = process.env.PORT || 3001;
  app.listen(port, () => console.log("Cinder listening on port", port));
}
start().catch(() => {
  console.error("Account server unavailable. Check your MongoDB connection and .env settings.");
  process.exitCode = 1;
});
