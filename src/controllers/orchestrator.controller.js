const orchestratorService = require("../services/orchestrator.service");

function health(req, res) {
  return res.status(200).json({
    status: "ok",
    service: "orchestrator-service"
  });
}

async function execute(req, res) {
  try {
    const result = await orchestratorService.executePipeline();
    // Cambia 200 por 201 si tu PDF de contratos exige 201 Created
    return res.status(200).json(result);
  } catch (error) {
    console.error("Error en orchestrator:", error.message);
    const status = error.status || 500;
    return res.status(status).json({
      error: error.message || "Error interno en orchestrator-service"
    });
  }
}

module.exports = {
  health,
  execute
};