const transferService = require("../services/transfer.service");
const ApiResponse = require("../utils/ApiResponse");
const catchAsync = require("../utils/catchAsync");

exports.transfer = catchAsync(async (req, res) => {
  const transfer = await transferService.transfer(req.body, req.user);

  return ApiResponse.created(res, transfer, "Transfer completed successfully");
});

exports.getAll = catchAsync(async (req, res) => {
  const transfers = await transferService.getAll(req.query);

  return ApiResponse.success(res, transfers);
});

exports.getById = catchAsync(async (req, res) => {
  const transfer = await transferService.getById(req.params.id);

  return ApiResponse.success(res, transfer);
});
