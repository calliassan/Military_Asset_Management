const prisma = require("../prisma/client");

const transferRepository = require("../repositories/transfer.repository");
const inventoryRepository = require("../repositories/inventory.repository");
const baseRepository = require("../repositories/base.repository");
const equipmentRepository = require("../repositories/equipment.repository");
const auditRepository = require("../repositories/audit.repository");

const ApiError = require("../utils/ApiError");

exports.transfer = async (payload, user) => {
  const { fromBaseId, toBaseId, equipmentId, quantity, remarks } = payload;

  if (fromBaseId === toBaseId) {
    throw new ApiError(400, "Source and destination base cannot be the same.");
  }

  if (quantity <= 0) {
    throw new ApiError(400, "Quantity must be greater than zero.");
  }

  // Validate source base
  const sourceBase = await baseRepository.findById(fromBaseId);
  if (!sourceBase) {
    throw new ApiError(404, "Source base not found.");
  }

  // Validate destination base
  const destinationBase = await baseRepository.findById(toBaseId);
  if (!destinationBase) {
    throw new ApiError(404, "Destination base not found.");
  }

  // Validate equipment
  const equipment = await equipmentRepository.findById(equipmentId);
  if (!equipment) {
    throw new ApiError(404, "Equipment not found.");
  }

  return await prisma.$transaction(
    async (tx) => {
      console.log("========== TRANSFER START ==========");

      console.log("1. Fetching source inventory...");
      const sourceInventory = await inventoryRepository.findByBaseEquipment(
        tx,
        fromBaseId,
        equipmentId,
      );

      if (!sourceInventory) {
        throw new ApiError(400, "Equipment not available in source base.");
      }

      console.log("2. Source inventory found");

      if (sourceInventory.quantity < quantity) {
        throw new ApiError(400, "Insufficient inventory.");
      }

      console.log("3. Updating source inventory...");
      await inventoryRepository.updateQuantity(
        tx,
        sourceInventory.id,
        sourceInventory.quantity - quantity,
      );

      console.log("4. Checking destination inventory...");
      let destinationInventory = await inventoryRepository.findByBaseEquipment(
        tx,
        toBaseId,
        equipmentId,
      );

      if (!destinationInventory) {
        console.log("5. Destination inventory not found. Creating...");

        destinationInventory = await inventoryRepository.create(tx, {
          baseId: toBaseId,
          equipmentId,
          quantity,
        });

        console.log("6. Destination inventory created");
      } else {
        console.log("5. Updating destination inventory...");

        destinationInventory = await inventoryRepository.updateQuantity(
          tx,
          destinationInventory.id,
          destinationInventory.quantity + quantity,
        );

        console.log("6. Destination inventory updated");
      }

      console.log("7. Creating transfer record...");

      const transfer = await transferRepository.create(tx, {
        fromBaseId,
        toBaseId,
        equipmentId,
        quantity,
        remarks,
        transferredBy: user.id,
      });

      console.log("8. Transfer created");

      console.log("9. Creating audit log...");

      await auditRepository.create(tx, {
        userId: user.id,
        action: "TRANSFER",
        tableName: "Transfer",
        recordId: transfer.id,
        oldData: {
          sourceQuantity: sourceInventory.quantity,
          destinationQuantity: destinationInventory.quantity - quantity,
        },
        newData: {
          sourceQuantity: sourceInventory.quantity - quantity,
          destinationQuantity: destinationInventory.quantity,
        },
      });

      console.log("10. Audit log created");
      console.log("========== TRANSFER COMPLETE ==========");

      return transfer;
    },
    {
      maxWait: 10000,
      timeout: 20000,
    },
  );
};

exports.getAll = async (query) => {
  const page = Number(query.page) || 1;
  const limit = Number(query.limit) || 10;

  return await transferRepository.findAll({
    page,
    limit,
    fromBaseId: query.fromBaseId,
    toBaseId: query.toBaseId,
    equipmentId: query.equipmentId,
    startDate: query.startDate,
    endDate: query.endDate,
  });
};

exports.getById = async (id) => {
  const transfer = await transferRepository.findById(id);

  if (!transfer) {
    throw new ApiError(404, "Transfer not found.");
  }

  return transfer;
};
