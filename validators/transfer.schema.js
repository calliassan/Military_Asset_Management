const { z } = require("zod");

exports.transferSchema = z.object({
  body: z.object({
    fromBaseId: z.string().cuid(),
    toBaseId: z.string().cuid(),
    equipmentId: z.string().cuid(),
    quantity: z.number().int().positive(),
    remarks: z.string().optional(),
  }),
});
