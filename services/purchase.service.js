const prisma = require("../prisma/client");

const purchaseRepository = require("../repositories/purchase.repository");
const inventoryRepository = require("../repositories/inventory.repository");
const baseRepository = require("../repositories/base.repository");
const equipmentRepository = require("../repositories/equipment.repository");
const auditRepository = require("../repositories/audit.repository");

const ApiError = require("../utils/ApiError");

exports.create = async (payload, user) => {
  const { baseId, equipmentId, quantity, unitPrice, supplier } = payload;

  if (quantity <= 0) {
    throw new ApiError(400, "Quantity must be greater than zero");
  }

  const base = await baseRepository.findById(baseId);

  if (!base) {
    throw new ApiError(404, "Base not found");
  }

  const equipment = await equipmentRepository.findById(equipmentId);

  if (!equipment) {
    throw new ApiError(404, "Equipment not found");
  }

  return await prisma.$transaction(async (tx) => {
    const purchase = await purchaseRepository.create(tx, {
      baseId,

      equipmentId,

      quantity,

      unitPrice,

      supplier,

      createdBy: user.id,
    });

    let inventory = await inventoryRepository.findByBaseEquipment(
      tx,
      baseId,
      equipmentId,
    );

    if (!inventory) {
      inventory = await inventoryRepository.create(tx, {
        baseId,

        equipmentId,

        quantity,
      });
    } else {
      inventory = await inventoryRepository.updateQuantity(
        tx,

        inventory.id,

        inventory.quantity + quantity,
      );
    }

    await auditRepository.create(tx, {
      userId: user.id,

      action: "PURCHASE",

      tableName: "Purchase",

      recordId: purchase.id,

      oldData: null,

      newData: purchase,
    });

    return purchase;
  });
};

exports.getAll = async (query) => {
  const page = Number(query.page) || 1;

  const limit = Number(query.limit) || 10;

  const baseId = query.baseId || "";

  const equipmentId = query.equipmentId || "";

  const startDate = query.startDate;

  const endDate = query.endDate;

  return await purchaseRepository.findAll({
    page,

    limit,

    baseId,

    equipmentId,

    startDate,

    endDate,
  });
};

exports.getById = async (id) => {
  const purchase = await purchaseRepository.findById(id);

  if (!purchase) {
    throw new ApiError(404, "Purchase not found");
  }

  return purchase;
};
