const express = require("express");

const router = express.Router();

const controller = require("../controllers/audit.controller");

const auth = require("../middleware/auth.middleware");

router.get("/", auth, controller.getAll);

router.get("/:id", auth, controller.getById);

module.exports = router;
