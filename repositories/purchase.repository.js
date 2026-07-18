const prisma = require("../prisma/client");

exports.create = async (tx, data) => {
  return await tx.purchase.create({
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
  return await prisma.purchase.findUnique({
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
  startDate,
  endDate,
}) => {
  const where = {
    ...(baseId && { baseId }),
    ...(equipmentId && { equipmentId }),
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

  const [purchases, total] = await Promise.all([
    prisma.purchase.findMany({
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

    prisma.purchase.count({
      where,
    }),
  ]);

  return {
    purchases,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
  };
};

exports.getTotalPurchased = async (filter = {}) => {
  const result = await prisma.purchase.aggregate({
    where: filter,
    _sum: {
      quantity: true,
    },
  });

  return result._sum.quantity || 0;
};

exports.getRecentPurchases = async (limit = 5) => {
  return await prisma.purchase.findMany({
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
        },
      },
    },
  });
};

exports.exists = async (id) => {
  const count = await prisma.purchase.count({
    where: {
      id,
    },
  });

  return count > 0;
};
