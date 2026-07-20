const express = require("express");

const router = express.Router();

const controller = require("../controllers/inventory.controller");

const auth = require("../middleware/auth.middleware");

router.get("/", auth, controller.getInventory);

router.get("/:id", auth, controller.getById);

router.get("/base/:baseId", auth, controller.getInventoryByBase);

router.get("/equipment/:equipmentId", auth, controller.getInventoryByEquipment);

router.get("/low-stock/list", auth, controller.getLowStock);

router.get("/summary/dashboard", auth, controller.getSummary);

module.exports = router;
