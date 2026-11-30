const { test } = require("node:test");
const assert = require("node:assert/strict");
const t = require("../.test-build/tutorial.js");

// Tutorial de primer uso (maqueta H/04, parte B): pasos como datos y cuándo se muestra.

test("tutorial: seis pasos en orden, uno por pestaña y Ajustes", () => {
  assert.deepEqual(
    t.PASOS.map((p) => p.id),
    ["resumen", "calendario", "espacio", "ia", "perfil", "ajustes"],
  );
  assert.deepEqual(
    t.PASOS.map((p) => p.pestana),
    ["Resumen", "Calendario", "EspacioTrabajo", "Chat", "Perfil", "Perfil"],
  );
  // Las pestañas se iluminan en la barra; Ajustes, en su botón del Perfil.
  assert.deepEqual(
    t.PASOS.map((p) => p.objetivo),
    [
      "tab:Resumen",
      "tab:Calendario",
      "tab:EspacioTrabajo",
      "tab:Chat",
      "tab:Perfil",
      "ajustes",
    ],
  );
  for (const p of t.PASOS) {
    assert.ok(p.titulo.length > 0 && p.titulo.length <= 40, p.id);
    assert.ok(p.texto.length > 0 && p.texto.length <= 170, p.id);
  }
});

test("tutorial: no menciona lo que hoy está oculto", () => {
  const todo = t.PASOS.map((p) => `${p.titulo} ${p.texto}`)
    .join(" ")
    .toLowerCase();
  for (const palabra of ["mesa", "grupo", "rutina", "atrasad", "plano"])
    assert.ok(!todo.includes(palabra), palabra);
});

test("tutorial: bienvenida, pasos y final", () => {
  const n = t.PASOS.length;
  assert.equal(t.inicio("primeraVez"), t.BIENVENIDA);
  // Desde Ajustes ya se pidió: parte directo en el primer paso.
  assert.equal(t.inicio("ajustes"), 0);
  assert.equal(t.siguiente(t.BIENVENIDA), 0);
  assert.equal(t.siguiente(0), 1);
  assert.equal(t.siguiente(n - 1), n);
  assert.equal(t.siguiente(n), n);
  assert.equal(t.anterior(1), 0);
  assert.equal(t.anterior(0), 0);
  assert.equal(t.anterior(n), n - 1);
  assert.equal(t.terminado(n - 1), false);
  assert.equal(t.terminado(n), true);
  assert.equal(t.pasoEn(t.BIENVENIDA), null);
  assert.equal(t.pasoEn(n), null);
  assert.equal(t.pasoEn(2).id, "espacio");
  assert.equal(t.esUltimo(n - 1), true);
  assert.equal(t.esUltimo(0), false);
});

const listo = {
  visto: false,
  cargado: true,
  esperandoNube: false,
  conexionesDisponibles: true,
  seOfrecieronConexiones: true,
  ofrecerConexiones: false,
  hojas: 0,
};

test("mostrarTutorial: una vez, después de la hoja de conexiones", () => {
  assert.equal(t.mostrarTutorial(listo), true);
  assert.equal(t.mostrarTutorial({ ...listo, visto: true }), false);
  assert.equal(t.mostrarTutorial({ ...listo, cargado: false }), false);
  assert.equal(t.mostrarTutorial({ ...listo, esperandoNube: true }), false);
  // La hoja «Conecta tus cuentas» va primero, y espera otras hojas (y el logro).
  assert.equal(t.mostrarTutorial({ ...listo, ofrecerConexiones: true }), false);
  assert.equal(t.mostrarTutorial({ ...listo, hojas: 1 }), false);
});

test("mostrarTutorial: una cuenta que ya pasó el primer uso no lo ve solo", () => {
  // Con conexiones disponibles, solo una cuenta a la que se le ofreció la hoja
  // en esta sesión es nueva; si ya se ofreció antes (otro dispositivo), no.
  assert.equal(
    t.mostrarTutorial({ ...listo, seOfrecieronConexiones: false }),
    false,
  );
  // Sin conexiones (invitado), basta con no haberlo visto en el dispositivo.
  assert.equal(
    t.mostrarTutorial({
      ...listo,
      conexionesDisponibles: false,
      seOfrecieronConexiones: false,
    }),
    true,
  );
});

test("visto: clave por cuenta en el dispositivo", () => {
  assert.equal(t.claveVisto("abc"), "nekal:tutorial:visto:abc");
  assert.equal(t.claveVisto(null), "nekal:tutorial:visto:invitado");
  assert.equal(t.leerVisto(null), false);
  assert.equal(t.leerVisto("1"), true);
  assert.equal(t.leerVisto("basura"), false);
  assert.equal(t.VISTO, "1");
});
