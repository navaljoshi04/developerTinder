import { z } from "zod";

const positiveIntFromQuery = (defaultValue, maxValue) =>
  z
    .string()
    .optional()
    .transform((val, ctx) => {
      if (val === undefined || val === "") {
        return defaultValue;
      }

      const parsed = Number(val);
      if (!Number.isInteger(parsed) || parsed < 1) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Must be a positive integer",
        });
        return z.NEVER;
      }

      if (maxValue !== undefined && parsed > maxValue) {
        return maxValue;
      }

      return parsed;
    });

export const feedQuerySchema = z.object({
  query: z.object({
    page: positiveIntFromQuery(1),
    limit: positiveIntFromQuery(20, 50),
  }),
});