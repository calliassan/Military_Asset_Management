const prisma = require("../prisma/client");

exports.getDashboard = async (filter = {}) => {
  const inventoryWhere = {
    ...(filter.baseId && { baseId: filter.baseId }),
    ...(filter.equipmentId && { equipmentId: filter.equipmentId }),
  };

  const purchaseWhere = {
    ...(filter.baseId && { baseId: filter.baseId }),
    ...(filter.equipmentId && { equipmentId: filter.equipmentId }),
    ...(filter.startDate || filter.endDate
      ? {
          createdAt: {
            ...(filter.startDate && {
              gte: new Date(filter.startDate),
            }),
            ...(filter.endDate && {
              lte: new Date(filter.endDate),
            }),
          },
        }
      : {}),
  };

  const transferInWhere = {
    ...(filter.baseId && {
      toBaseId: filter.baseId,
    }),
    ...(filter.equipmentId && {
      equipmentId: filter.equipmentId,
    }),
    ...(filter.startDate || filter.endDate
      ? {
          createdAt: {
            ...(filter.startDate && {
              gte: new Date(filter.startDate),
            }),
            ...(filter.endDate && {
              lte: new Date(filter.endDate),
            }),
          },
        }
      : {}),
  };

  const transferOutWhere = {
    ...(filter.baseId && {
      fromBaseId: filter.baseId,
    }),
    ...(filter.equipmentId && {
      equipmentId: filter.equipmentId,
    }),
    ...(filter.startDate || filter.endDate
      ? {
          createdAt: {
            ...(filter.startDate && {
              gte: new Date(filter.startDate),
            }),
            ...(filter.endDate && {
              lte: new Date(filter.endDate),
            }),
          },
        }
      : {}),
  };

  const assignmentWhere = {
    ...(filter.baseId && { baseId: filter.baseId }),
    ...(filter.equipmentId && { equipmentId: filter.equipmentId }),
    ...(filter.startDate || filter.endDate
      ? {
          createdAt: {
            ...(filter.startDate && {
              gte: new Date(filter.startDate),
            }),
            ...(filter.endDate && {
              lte: new Date(filter.endDate),
            }),
          },
        }
      : {}),
  };

  const [
    inventory,
    purchases,
    transferIn,
    transferOut,
    assigned,
    expended,
    lowStock,
    recentPurchases,
    recentTransfers,
    recentAssignments,
  ] = await Promise.all([
    prisma.inventory.aggregate({
      where: inventoryWhere,

      _sum: {
        quantity: true,
      },
    }),

    prisma.purchase.aggregate({
      where: purchaseWhere,

      _sum: {
        quantity: true,
      },
    }),

    prisma.transfer.aggregate({
      where: transferInWhere,

      _sum: {
        quantity: true,
      },
    }),

    prisma.transfer.aggregate({
      where: transferOutWhere,

      _sum: {
        quantity: true,
      },
    }),

    prisma.assignment.aggregate({
      where: {
        ...assignmentWhere,

        type: "ASSIGNED",
      },

      _sum: {
        quantity: true,
      },
    }),

    prisma.assignment.aggregate({
      where: {
        ...assignmentWhere,

        type: "EXPENDED",
      },

      _sum: {
        quantity: true,
      },
    }),

    prisma.inventory.findMany({
      where: {
        ...inventoryWhere,

        quantity: {
          lte: 10,
        },
      },

      include: {
        base: true,

        equipment: true,
      },
    }),

    prisma.purchase.findMany({
      take: 5,

      orderBy: {
        createdAt: "desc",
      },

      include: {
        base: true,

        equipment: true,
      },
    }),

    prisma.transfer.findMany({
      take: 5,

      orderBy: {
        createdAt: "desc",
      },

      include: {
        fromBase: true,

        toBase: true,

        equipment: true,
      },
    }),

    prisma.assignment.findMany({
      take: 5,

      orderBy: {
        createdAt: "desc",
      },

      include: {
        base: true,

        equipment: true,
      },
    }),
  ]);

  const currentInventory = inventory._sum.quantity || 0;

  const purchased = purchases._sum.quantity || 0;

  const incoming = transferIn._sum.quantity || 0;

  const outgoing = transferOut._sum.quantity || 0;

  const assignedQty = assigned._sum.quantity || 0;

  const expendedQty = expended._sum.quantity || 0;

  const openingBalance =
    currentInventory -
    purchased -
    incoming +
    outgoing +
    assignedQty +
    expendedQty;

  return {
    summary: {
      openingBalance,

      closingBalance: currentInventory,

      purchased,

      transferIn: incoming,

      transferOut: outgoing,

      assigned: assignedQty,

      expended: expendedQty,

      netMovement: purchased + incoming - outgoing,

      totalAssets: currentInventory,

      lowStockItems: lowStock.length,
    },

    lowStock,

    recentPurchases,

    recentTransfers,

    recentAssignments,
  };
};
