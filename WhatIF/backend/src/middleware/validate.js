export function validateBody(schema) {
  return function validateMiddleware(req, res, next) {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      const details = result.error.issues.map((issue) => ({
        field: issue.path.join('.') || 'body',
        message: issue.message,
      }));
      return res.status(400).json({
        error: details[0]?.message || 'Dados da requisição inválidos.',
        details,
      });
    }

    req.validatedBody = result.data;
    return next();
  };
}
