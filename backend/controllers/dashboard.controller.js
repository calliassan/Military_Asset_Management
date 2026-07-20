const dashboardService = require("../services/dashboard.service");
const ApiResponse = require("../utils/ApiResponse");
const catchAsync = require("../utils/catchAsync");

exports.getDashboard = catchAsync(async (req, res) => {
  const dashboard = await dashboardService.getDashboard(req.query, req.user);

  return ApiResponse.success(res, dashboard);
});
