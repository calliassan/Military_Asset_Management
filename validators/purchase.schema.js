const { z } = require("zod");

exports.purchaseSchema = z.object({
  body: z.object({
    baseId: z.string().cuid(),
    equipmentId: z.string().cuid(),
    quantity: z.number().int().positive(),
    unitPrice: z.number().positive(),
    supplier: z.string().min(2).max(100),
  }),
});
