const auditRepository = require("../repositories/audit.repository");
const ApiError = require("../utils/ApiError");

exports.getAll = async (query) => {
  const page = Number(query.page) || 1;
  const limit = Number(query.limit) || 10;

  return await auditRepository.findAll({
    page,
    limit,
    action: query.action,
    tableName: query.tableName,
    userId: query.userId,
    startDate: query.startDate,
    endDate: query.endDate,
  });
};

exports.getById = async (id) => {
  const log = await auditRepository.findById(id);

  if (!log) {
    throw new ApiError(404, "Audit log not found.");
  }

  return log;
};
