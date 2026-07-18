const { z } = require("zod");

exports.registerSchema = z.object({
  body: z.object({
    name: z.string().min(2),
    email: z.email(),
    password: z.string().min(8),
    role: z.enum(["ADMIN", "COMMANDER", "LOGISTICS_OFFICER"]),
    baseId: z.string().cuid().optional(),
  }),
});

exports.loginSchema = z.object({
  body: z.object({
    email: z.email(),
    password: z.string().min(8),
  }),
});
