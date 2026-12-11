async function executePipeline() {
  const acquisitionUrl = process.env.ACQUISITION_URL;
  const predictionUrl = process.env.PREDICTION_URL;

  // 1. Llamar a acquisition-service para obtener la muestra y sus 7 features
  const acqResponse = await fetch(acquisitionUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" }
  });

  if (!acqResponse.ok) {
    const error = new Error(`Error en acquisition-service (${acqResponse.status})`);
    error.status = 502;
    throw error;
  }

  const acqData = await acqResponse.json();
  const features = acqData.features;

  if (!Array.isArray(features) || features.length !== 7) {
    const error = new Error("acquisition-service no devolvió 7 features válidas");
    error.status = 502;
    throw error;
  }

  const dataId = acqData.dataId || acqData.sampleId || acqData.id || acqData._id;

  // 2. Enviar las features a prediction-service
  const predResponse = await fetch(predictionUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      features,
      meta: {
        featureCount: features.length,
        dataId,
        source: "orchestrator-service"
      }
    })
  });

  if (!predResponse.ok) {
    const error = new Error(`Error en prediction-service (${predResponse.status})`);
    error.status = 502;
    throw error;
  }

  const predData = await predResponse.json();

  // 3. Devolver resultado unificado
  return {
    dataId,
    predictionId: predData.predictionId || predData.id || predData._id,
    prediction: predData.prediction,
    timestamp: predData.timestamp || new Date().toISOString()
  };
}

module.exports = {
  executePipeline
};