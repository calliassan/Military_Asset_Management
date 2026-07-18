const inventoryRepository = require("../repositories/inventory.repository");
const ApiError = require("../utils/ApiError");

exports.getInventory = async (query) => {
  const page = Number(query.page) || 1;
  const limit = Number(query.limit) || 10;

  const search = query.search || "";
  const baseId = query.baseId || "";
  const equipmentId = query.equipmentId || "";
  const lowStock = query.lowStock === "true";

  return await inventoryRepository.findAll({
    page,
    limit,
    search,
    baseId,
    equipmentId,
    lowStock,
  });
};

exports.getById = async (id) => {
  const inventory = await inventoryRepository.findById(id);

  if (!inventory) {
    throw new ApiError(404, "Inventory not found");
  }

  return inventory;
};

exports.getInventoryByBase = async (baseId) => {
  return await inventoryRepository.findByBase(baseId);
};

exports.getInventoryByEquipment = async (equipmentId) => {
  return await inventoryRepository.findByEquipment(equipmentId);
};

exports.getLowStock = async () => {
  return await inventoryRepository.findLowStock();
};

exports.getSummary = async () => {
  const summary = await inventoryRepository.getSummary();

  return {
    totalAssets: summary.totalAssets,

    totalEquipment: summary.totalEquipment,

    totalBases: summary.totalBases,

    lowStockItems: summary.lowStockItems,
  };
};

exports.adjustQuantity = async (inventoryId, quantity, operation) => {
  const inventory = await inventoryRepository.findById(inventoryId);

  if (!inventory) {
    throw new ApiError(404, "Inventory not found");
  }

  let newQuantity = inventory.quantity;

  switch (operation) {
    case "ADD":
      newQuantity += quantity;

      break;

    case "SUBTRACT":
      if (inventory.quantity < quantity) {
        throw new ApiError(400, "Insufficient inventory");
      }

      newQuantity -= quantity;

      break;

    default:
      throw new ApiError(400, "Invalid inventory operation");
  }

  return await inventoryRepository.updateQuantity(inventoryId, newQuantity);
};
