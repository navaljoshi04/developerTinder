import { z } from "zod";

const objectIdSchema = z
  .string()
  .trim()
  .regex(/^[0-9a-fA-F]{24}$/, "Invalid ObjectId format");

const positiveIntFromQuery = (defaultVal, maxVal) =>
  z.preprocess((val) => {
    if (val === undefined || val === null || val === "") return defaultVal;
    const num = Number(val);
    return Number.isInteger(num) ? num : val;
  }, z.number().int().min(1).max(maxVal ?? Number.MAX_SAFE_INTEGER)).default(defaultVal);

export const connectSchema = z.object({
  params: z.object({
    status: z.enum(["interested", "ignored"], {
      errorMap: () => ({
        message: "Invalid status. Allowed values are 'interested' or 'ignored'.",
      }),
    }),
    toUserId: objectIdSchema,
  }),
});

export const reviewSchema = z.object({
  params: z.object({
    status: z.enum(["accepted", "rejected"], {
      errorMap: () => ({
        message: "Invalid status. Allowed values are 'accepted' or 'rejected'.",
      }),
    }),
    requestID: objectIdSchema,
  }),
});

export const paginationQuerySchema = z.object({
  query: z.object({
    page: positiveIntFromQuery(1),
    limit: positiveIntFromQuery(20, 50),
  }),
});