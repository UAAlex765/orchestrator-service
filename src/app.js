const express = require("express");
const orchestratorRoutes = require("./routes/orchestrator.routes");
const cors = require("cors");
const app = express();

//cors
app.use(cors());
app.use(express.json());
app.use("/", orchestratorRoutes);


module.exports = app;