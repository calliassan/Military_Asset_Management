const equipmentService = require("../services/equipment.service");
const ApiResponse = require("../utils/ApiResponse");
const catchAsync = require("../utils/catchAsync");

exports.create = catchAsync(async (req, res) => {
    const equipment = await equipmentService.create(req.body);

    return ApiResponse.created(
        res,
        equipment,
        "Equipment created successfully"
    );
});

exports.getAll = catchAsync(async (req, res) => {
    const equipment = await equipmentService.getAll(req.query);

    return ApiResponse.success(res, equipment);
});

exports.getById = catchAsync(async (req, res) => {
    const equipment = await equipmentService.getById(req.params.id);

    return ApiResponse.success(res, equipment);
});

exports.update = catchAsync(async (req, res) => {
    const equipment = await equipmentService.update(
        req.params.id,
        req.body
    );

    return ApiResponse.success(
        res,
        equipment,
        "Equipment updated successfully"
    );
});

exports.remove = catchAsync(async (req, res) => {
    await equipmentService.remove(req.params.id);

    return ApiResponse.success(
        res,
        null,
        "Equipment deleted successfully"
    );
});