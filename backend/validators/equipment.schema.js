const { z } = require("zod");

exports.equipmentSchema = z.object({
  body: z.object({
    name: z.string().min(2).max(100),
    category: z.string().min(2).max(100),
    description: z.string().optional(),
  }),
});
