const baseService = require("../services/base.service");
const ApiResponse = require("../utils/ApiResponse");
const catchAsync = require("../utils/catchAsync");

exports.create = catchAsync(async (req, res) => {
  const base = await baseService.create(req.body);

  return ApiResponse.created(res, base, "Base created successfully");
});

exports.getAll = catchAsync(async (req, res) => {
  const bases = await baseService.getAll(req.query);

  return ApiResponse.success(res, bases);
});

exports.getById = catchAsync(async (req, res) => {
  const base = await baseService.getById(req.params.id);

  return ApiResponse.success(res, base);
});

exports.update = catchAsync(async (req, res) => {
  const base = await baseService.update(req.params.id, req.body);

  return ApiResponse.success(res, base, "Base updated successfully");
});

exports.remove = catchAsync(async (req, res) => {
  await baseService.remove(req.params.id);

  return ApiResponse.success(res, null, "Base deleted successfully");
});
