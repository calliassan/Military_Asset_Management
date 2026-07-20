const inventoryService = require("../services/inventory.service");
const ApiResponse = require("../utils/ApiResponse");
const catchAsync = require("../utils/catchAsync");

exports.getInventory = catchAsync(async (req, res) => {
  const data = await inventoryService.getInventory(req.query);
  return ApiResponse.success(res, data);
});

exports.getById = catchAsync(async (req, res) => {
  const data = await inventoryService.getById(req.params.id);
  return ApiResponse.success(res, data);
});

exports.getInventoryByBase = catchAsync(async (req, res) => {
  const data = await inventoryService.getInventoryByBase(req.params.baseId);
  return ApiResponse.success(res, data);
});

exports.getInventoryByEquipment = catchAsync(async (req, res) => {
  const data = await inventoryService.getInventoryByEquipment(
    req.params.equipmentId,
  );
  return ApiResponse.success(res, data);
});

exports.getLowStock = catchAsync(async (req, res) => {
  const data = await inventoryService.getLowStock();
  return ApiResponse.success(res, data);
});

exports.getSummary = catchAsync(async (req, res) => {
  const data = await inventoryService.getSummary();
  return ApiResponse.success(res, data);
});
