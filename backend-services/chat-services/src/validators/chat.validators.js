import { z } from "zod";

const objectIdSchema = z
  .string()
  .trim()
  .regex(/^[0-9a-fA-F]{24}$/, "Invalid user ID format");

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

export const sendMessageSchema = z.object({
  params: z.object({
    targetUserId: objectIdSchema,
  }),
  body: z.object({
    message: z
      .string()
      .trim()
      .min(1, "Message cannot be empty")
      .max(2000, "Message must be at most 2000 characters"),
  }),
});

export const getMessagesSchema = z.object({
  params: z.object({
    targetUserId: objectIdSchema,
  }),
  query: z.object({
    page: positiveIntFromQuery(1),
    limit: positiveIntFromQuery(30, 100),
  }),
});

export const markAsReadSchema = z.object({
  params: z.object({
    targetUserId: objectIdSchema,
  }),
});