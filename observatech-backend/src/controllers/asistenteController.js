const getRecomendacion = async (req, res) => {
  const {
    objetivo = "",
    profundidad = "media",
    tiempo = "medio",
    participantes = 1,
    requiereEstadistica = false,
  } = req.body || {};

  let metodo = "observacion";
  let razon = "Se recomienda iniciar con observación para comprender el contexto real.";
  let pasos = [
    "Define claramente qué fenómeno observarás.",
    "Crea una guía de observación con criterios.",
    "Registra hallazgos y patrones en tiempo real.",
  ];

  const participantesNum = Number(participantes) || 1;
  const objetivoTexto = String(objetivo).toLowerCase();

  if (requiereEstadistica || participantesNum >= 20) {
    metodo = "encuesta";
    razon =
      "Por el volumen de participantes y necesidad de datos comparables, la encuesta es el método más eficiente.";
    pasos = [
      "Define variables e indicadores de medición.",
      "Diseña preguntas cerradas y escalas consistentes.",
      "Aplica el instrumento y analiza resultados estadísticamente.",
    ];
  } else if (
    profundidad === "alta" ||
    objetivoTexto.includes("percepcion") ||
    objetivoTexto.includes("experiencia")
  ) {
    metodo = "entrevista";
    razon =
      "Para obtener profundidad y comprensión de experiencias, la entrevista es el método más adecuado.";
    pasos = [
      "Define categorías de análisis y objetivos de indagación.",
      "Elabora guía semiestructurada de preguntas.",
      "Realiza, transcribe y codifica la información obtenida.",
    ];
  } else if (tiempo === "corto" && participantesNum <= 10) {
    metodo = "observacion";
    razon =
      "Con tiempo corto y grupo reducido, la observación permite recolectar evidencia rápida y contextual.";
  }

  res.json({
    metodo,
    razon,
    pasos,
    sugerenciaOVA:
      "Integra este método en una narrativa interactiva y cierra con una autoevaluación de aplicación.",
  });
};

module.exports = { getRecomendacion };
