const auditService = require("../services/audit.service");
const ApiResponse = require("../utils/ApiResponse");
const catchAsync = require("../utils/catchAsync");

exports.getAll = catchAsync(async (req, res) => {
  const logs = await auditService.getAll(req.query);

  return ApiResponse.success(res, logs);
});

exports.getById = catchAsync(async (req, res) => {
  const log = await auditService.getById(req.params.id);

  return ApiResponse.success(res, log);
});
