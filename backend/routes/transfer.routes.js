const express = require("express");

const router = express.Router();

const controller = require("../controllers/transfer.controller");

const auth = require("../middleware/auth.middleware");

const role = require("../middleware/role.middleware");

const validate = require("../middleware/validate.middleware");

const { transferSchema } = require("../validators/transfer.schema");

router.post(
  "/",
  auth,
  role("ADMIN", "LOGISTICS_OFFICER"),
  validate(transferSchema),
  controller.transfer,
);

router.get("/", auth, controller.getAll);

router.get("/:id", auth, controller.getById);

module.exports = router;
