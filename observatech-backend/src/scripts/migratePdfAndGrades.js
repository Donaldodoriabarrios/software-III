const db = require("../config/db");

async function run() {
  try {
    const [nCols] = await db.query("SHOW COLUMNS FROM narrativas LIKE 'pdf_url'");
    if (!nCols.length) {
      await db.query("ALTER TABLE narrativas ADD COLUMN pdf_url VARCHAR(500) NULL");
    }

    const [eCols] = await db.query("SHOW COLUMNS FROM evaluaciones LIKE 'pdf_url'");
    if (!eCols.length) {
      await db.query("ALTER TABLE evaluaciones ADD COLUMN pdf_url VARCHAR(500) NULL");
    }

    const [iCols] = await db.query("SHOW COLUMNS FROM instrumentos LIKE 'pdf_url'");
    if (!iCols.length) {
      await db.query("ALTER TABLE instrumentos ADD COLUMN pdf_url VARCHAR(500) NULL");
    }

    await db.query(
      `CREATE TABLE IF NOT EXISTS calificaciones (
        id INT AUTO_INCREMENT PRIMARY KEY,
        evaluacion_id INT NOT NULL,
        usuario_email VARCHAR(150) NOT NULL,
        correctas INT NOT NULL DEFAULT 0,
        total INT NOT NULL DEFAULT 0,
        porcentaje DECIMAL(5,2) NOT NULL DEFAULT 0,
        respuestas_json JSON NOT NULL,
        fecha_intento TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (evaluacion_id) REFERENCES evaluaciones(id) ON DELETE CASCADE
      )`
    );

    console.log("ok-migrations");
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  } finally {
    await db.end();
  }
}

run();
