const { test } = require("node:test");
const assert = require("node:assert/strict");
const ie = require("../.test-build/introEspacio.js");

test("intro del Espacio: el primer paso elige el centro", () => {
  assert.equal(ie.PASOS_INTRO[0].id, "centro");
  assert.equal(ie.PASOS_INTRO[0].elegirCentro, true);
  assert.equal(ie.PASOS_INTRO.filter((p) => p.elegirCentro).length, 1);
});
test("intro del Espacio: cada paso tiene título y texto, y no habla de lo que está oculto o sin hacer", () => {
  assert.ok(ie.PASOS_INTRO.length >= 4);
  for (const p of ie.PASOS_INTRO) {
    assert.ok(p.titulo && p.texto && p.foco.length);
    assert.doesNotMatch(
      `${p.titulo} ${p.texto}`,
      /mesa|grupo|rutina|atrasad|complet/i,
    );
  }
});
test("intro del Espacio: el último paso explica el polvo", () => {
  const ultimo = ie.PASOS_INTRO[ie.PASOS_INTRO.length - 1];
  assert.equal(ultimo.id, "polvo");
  assert.match(ultimo.texto, /polvo estelar/);
  assert.equal(ie.atenuado(ultimo, "pts"), false);
});
test("intro del Espacio: se avanza hasta el último y ahí termina", () => {
  let i = 0,
    pasos = 1;
  while ((i = ie.siguienteIntro(i)) !== null) pasos++;
  assert.equal(pasos, ie.PASOS_INTRO.length);
  assert.equal(ie.siguienteIntro(ie.PASOS_INTRO.length - 1), null);
});
test("intro del Espacio: solo sale si no se vio antes", () => {
  assert.equal(ie.mostrarIntro(null), true);
  assert.equal(ie.mostrarIntro("0"), true);
  assert.equal(ie.mostrarIntro("1"), false);
});
test("intro del Espacio: atenúa lo que el paso no explica", () => {
  const por = (id) => ie.PASOS_INTRO.find((p) => p.id === id);
  // Sin intro, nada se atenúa; el paso de elegir el centro muestra todo.
  assert.equal(ie.atenuado(null, "anillos"), false);
  assert.equal(ie.atenuado(por("centro"), "pts"), false);
  // «El centro es hoy»: se ve el centro y el anillo de hoy, lo demás baja.
  assert.equal(ie.atenuado(por("hoy"), "centro"), false);
  assert.equal(ie.atenuado(por("hoy"), "hoy"), false);
  assert.equal(ie.atenuado(por("hoy"), "vent"), true);
  assert.equal(ie.atenuado(por("hoy"), "pts"), true);
  // «Cada letra es de dónde viene»: los puntos se ven.
  assert.equal(ie.atenuado(por("origen"), "pts"), false);
});
