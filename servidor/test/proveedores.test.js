const test = require("node:test");
const assert = require("node:assert/strict");
const { urlInicio, canjearCodigo, pase, revocar, enCola } = require("../proveedores");

const CLIENTE_G = { id: "g-id", secreto: "g-secreto" };
const CLIENTE_M = { id: "m-id", secreto: "m-secreto" };
const CUERPO_G = Buffer.from(JSON.stringify({ email: "ana@gmail.com", name: "Ana" })).toString("base64url");
const JWT_G = `h.${CUERPO_G}.s`;

// Red falsa: registra cada llamada y responde lo que le digan.
function redFalsa(respuestas) {
  const llamadas = [];
  return {
    llamadas,
    async post(url, cuerpo) {
      llamadas.push({ url, cuerpo: String(cuerpo) });
      const r = respuestas.shift();
      if (r instanceof Error) throw r;
      return r;
    },
  };
}

test("el inicio de Google pide acceso sin conexión y consentimiento", () => {
  const u = new URL(urlInicio("google", { clientId: "g-id", redirectUri: "https://beta.nekal.cl/api/google/vuelta", state: "s1" }));
  assert.equal(u.searchParams.get("access_type"), "offline");
  assert.match(u.searchParams.get("prompt"), /consent/);
  assert.equal(u.searchParams.get("response_type"), "code");
});

test("canjear el código de Google guarda el refresh token y no el access token", async () => {
  const red = redFalsa([{ status: 200, json: { access_token: "AT", refresh_token: "RT-1", id_token: JWT_G, scope: "openid email" } }]);
  const r = await canjearCodigo("google", { codigo: "c", redirectUri: "x", red, cliente: CLIENTE_G });
  assert.equal(r.llave.secreto, "RT-1");
  assert.equal(r.llave.correo, "ana@gmail.com");
  assert.equal(JSON.stringify(r.llave).includes("AT"), false);
});

test("un pase de Google con invalid_grant pide reconectar", async () => {
  const red = redFalsa([{ status: 400, json: { error: "invalid_grant" } }]);
  const llave = { proveedor: "google", correo: "ana@gmail.com", secreto: "RT-1", actualizado: 0 };
  assert.equal(await pase(llave, { red, ahora: 0, cliente: CLIENTE_G }), "reconectar");
});

test("un pase de Microsoft rota el refresh token y devuelve la llave nueva", async () => {
  const red = redFalsa([{ status: 200, json: { access_token: "AT2", refresh_token: "RT-2", expires_in: 3600, scope: "User.Read" } }]);
  const llave = { proveedor: "microsoft", correo: "ana@outlook.com", secreto: "RT-1", actualizado: 0 };
  const r = await pase(llave, { red, ahora: 1000, cliente: CLIENTE_M });
  assert.equal(r.pase.token, "AT2");
  assert.equal(r.pase.vence, 1000 + 3600 * 1000);
  assert.equal(r.llave.secreto, "RT-2");
});

test("revocar que falla no lanza", async () => {
  const red = redFalsa([new Error("sin red")]);
  const llave = { proveedor: "google", correo: "ana@gmail.com", secreto: "RT-1", actualizado: 0 };
  await assert.doesNotReject(revocar(llave, { red, cliente: CLIENTE_G }));
});

test("enCola ejecuta de a una por clave y en orden", async () => {
  const orden = [];
  const lento = enCola("ana@outlook.com", async () => {
    await new Promise((r) => setTimeout(r, 20));
    orden.push("primera");
  });
  const rapido = enCola("ana@outlook.com", async () => {
    orden.push("segunda");
  });
  await Promise.all([lento, rapido]);
  assert.deepEqual(orden, ["primera", "segunda"]);
});
