module.exports = (schema) => {
  return (req, res, next) => {
    try {
      schema.parse({
        body: req.body,
        params: req.params,
        query: req.query,
      });

      next();
    } catch (err) {
      console.log(err);

      return res.status(400).json({
        success: false,
        message: "Validation Error",
        errors: err.issues || err.errors || err,
      });
    }
  };
};
