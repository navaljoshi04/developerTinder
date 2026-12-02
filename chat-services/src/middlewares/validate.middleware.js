
export const validate = (schema) => async (req, res, next) => {
  const result = await schema.safeParse({
    body: req.body,
    params: req.params,
    query: req.query,
  });

  if (!result.success) {
    return res.status(400).json({
      success: false,
      message: result.error.issues[0]?.message || "Validation failed",
      errors: result.error.issues.map((issue) => ({
        field: issue.path.join("."),
        message: issue.message,
      })),
    });
  }

  res.locals.validated = result.data;
  if (result.data.params) req.params = result.data.params;
  if (result.data.body) req.body = result.data.body;
  next();
};
