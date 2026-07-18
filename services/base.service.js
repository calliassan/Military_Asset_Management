const baseRepository = require("../repositories/base.repository");
const ApiError = require("../utils/ApiError");

exports.create = async (payload) => {
  const { name, location } = payload;

  const existing = await baseRepository.findByName(name);

  if (existing) {
    throw new ApiError(409, "Base already exists");
  }

  return await baseRepository.create({
    name,
    location,
  });
};

exports.getAll = async (query) => {
  const page = Number(query.page) || 1;
  const limit = Number(query.limit) || 10;
  const search = query.search || "";

  return await baseRepository.findAll({
    page,
    limit,
    search,
  });
};

exports.getById = async (id) => {
  const base = await baseRepository.findById(id);

  if (!base) {
    throw new ApiError(404, "Base not found");
  }

  return base;
};

exports.update = async (id, payload) => {
  const base = await baseRepository.findById(id);

  if (!base) {
    throw new ApiError(404, "Base not found");
  }

  return await baseRepository.update(id, payload);
};

exports.remove = async (id) => {
  const base = await baseRepository.findById(id);

  if (!base) {
    throw new ApiError(404, "Base not found");
  }

  const users = await baseRepository.countUsers(id);

  if (users > 0) {
    throw new ApiError(
      400,
      "Cannot delete base because users are assigned to it.",
    );
  }

  const inventory = await baseRepository.countInventory(id);

  if (inventory > 0) {
    throw new ApiError(400, "Cannot delete base because inventory exists.");
  }

  await baseRepository.remove(id);

  return true;
};
