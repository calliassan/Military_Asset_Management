const prisma = require("../prisma/client");

exports.create = async (tx, data) => {
  return await tx.transfer.create({
    data,
    include: {
      fromBase: true,
      toBase: true,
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
  return await prisma.transfer.findUnique({
    where: {
      id,
    },
    include: {
      fromBase: true,
      toBase: true,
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
  fromBaseId,
  toBaseId,
  equipmentId,
  startDate,
  endDate,
}) => {
  const where = {
    ...(fromBaseId && { fromBaseId }),
    ...(toBaseId && { toBaseId }),
    ...(equipmentId && { equipmentId }),
    ...((startDate || endDate) && {
      createdAt: {
        ...(startDate && { gte: new Date(startDate) }),
        ...(endDate && { lte: new Date(endDate) }),
      },
    }),
  };

  const [transfers, total] = await Promise.all([
    prisma.transfer.findMany({
      where,
      include: {
        fromBase: true,
        toBase: true,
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

    prisma.transfer.count({
      where,
    }),
  ]);

  return {
    transfers,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
  };
};

exports.exists = async (id) => {
  const count = await prisma.transfer.count({
    where: {
      id,
    },
  });

  return count > 0;
};

exports.getRecentTransfers = async (limit = 5) => {
  return await prisma.transfer.findMany({
    take: limit,
    orderBy: {
      createdAt: "desc",
    },
    include: {
      fromBase: true,
      toBase: true,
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
