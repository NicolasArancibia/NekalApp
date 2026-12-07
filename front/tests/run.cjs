const { spawnSync } = require("node:child_process");
const path = require("node:path");
const root = path.resolve(__dirname, "..");
const build = spawnSync(
  process.execPath,
  [
    path.join(root, "node_modules/typescript/bin/tsc"),
    "src/utils/model.ts",
    "src/utils/planner.ts",
    "src/utils/agenda.ts",
    "src/utils/libre.ts",
    "src/utils/conexiones/canvas.ts",
    "src/utils/conexiones/canvasItems.ts",
    "src/utils/atrasadas.ts",
    "src/utils/prefsEspacio.ts",
    "src/utils/storage.ts",
    "src/utils/syncModel.ts",
    "src/utils/SyncEngine.ts",
    "src/utils/syncStorage.ts",
    "src/utils/neka.ts",
    "src/utils/syncBanner.ts",
    "src/utils/conflictoLegible.ts",
    "src/utils/acomodo/proyeccion.ts",
    "src/utils/colores.ts",
    "src/utils/estructura.ts",
    "src/utils/espacio.ts",
    "src/utils/rutinas.ts",
    "src/utils/acomodo/tiempo.ts",
    "src/utils/acomodo/particulas.ts",
    "src/utils/progreso/polvo.ts",
    "src/utils/progreso/visitas.ts",
    "src/utils/acomodo/centro.ts",
    "src/utils/introEspacio.ts",
    "src/utils/guiaEspacio.ts",
    "src/utils/acomodo/plano.ts",
    "src/utils/acomodo/mesas.ts",
    "src/utils/demo.ts",
    "src/utils/agente/plan.ts",
    "src/utils/agente/contexto.ts",
    "src/utils/agente/herramientas.ts",
    "src/utils/agente/conversar.ts",
    "src/utils/agente/gemini.ts",
    "src/utils/agente/mensajes.ts",
    "src/utils/agente/dia.ts",
    "src/utils/progreso/nivel.ts",
    "src/utils/progreso/desde.ts",
    "src/utils/progreso/dias.ts",
    "src/utils/progreso/mesas.ts",
    "src/utils/progreso/logros.ts",
    "src/utils/estadosNube.ts",
    "src/utils/amigos/codigo.ts",
    "src/utils/amigos/tarjeta.ts",
    "src/utils/amigos/amistades.ts",
    "src/utils/amigos/ejemplo.ts",
    "src/utils/conexiones/tipos.ts",
    "src/utils/conexiones/pase.ts",
    "src/utils/conexiones/estado.ts",
    "src/utils/conexiones/eventos.ts",
    "src/utils/conexiones/espejo.ts",
    "src/utils/conexiones/sincronizar.ts",
    "src/utils/conexiones/correo.ts",
    "src/utils/conexiones/importancia.ts",
    "src/utils/conexiones/correoNeka.ts",
    "src/utils/conexiones/bandeja.ts",
    "src/utils/conexiones/servidor.ts",
    "src/utils/conexiones/pasesServidor.ts",
    "src/utils/tutorial.ts",
    "src/utils/legal.ts",
    "src/utils/cuenta/formas.ts",
    "--outDir",
    ".test-build",
    "--module",
    "commonjs",
    "--target",
    "es2022",
    "--esModuleInterop",
    "--skipLibCheck",
    "--ignoreConfig",
  ],
  { cwd: root, stdio: "inherit" },
);
if (build.status !== 0) process.exit(build.status || 1);
// El tema vive fuera de src/utils: compilarlo aparte para no cambiar la raíz de salida.
const theme = spawnSync(
  process.execPath,
  [
    path.join(root, "node_modules/typescript/bin/tsc"),
    "src/styles/theme.ts",
    "--outDir",
    ".test-build/styles",
    "--module",
    "commonjs",
    "--target",
    "es2022",
    "--esModuleInterop",
    "--skipLibCheck",
    "--ignoreConfig",
  ],
  { cwd: root, stdio: "inherit" },
);
if (theme.status !== 0) process.exit(theme.status || 1);
// Las pruebas de «atrasadas» (V2/H2) ejercitan esa lógica con el flag encendido; la
// app lo trae apagado (V2/I) y tests/pasado.cjs prueba el comportamiento apagado.
{
  const fs = require("node:fs");
  const f = path.join(root, ".test-build/vistasActivas.js");
  fs.writeFileSync(
    f,
    fs
      .readFileSync(f, "utf8")
      .replace(
        "exports.ATRASADAS_ACTIVAS = false",
        "exports.ATRASADAS_ACTIVAS = true",
      )
      // V2/J: las pruebas viejas de puntaje por «hecho» siguen ejercitando esa lógica.
      .replace(
        "exports.PUNTAJE_POR_HECHO = false",
        "exports.PUNTAJE_POR_HECHO = true",
      ),
  );
}
require("./rules.cjs");
require("./sync.cjs");
require("./outbox.cjs");
require("./theme.cjs");
require("./neka.cjs");
require("./syncBanner.cjs");
require("./conflictoLegible.cjs");
require("./acomodo.cjs");
require("./particulas.cjs");
require("./centro.cjs");
require("./selector.cjs");
require("./guiaEspacio.cjs");
require("./introEspacio.cjs");
require("./estructura.cjs");
require("./espacio.cjs");
require("./rutinas.cjs");
require("./demo.cjs");
require("./agente.cjs");
require("./gemini.cjs");
require("./estabilidad.cjs");
require("./vistas.cjs");
require("./pasado.cjs");
require("./formas.cjs");
require("./progreso.cjs");
require("./polvo.cjs");
require("./visitas.cjs");
require("./libre.cjs");
require("./canvas.cjs");
require("./origen.cjs");
require("./diasPolvo.cjs");
require("./amigos.cjs");
require("./conexiones.cjs");
require("./correo.cjs");
require("./tutorial.cjs");
require("./legal.cjs");
require("./styles.cjs");
