const prisma = require("../prisma/client");

exports.findAll = async ({
  page = 1,
  limit = 10,
  search = "",
  baseId = "",
  equipmentId = "",
  lowStock = false,
}) => {
  const where = {
    ...(baseId && { baseId }),

    ...(equipmentId && { equipmentId }),

    ...(lowStock && {
      quantity: {
        lte: 10,
      },
    }),

    ...(search && {
      equipment: {
        name: {
          contains: search,

          mode: "insensitive",
        },
      },
    }),
  };

  const [inventory, total] = await Promise.all([
    prisma.inventory.findMany({
      where,

      include: {
        base: true,

        equipment: true,
      },

      skip: (page - 1) * limit,

      take: limit,

      orderBy: {
        updatedAt: "desc",
      },
    }),

    prisma.inventory.count({
      where,
    }),
  ]);

  return {
    inventory,

    pagination: {
      total,

      page,

      limit,

      totalPages: Math.ceil(total / limit),
    },
  };
};

exports.findById = async (id) => {
  return await prisma.inventory.findUnique({
    where: {
      id,
    },

    include: {
      base: true,

      equipment: true,
    },
  });
};

exports.findByBase = async (baseId) => {
  return await prisma.inventory.findMany({
    where: {
      baseId,
    },

    include: {
      equipment: true,
    },

    orderBy: {
      updatedAt: "desc",
    },
  });
};

exports.findByEquipment = async (equipmentId) => {
  return await prisma.inventory.findMany({
    where: {
      equipmentId,
    },

    include: {
      base: true,
    },

    orderBy: {
      updatedAt: "desc",
    },
  });
};

exports.findLowStock = async () => {
  return await prisma.inventory.findMany({
    where: {
      quantity: {
        lte: 10,
      },
    },

    include: {
      base: true,

      equipment: true,
    },
  });
};

exports.getSummary = async () => {
  const [totalAssets, totalEquipment, totalBases, lowStockItems] =
    await Promise.all([
      prisma.inventory.aggregate({
        _sum: {
          quantity: true,
        },
      }),

      prisma.equipment.count(),

      prisma.base.count(),

      prisma.inventory.count({
        where: {
          quantity: {
            lte: 10,
          },
        },
      }),
    ]);

  return {
    totalAssets: totalAssets._sum.quantity || 0,

    totalEquipment,

    totalBases,

    lowStockItems,
  };
};

exports.findByBaseEquipment = async (tx, baseId, equipmentId) => {
  return await tx.inventory.findFirst({
    where: {
      baseId,

      equipmentId,
    },
  });
};

exports.create = async (tx, data) => {
  return await tx.inventory.create({
    data,
  });
};

exports.updateQuantity = async (tx, id, quantity) => {
  return await tx.inventory.update({
    where: {
      id,
    },

    data: {
      quantity,
    },
  });
};

exports.exists = async (id) => {
  const count = await prisma.inventory.count({
    where: {
      id,
    },
  });

  return count > 0;
};
