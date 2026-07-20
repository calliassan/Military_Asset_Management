const express = require("express");

const router = express.Router();

const controller = require("../controllers/purchase.controller");

const auth = require("../middleware/auth.middleware");

const role = require("../middleware/role.middleware");

const validate = require("../middleware/validate.middleware");

const { purchaseSchema } = require("../validators/purchase.schema");

router.post(
  "/",
  auth,
  role("ADMIN", "LOGISTICS_OFFICER"),
  validate(purchaseSchema),
  controller.create,
);

router.get("/", auth, controller.getAll);

router.get("/:id", auth, controller.getById);

module.exports = router;
