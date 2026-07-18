const express = require("express");
const router = express.Router();

const controller = require("../controllers/base.controller");

const auth = require("../middleware/auth.middleware");
const role = require("../middleware/role.middleware");
const validate = require("../middleware/validate.middleware");

const {
  createBaseSchema,
  updateBaseSchema,
} = require("../validators/base.schema");

// Create Base
router.post(
  "/",
  auth,
  role("ADMIN"),
  validate(createBaseSchema),
  controller.create,
);

// Get All Bases
router.get("/", auth, controller.getAll);

// Get Base By ID
router.get("/:id", auth, controller.getById);

// Update Base
router.put(
  "/:id",
  auth,
  role("ADMIN"),
  validate(updateBaseSchema),
  controller.update,
);

router.delete("/:id", auth, role("ADMIN"), controller.remove);

module.exports = router;
