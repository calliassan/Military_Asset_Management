const express = require("express");

const router = express.Router();

const controller = require("../controllers/equipment.controller");

const auth = require("../middleware/auth.middleware");

const role = require("../middleware/role.middleware");

const validate = require("../middleware/validate.middleware");

const { equipmentSchema } = require("../validators/equipment.schema");

router.post(
  "/",
  auth,
  role("ADMIN"),
  validate(equipmentSchema),
  controller.create,
);

router.get("/", auth, controller.getAll);

router.get("/:id", auth, controller.getById);

router.put(
  "/:id",
  auth,
  role("ADMIN"),
  validate(equipmentSchema),
  controller.update,
);

router.delete("/:id", auth, role("ADMIN"), controller.remove);

module.exports = router;
