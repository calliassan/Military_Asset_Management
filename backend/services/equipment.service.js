const equipmentRepository = require("../repositories/equipment.repository");
const ApiError = require("../utils/ApiError");

exports.create = async (payload) => {
  const { name, category, description } = payload;

  const existing = await equipmentRepository.findByName(name);

  if (existing) {
    throw new ApiError(409, "Equipment already exists");
  }

  return await equipmentRepository.create({
    name,
    category,
    description,
  });
};

exports.getAll = async (query) => {
  const page = Number(query.page) || 1;
  const limit = Number(query.limit) || 10;

  const search = query.search || "";
  const category = query.category || "";

  return await equipmentRepository.findAll({
    page,
    limit,
    search,
    category,
  });
};

exports.getById = async (id) => {
  const equipment = await equipmentRepository.findById(id);

  if (!equipment) {
    throw new ApiError(404, "Equipment not found");
  }

  return equipment;
};

exports.update = async (id, payload) => {
  const equipment = await equipmentRepository.findById(id);

  if (!equipment) {
    throw new ApiError(404, "Equipment not found");
  }

  if (payload.name && payload.name !== equipment.name) {
    const duplicate = await equipmentRepository.findByName(payload.name);

    if (duplicate) {
      throw new ApiError(409, "Equipment with this name already exists");
    }
  }

  return await equipmentRepository.update(id, payload);
};

exports.remove = async (id) => {
  const equipment = await equipmentRepository.findById(id);

  if (!equipment) {
    throw new ApiError(404, "Equipment not found");
  }

  const inventoryCount = await equipmentRepository.countInventory(id);

  if (inventoryCount > 0) {
    throw new ApiError(
      400,
      "Cannot delete equipment because it exists in inventory.",
    );
  }

  const purchaseCount = await equipmentRepository.countPurchases(id);

  if (purchaseCount > 0) {
    throw new ApiError(
      400,
      "Cannot delete equipment because purchase history exists.",
    );
  }

  const transferCount = await equipmentRepository.countTransfers(id);

  if (transferCount > 0) {
    throw new ApiError(
      400,
      "Cannot delete equipment because transfer history exists.",
    );
  }

  await equipmentRepository.remove(id);

  return true;
};
