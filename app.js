const express = require("express");
const cors = require("cors");

const logger = require("./middleware/logger.middleware");
const limiter = require("./middleware/rateLimit.middleware");
const routes = require("./routes");
const notFound = require("./middleware/notFound.middleware");
const errorHandler = require("./middleware/error.middleware");
const assignmentRoutes = require("./routes/assignment.routes");
const auditRoutes = require("./routes/audit.routes");

const app = express();

app.use(cors());

app.use(express.json());

app.use(logger);

app.use(limiter);

app.use("/api/v1", routes);
app.use("/api/v1/audit", auditRoutes);
app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "Military Asset Management API is running 🚀",
  });
});

app.use(notFound);

app.use(errorHandler);
app.use("/api/v1/assignments", assignmentRoutes);

module.exports = app;
