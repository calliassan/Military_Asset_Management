const prisma = require("../prisma/client");

exports.create = async (data) => {
  return await prisma.base.create({
    data,
  });
};

exports.findById = async (id) => {
  return await prisma.base.findUnique({
    where: {
      id,
    },

    include: {
      users: {
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
        },
      },

      inventory: {
        include: {
          equipment: true,
        },
      },
    },
  });
};

exports.findByName = async (name) => {
  return await prisma.base.findFirst({
    where: {
      name: {
        equals: name,

        mode: "insensitive",
      },
    },
  });
};

exports.findAll = async ({ page = 1, limit = 10, search = "" }) => {
  const where = {
    ...(search && {
      OR: [
        {
          name: {
            contains: search,

            mode: "insensitive",
          },
        },

        {
          location: {
            contains: search,

            mode: "insensitive",
          },
        },
      ],
    }),
  };

  const [bases, total] = await Promise.all([
    prisma.base.findMany({
      where,

      include: {
        _count: {
          select: {
            users: true,

            inventory: true,
          },
        },
      },

      skip: (page - 1) * limit,

      take: limit,

      orderBy: {
        createdAt: "desc",
      },
    }),

    prisma.base.count({
      where,
    }),
  ]);

  return {
    bases,

    pagination: {
      total,

      page,

      limit,

      totalPages: Math.ceil(total / limit),
    },
  };
};

exports.update = async (id, data) => {
  return await prisma.base.update({
    where: {
      id,
    },

    data,
  });
};

exports.remove = async (id) => {
  return await prisma.base.delete({
    where: {
      id,
    },
  });
};

exports.countUsers = async (baseId) => {
  return await prisma.user.count({
    where: {
      baseId,
    },
  });
};

exports.countInventory = async (baseId) => {
  return await prisma.inventory.count({
    where: {
      baseId,
    },
  });
};
