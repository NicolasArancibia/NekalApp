const test = require("node:test");
const assert = require("node:assert/strict");
const jose = require("jose");
const { verificarFirebase } = require("../firebase");

const PROYECTO = "nekal-973b2";
const ISS = `https://securetoken.google.com/${PROYECTO}`;

async function par() {
  return jose.generateKeyPair("RS256");
}

async function token(privada, { aud = PROYECTO, iss = ISS, sub = "uid123456", exp, correo = "ana@gmail.com" } = {}) {
  return new jose.SignJWT({ email: correo })
    .setProtectedHeader({ alg: "RS256", kid: "k1" })
    .setSubject(sub)
    .setIssuer(iss)
    .setAudience(aud)
    .setIssuedAt()
    .setExpirationTime(exp ?? Math.floor(Date.now() / 1000) + 3600)
    .sign(privada);
}

const opciones = (publica, ahora = Date.now()) => ({
  proyecto: PROYECTO,
  llaves: () => publica,
  ahora,
});

test("un token válido da uid y correo", async () => {
  const { publicKey, privateKey } = await par();
  const t = await token(privateKey);
  const r = await verificarFirebase(t, opciones(publicKey));
  assert.equal(r.uid, "uid123456");
  assert.equal(r.correo, "ana@gmail.com");
});

test("otro aud falla", async () => {
  const { publicKey, privateKey } = await par();
  const t = await token(privateKey, { aud: "otro-proyecto" });
  await assert.rejects(verificarFirebase(t, opciones(publicKey)), /token/);
});

test("otro iss falla", async () => {
  const { publicKey, privateKey } = await par();
  const t = await token(privateKey, { iss: "https://securetoken.google.com/otro" });
  await assert.rejects(verificarFirebase(t, opciones(publicKey)), /token/);
});

test("un token vencido falla", async () => {
  const { publicKey, privateKey } = await par();
  const t = await token(privateKey, { exp: Math.floor(Date.now() / 1000) - 10 });
  await assert.rejects(verificarFirebase(t, opciones(publicKey)), /token/);
});

test("firmado por otra llave falla", async () => {
  const { publicKey } = await par();
  const otra = await par();
  const t = await token(otra.privateKey);
  await assert.rejects(verificarFirebase(t, opciones(publicKey)), /token/);
});

test("sub vacío falla", async () => {
  const { publicKey, privateKey } = await par();
  const t = await token(privateKey, { sub: "" });
  await assert.rejects(verificarFirebase(t, opciones(publicKey)), /token/);
});
