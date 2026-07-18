const express = require("express");

const router = express.Router();

const controller = require("../controllers/assignment.controller");

const auth = require("../middleware/auth.middleware");

const role = require("../middleware/role.middleware");

const validate = require("../middleware/validate.middleware");

const { assignmentSchema } = require("../validators/assignment.schema");

router.post(
  "/",
  auth,
  role("ADMIN", "LOGISTICS_OFFICER"),
  validate(assignmentSchema),
  controller.create,
);

router.get("/", auth, controller.getAll);

router.get("/:id", auth, controller.getById);

module.exports = router;
