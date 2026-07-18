const prisma = require("../prisma/client");

exports.create = async (tx, data) => {
  return await tx.auditLog.create({
    data,
  });
};

exports.findById = async (id) => {
  return await prisma.auditLog.findUnique({
    where: {
      id,
    },

    include: {
      user: {
        select: {
          id: true,

          name: true,

          email: true,

          role: true,
        },
      },
    },
  });
};

exports.findAll = async ({
  page = 1,
  limit = 10,
  action,
  tableName,
  userId,
  startDate,
  endDate,
}) => {
  const where = {
    ...(action && { action }),

    ...(tableName && { tableName }),

    ...(userId && { userId }),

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

  const [logs, total] = await Promise.all([
    prisma.auditLog.findMany({
      where,

      include: {
        user: {
          select: {
            id: true,

            name: true,

            email: true,

            role: true,
          },
        },
      },

      skip: (page - 1) * limit,

      take: limit,

      orderBy: {
        createdAt: "desc",
      },
    }),

    prisma.auditLog.count({
      where,
    }),
  ]);

  return {
    logs,

    pagination: {
      total,

      page,

      limit,

      totalPages: Math.ceil(total / limit),
    },
  };
};

exports.getRecentLogs = async (limit = 10) => {
  return await prisma.auditLog.findMany({
    take: limit,

    orderBy: {
      createdAt: "desc",
    },

    include: {
      user: {
        select: {
          id: true,

          name: true,

          role: true,
        },
      },
    },
  });
};

exports.exists = async (id) => {
  const count = await prisma.auditLog.count({
    where: {
      id,
    },
  });

  return count > 0;
};
