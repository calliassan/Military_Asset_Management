const authService = require("../services/auth.service");
const ApiResponse = require("../utils/ApiResponse");
const catchAsync = require("../utils/catchAsync");

exports.register = catchAsync(async (req, res) => {
  const user = await authService.register(req.body);

  return ApiResponse.created(res, user, "User registered successfully");
});

exports.login = catchAsync(async (req, res) => {
  const data = await authService.login(req.body);

  return ApiResponse.success(res, data, "Login successful");
});

exports.getProfile = catchAsync(async (req, res) => {
  const profile = await authService.getProfile(req.user.id);

  return ApiResponse.success(res, profile);
});
