const prisma = require("../prisma/client");

exports.create = async (data) => {
  return await prisma.user.create({
    data,
  });
};

exports.findById = async (id) => {
  return await prisma.user.findUnique({
    where: {
      id,
    },

    include: {
      base: true,
    },
  });
};

exports.findByEmail = async (email) => {
  return await prisma.user.findUnique({
    where: {
      email,
    },

    include: {
      base: true,
    },
  });
};

exports.findAll = async ({
  page = 1,
  limit = 10,
  search = "",
  role = "",
  baseId = "",
}) => {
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
          email: {
            contains: search,
            mode: "insensitive",
          },
        },
      ],
    }),

    ...(role && { role }),

    ...(baseId && { baseId }),
  };

  const [users, total] = await Promise.all([
    prisma.user.findMany({
      where,

      include: {
        base: true,
      },

      skip: (page - 1) * limit,

      take: limit,

      orderBy: {
        createdAt: "desc",
      },
    }),

    prisma.user.count({
      where,
    }),
  ]);

  return {
    users,

    pagination: {
      total,

      page,

      limit,

      totalPages: Math.ceil(total / limit),
    },
  };
};

exports.update = async (id, data) => {
  return await prisma.user.update({
    where: {
      id,
    },

    data,
  });
};

exports.remove = async (id) => {
  return await prisma.user.delete({
    where: {
      id,
    },
  });
};

exports.exists = async (id) => {
  const count = await prisma.user.count({
    where: {
      id,
    },
  });

  return count > 0;
};
