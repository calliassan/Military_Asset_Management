const { z } = require("zod");

exports.assignmentSchema = z.object({
  body: z.object({
    baseId: z.string().cuid(),
    equipmentId: z.string().cuid(),
    assignedTo: z.string().optional(),
    quantity: z.number().int().positive(),
    type: z.enum(["ASSIGNED", "EXPENDED"]),
    remarks: z.string().optional(),
  }),
});
