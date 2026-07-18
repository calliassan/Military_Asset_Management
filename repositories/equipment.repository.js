const prisma = require("../prisma/client");

exports.create = async (data) => {
  return await prisma.equipment.create({
    data,
  });
};

exports.findById = async (id) => {
  return await prisma.equipment.findUnique({
    where: {
      id,
    },

    include: {
      inventory: {
        include: {
          base: true,
        },
      },

      purchases: true,

      transfers: true,
    },
  });
};

exports.findByName = async (name) => {
  return await prisma.equipment.findFirst({
    where: {
      name: {
        equals: name,

        mode: "insensitive",
      },
    },
  });
};

exports.findAll = async ({
  page = 1,
  limit = 10,
  search = "",
  category = "",
}) => {
  const where = {
    ...(search && {
      name: {
        contains: search,

        mode: "insensitive",
      },
    }),

    ...(category && { category }),
  };

  const [equipment, total] = await Promise.all([
    prisma.equipment.findMany({
      where,

      include: {
        _count: {
          select: {
            inventory: true,

            purchases: true,

            transfers: true,
          },
        },
      },

      skip: (page - 1) * limit,

      take: limit,

      orderBy: {
        createdAt: "desc",
      },
    }),

    prisma.equipment.count({
      where,
    }),
  ]);

  return {
    equipment,

    pagination: {
      total,

      page,

      limit,

      totalPages: Math.ceil(total / limit),
    },
  };
};

exports.update = async (id, data) => {
  return await prisma.equipment.update({
    where: {
      id,
    },

    data,
  });
};

exports.remove = async (id) => {
  return await prisma.equipment.delete({
    where: {
      id,
    },
  });
};

exports.countInventory = async (equipmentId) => {
  return await prisma.inventory.count({
    where: {
      equipmentId,
    },
  });
};

exports.countPurchases = async (equipmentId) => {
  return await prisma.purchase.count({
    where: {
      equipmentId,
    },
  });
};

exports.countTransfers = async (equipmentId) => {
  return await prisma.transfer.count({
    where: {
      equipmentId,
    },
  });
};

exports.exists = async (id) => {
  const count = await prisma.equipment.count({
    where: {
      id,
    },
  });

  return count > 0;
};
