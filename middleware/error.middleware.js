const ApiError = require("../utils/ApiError");

module.exports = (schema) => {
  return async (req, res, next) => {
    try {
      await schema.parseAsync({
        body: req.body,

        params: req.params,

        query: req.query,
      });

      next();
    } catch (error) {
      next(
        new ApiError(
          400,

          error.errors.map((err) => err.message).join(", "),
        ),
      );
    }
  };
};
