const express = require("express");
const router = express.Router();

const routes = [
  ["auth", "./auth.routes"],
  ["bases", "./base.routes"],
  ["equipment", "./equipment.routes"],
  ["inventory", "./inventory.routes"],
  ["purchases", "./purchase.routes"],
  ["transfers", "./transfer.routes"],
  ["assignments", "./assignment.routes"],
  ["dashboard", "./dashboard.routes"],
];

for (const [path, file] of routes) {
  const mod = require(file);
  console.log(path, typeof mod);

  if (typeof mod !== "function") {
    throw new Error(`${file} is not exporting an Express router`);
  }

  router.use(`/${path}`, mod);
}

module.exports = router;
