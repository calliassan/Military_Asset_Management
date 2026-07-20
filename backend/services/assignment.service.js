const prisma = require("../prisma/client");

const assignmentRepository = require("../repositories/assignment.repository");
const inventoryRepository = require("../repositories/inventory.repository");
const auditRepository = require("../repositories/audit.repository");

const ApiError = require("../utils/ApiError");

exports.create = async (payload, user) => {
  const { baseId, equipmentId, assignedTo, quantity, type, remarks } = payload;

  if (!["ASSIGNED", "EXPENDED"].includes(type)) {
    throw new ApiError(400, "Invalid assignment type.");
  }

  if (quantity <= 0) {
    throw new ApiError(400, "Quantity must be greater than zero.");
  }

  return await prisma.$transaction(async (tx) => {
    const inventory = await inventoryRepository.findByBaseEquipment(
      tx,
      baseId,
      equipmentId,
    );

    if (!inventory) {
      throw new ApiError(404, "Inventory not found.");
    }

    if (inventory.quantity < quantity) {
      throw new ApiError(400, "Insufficient inventory.");
    }

    // Reduce inventory
    await inventoryRepository.updateQuantity(
      tx,
      inventory.id,
      inventory.quantity - quantity,
    );

    // Create assignment
    const assignment = await assignmentRepository.create(tx, {
      baseId,
      equipmentId,
      assignedTo,
      quantity,
      type,
      remarks,
      assignedBy: user.id,
    });

    // Audit Log
    // await auditRepository.create(tx, {
    //   userId: user.id,
    //   action: type === "ASSIGNED" ? "ASSIGNMENT" : "EXPENDITURE",
    //   tableName: "Assignment",
    //   recordId: assignment.id,
    //   oldData: {
    //     quantity: inventory.quantity,
    //   },
    //   newData: {
    //     quantity: inventory.quantity - quantity,
    //   },
    // });

    return assignment;
  });
};

exports.getAll = async (query) => {
  const page = Number(query.page) || 1;
  const limit = Number(query.limit) || 10;

  return await assignmentRepository.findAll({
    page,
    limit,
    baseId: query.baseId,
    equipmentId: query.equipmentId,
    type: query.type,
    startDate: query.startDate,
    endDate: query.endDate,
  });
};

exports.getById = async (id) => {
  const assignment = await assignmentRepository.findById(id);

  if (!assignment) {
    throw new ApiError(404, "Assignment not found.");
  }

  return assignment;
};
