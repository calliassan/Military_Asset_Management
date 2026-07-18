const prisma = require("../prisma/client");

exports.create = async (tx, data) => {
  return await tx.assignment.create({
    data,
    include: {
      base: true,
      equipment: true,
      user: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },
    },
  });
};

exports.findById = async (id) => {
  return await prisma.assignment.findUnique({
    where: {
      id,
    },
    include: {
      base: true,
      equipment: true,
      user: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },
    },
  });
};

exports.findAll = async ({
  page = 1,
  limit = 10,
  baseId,
  equipmentId,
  type,
  startDate,
  endDate,
}) => {
  const where = {
    ...(baseId && { baseId }),
    ...(equipmentId && { equipmentId }),
    ...(type && { type }),
    ...((startDate || endDate) && {
      createdAt: {
        ...(startDate && {
          gte: new Date(startDate),
        }),
        ...(endDate && {
          lte: new Date(endDate),
        }),
      },
    }),
  };

  const [assignments, total] = await Promise.all([
    prisma.assignment.findMany({
      where,
      include: {
        base: true,
        equipment: true,
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
      skip: (page - 1) * limit,
      take: limit,
      orderBy: {
        createdAt: "desc",
      },
    }),
    prisma.assignment.count({
      where,
    }),
  ]);

  return {
    assignments,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
  };
};

exports.getAssignedQuantity = async (filter = {}) => {
  const result = await prisma.assignment.aggregate({
    where: {
      ...filter,
      type: "ASSIGNED",
    },
    _sum: {
      quantity: true,
    },
  });

  return result._sum.quantity || 0;
};

exports.getExpendedQuantity = async (filter = {}) => {
  const result = await prisma.assignment.aggregate({
    where: {
      ...filter,
      type: "EXPENDED",
    },
    _sum: {
      quantity: true,
    },
  });

  return result._sum.quantity || 0;
};

exports.getRecentAssignments = async (limit = 5) => {
  return await prisma.assignment.findMany({
    take: limit,
    orderBy: {
      createdAt: "desc",
    },
    include: {
      base: true,
      equipment: true,
      user: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },
    },
  });
};

exports.exists = async (id) => {
  const count = await prisma.assignment.count({
    where: {
      id,
    },
  });

  return count > 0;
};
