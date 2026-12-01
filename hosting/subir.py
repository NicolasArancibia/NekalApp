"""Sube la web de Nekal al hosting por FTPS. Nunca borra nada en el servidor.

    python hosting/subir.py beta          compila y sube a beta.nekal.cl
    python hosting/subir.py www           compila y sube a www.nekal.cl
    --sin-build   sube lo que ya está en front/dist (para pasar a www lo probado en beta)
    --probar      muestra qué se subiría, sin conectarse

La cuenta FTP va en .env.hosting (raíz, fuera de git): FTP_HOST, FTP_USUARIO, FTP_CLAVE.
Esa cuenta entra directo en public_html/nekal.cl; beta vive en su subcarpeta «beta».
"""
import ftplib
import hashlib
import io
import json
import shutil
import ssl
import subprocess
import sys
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
DIST = RAIZ / "front" / "dist"
DESTINOS = {"beta": "/beta", "www": ""}
# Valores que solo sirven en desarrollo y no pueden quedar publicados.
SECRETOS = ("EXPO_PUBLIC_GEMINI_STUDIO_KEY", "EXPO_PUBLIC_APPCHECK_DEBUG_TOKEN",
            "EXPO_PUBLIC_FIREBASE_APPCHECK_DEBUG_TOKEN")


def leer_env(ruta):
    if not ruta.exists():
        return {}
    pares = (l.split("=", 1) for l in ruta.read_text(encoding="utf-8-sig").splitlines()
             if "=" in l and not l.lstrip().startswith("#"))
    return {k.strip(): v.strip().strip('"').strip("'") for k, v in pares}


def archivos():
    # index.html al final: la página nueva aparece cuando ya está todo lo que pide.
    todos = sorted(p for p in DIST.rglob("*") if p.is_file())
    return sorted(todos, key=lambda p: p.name == "index.html")


def marca_beta():
    # Solo para beta: íconos propios y nombre «Nekal beta» para no confundirla
    # con la app pública al instalarla. Se hace en memoria; front/dist no cambia.
    carpeta = RAIZ / "hosting" / "beta"
    i192 = (carpeta / "icono-192.png").read_bytes()
    i512 = (carpeta / "icono-512.png").read_bytes()
    # El servidor deja guardar los íconos una semana y el iPhone se queda con el
    # viejo: la «huella» en la dirección obliga a bajar el nuevo.
    huella = hashlib.md5(i192 + i512).hexdigest()[:8]
    manifest = json.loads((DIST / "manifest.json").read_text(encoding="utf-8"))
    manifest["name"] = manifest["short_name"] = "Nekal beta"
    for icono in manifest["icons"]:
        icono["src"] += f"?v={huella}"
    pagina = (DIST / "index.html").read_text(encoding="utf-8")
    # El iPhone toma el nombre y el ícono de estas etiquetas, no del manifest.
    for viejo, nuevo in (
        ("<title>Nekal</title>", "<title>Nekal beta</title>"),
        ('name="apple-mobile-web-app-title" content="Nekal"',
         'name="apple-mobile-web-app-title" content="Nekal beta"'),
        ('href="/icono-192.png"', f'href="/icono-192.png?v={huella}"'),
        ('href="/manifest.json"', f'href="/manifest.json?v={huella}"'),
    ):
        if viejo not in pagina:
            sys.exit(f"No encontré en index.html: {viejo}. No se subió nada.")
        pagina = pagina.replace(viejo, nuevo)
    return {
        "icono-192.png": i192,
        "icono-512.png": i512,
        "manifest.json": json.dumps(manifest, ensure_ascii=False, indent=2).encode("utf-8"),
        "index.html": pagina.encode("utf-8"),
    }


def revisar_secretos(lista):
    env = leer_env(RAIZ / "front" / ".env.development.local")
    valores = {n: env[n].encode() for n in env
               if (n in SECRETOS or "DEBUG" in n or "STUDIO" in n) and len(env[n]) > 7}
    for p in lista:
        datos = p.read_bytes()
        for nombre, valor in valores.items():
            if valor in datos:
                sys.exit(f"ALTO: {nombre} quedó dentro de {p.name}. No se subió nada.")


def crear_carpetas(ftp, carpeta, hechas):
    actual = ""
    for parte in carpeta.strip("/").split("/"):
        if not parte:
            continue
        actual += "/" + parte
        if actual not in hechas:
            try:
                ftp.mkd(actual)
            except ftplib.error_perm:
                pass  # ya existe
            hechas.add(actual)


def main():
    args = sys.argv[1:]
    destino = next((a for a in args if a in DESTINOS), None)
    if not destino:
        sys.exit(__doc__)
    if "--sin-build" not in args and "--probar" not in args:
        npm = shutil.which("npm")
        subprocess.run([npm, "--prefix", str(RAIZ / "front"), "run", "build:web"], check=True)
    if not (DIST / "index.html").exists():
        sys.exit("No hay front/dist. Corre el comando sin --sin-build.")
    shutil.copyfile(RAIZ / "hosting" / ".htaccess", DIST / ".htaccess")
    lista = archivos()
    revisar_secretos(lista)
    base = DESTINOS[destino]
    if "--probar" in args:
        for p in lista:
            print(f"{base}/{p.relative_to(DIST).as_posix()}")
        print(f"{len(lista)} archivos irían a {destino}. No se conectó a nada.")
        return

    cambios = marca_beta() if destino == "beta" else {}
    cuenta = leer_env(RAIZ / ".env.hosting")
    faltan = [k for k in ("FTP_HOST", "FTP_USUARIO", "FTP_CLAVE") if not cuenta.get(k)]
    if faltan:
        sys.exit("Falta en .env.hosting: " + ", ".join(faltan))
    with ftplib.FTP_TLS(context=ssl.create_default_context(), encoding="utf-8") as ftp:
        ftp.connect(cuenta["FTP_HOST"], 21, timeout=60)
        ftp.login(cuenta["FTP_USUARIO"], cuenta["FTP_CLAVE"])
        ftp.prot_p()
        # Freno: si la cuenta no entra en la carpeta de Nekal, no se escribe nada.
        if destino == "www" and "manifest.json" not in [n.rsplit("/", 1)[-1] for n in ftp.nlst()]:
            sys.exit("La cuenta FTP no está en la carpeta de la web. No se subió nada.")
        hechas = set()
        for n, p in enumerate(lista, 1):
            rel = p.relative_to(DIST).as_posix()
            remoto = f"{base}/{rel}"
            crear_carpetas(ftp, remoto.rsplit("/", 1)[0], hechas)
            datos = cambios.get(rel)
            if datos is None:
                datos = p.read_bytes()
            ftp.storbinary(f"STOR {remoto}", io.BytesIO(datos))
            print(f"[{n}/{len(lista)}] {remoto}")
    url = "https://www.nekal.cl" if destino == "www" else "https://beta.nekal.cl"
    print(f"Listo. Revisa {url}")


if __name__ == "__main__":
    main()
