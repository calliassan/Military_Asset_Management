const { z } = require("zod");

exports.inventorySchema = z.object({
  body: z.object({
    baseId: z.string().cuid(),
    equipmentId: z.string().cuid(),
    quantity: z.number().int().nonnegative(),
  }),
});
