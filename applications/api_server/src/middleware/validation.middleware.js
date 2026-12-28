const validation_middleware = (schema) => {
  return (request, response, next) => {
    const validation_result = schema.safeParse(request.body);

    if (!validation_result.success) {
      const errors = validation_result.error.issues.flatMap((issue) => {
        if (issue.code === 'unrecognized_keys') {
          return issue.keys.map((key) => ({
            field: key,
            message: `Unrecognized field: ${key}.`,
          }));
        }

        return [{
          field: issue.path.join('.'),
          message: issue.message,
        }];
      });

      return response.status(400).json({
        success: false,
        message: 'Request validation failed.',
        errors,
      });
    }

    request.validated_body = validation_result.data;

    return next();
  };
};

export default validation_middleware;