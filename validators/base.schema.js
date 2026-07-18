const { z } = require("zod");

exports.createBaseSchema = z.object({
  body: z.object({
    name: z.string().min(2).max(100),
    location: z.string().min(2).max(100),
  }),
});

exports.updateBaseSchema = z.object({
  body: z.object({
    name: z.string().min(2).max(100).optional(),
    location: z.string().min(2).max(100).optional(),
  }),
});
