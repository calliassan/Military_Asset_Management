const assignmentService = require("../services/assignment.service");
const ApiResponse = require("../utils/ApiResponse");
const catchAsync = require("../utils/catchAsync");

exports.create = catchAsync(async (req, res) => {
  const assignment = await assignmentService.create(req.body, req.user);

  return ApiResponse.created(
    res,
    assignment,
    "Assignment completed successfully",
  );
});

exports.getAll = catchAsync(async (req, res) => {
  const assignments = await assignmentService.getAll(req.query);

  return ApiResponse.success(res, assignments);
});

exports.getById = catchAsync(async (req, res) => {
  const assignment = await assignmentService.getById(req.params.id);

  return ApiResponse.success(res, assignment);
});
