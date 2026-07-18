const purchaseService = require("../services/purchase.service");
const ApiResponse = require("../utils/ApiResponse");
const catchAsync = require("../utils/catchAsync");

exports.create = catchAsync(async (req, res) => {
  const purchase = await purchaseService.create(req.body, req.user);

  return ApiResponse.created(res, purchase, "Purchase recorded successfully");
});

exports.getAll = catchAsync(async (req, res) => {
  const purchases = await purchaseService.getAll(req.query);

  return ApiResponse.success(res, purchases);
});

exports.getById = catchAsync(async (req, res) => {
  const purchase = await purchaseService.getById(req.params.id);

  return ApiResponse.success(res, purchase);
});
