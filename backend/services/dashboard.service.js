const dashboardRepository = require("../repositories/dashboard.repository");

exports.getDashboard = async (query, user) => {
  const { startDate, endDate, equipmentId, baseId } = query;

  const filter = {
    startDate,
    endDate,
    equipmentId,
    baseId: user.role === "ADMIN" ? baseId : user.baseId,
  };

  return await dashboardRepository.getDashboard(filter);
};
