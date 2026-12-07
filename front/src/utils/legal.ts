// Términos de uso y Política de privacidad (V2/I). Mismo texto que
// DOCUMENTOS/V2/I_TERMINOS_Y_PRIVACIDAD.md: si cambias uno, cambia el otro.
// Borrador para la versión de prueba; no reemplaza revisión legal.

export type SeccionLegal = { id: string; titulo: string; parrafos: string[] };

export const AVISO_LEGAL =
  "Borrador, versión de prueba; no reemplaza revisión legal.";
export const FECHA_LEGAL = "4 de diciembre de 2026";

export const TERMINOS: SeccionLegal[] = [
  {
    id: "que-es",
    titulo: "Qué es Nekal",
    parrafos: [
      "Nekal es una app de organización personal: resumen del día, calendario, el círculo del tiempo y Neka, una asistente con IA. Se usa como web instalable en nekal.cl.",
      "Nekal es parte de una tesis universitaria en Chile. Está en versión de prueba y es gratis.",
    ],
  },
  {
    id: "responsable",
    titulo: "Quién está a cargo",
    parrafos: [
      "Responsable: Nicolás Arancibia.",
      "Contacto para dudas, reclamos o para ejercer tus derechos: nicoarancibia2003@gmail.com.",
    ],
  },
  {
    id: "cuenta",
    titulo: "Tu cuenta",
    parrafos: [
      "Puedes crear una cuenta con correo y contraseña, o entrar con tu cuenta de Google o de Outlook (Microsoft). Puedes vincular varias formas de entrar a la misma cuenta desde Ajustes. Al conectar tu cuenta de Google o de Outlook para traer tu calendario o tu correo, esa cuenta también puede quedar como una forma de entrar a la misma cuenta de Nekal; puedes revisarlo en Ajustes, en «Formas de entrar». También puedes usar Nekal como invitado: en ese caso tus datos quedan solo en ese dispositivo.",
      "Cuida tu contraseña. Lo que se haga con tu cuenta es tu responsabilidad.",
    ],
  },
  {
    id: "uso",
    titulo: "Uso aceptable",
    parrafos: [
      "Usa Nekal para organizar tu vida y tu trabajo. No lo uses para algo ilegal, para molestar a otras personas, para enviar spam desde tus cuentas conectadas ni para intentar entrar a datos que no son tuyos.",
      "No intentes saltarte los límites de Neka ni sobrecargar el servicio. Si alguien abusa del servicio, podemos suspender su cuenta.",
    ],
  },
  {
    id: "prueba",
    titulo: "Versión de prueba, sin garantías",
    parrafos: [
      "Nekal está en desarrollo. Puede fallar, cambiar o dejar de estar disponible sin aviso. Se entrega «tal como está», sin garantías.",
      "Neka puede equivocarse. Revisa sus planes y borradores antes de aceptarlos o enviarlos. Las decisiones finales son tuyas.",
      "Guarda por tu cuenta lo que sea muy importante. No respondemos por pérdidas de datos, citas perdidas ni correos enviados por error, en la medida que la ley lo permita.",
    ],
  },
  {
    id: "planes",
    titulo: "Planes y precios",
    parrafos: [
      "Hoy todo es gratis. La hoja «Planes» de la app es solo de muestra: los precios son de ejemplo, no se cobra nada y no se piden datos de pago.",
      "Si algún día hay planes pagados, te avisaremos antes y tendrás que aceptarlos tú.",
    ],
  },
  {
    id: "cambios",
    titulo: "Cambios a estos términos",
    parrafos: [
      "Podemos cambiar estos términos. Si el cambio es importante, te avisaremos en la app. La fecha de la última versión está al final.",
      "Estos términos se rigen por las leyes de Chile.",
    ],
  },
];

export const PRIVACIDAD: SeccionLegal[] = [
  {
    id: "nube",
    titulo: "Qué guardamos en la nube",
    parrafos: [
      "Si creas una cuenta, tus datos se guardan en Firebase (Google): Auth para tu correo y contraseña, y Firestore para lo demás. Solo tú puedes leer tu parte privada.",
      "Tu parte privada guarda: tus cosas (tareas, eventos, notas, ideas, metas, con título, descripción, fechas, lugar y participantes si los escribes), adjuntos que subas, tus espacios y grupos, tus mensajes con Neka, tus pasos, tu polvo estelar y logros, los días que abres Nekal (para la racha), y tus ajustes (nombre, roles, horario del día y avisos).",
      "En «settings/conexiones» guardamos solo qué cuentas conectaste: proveedor (Google o Microsoft), correo, nombre y desde cuándo; si ya te ofrecimos conectar, y en qué cuentas copiar lo que creas. Nunca los pases de acceso.",
      "Para que Google y Outlook sigan conectados sin volver a vincular, un servidor de Nekal guarda una llave de renovación de cada cuenta conectada, cifrada y fuera de la web. Esa llave solo sirve para pedir accesos nuevos a esa cuenta, y se borra cuando desconectas la cuenta.",
      "Si tu cuenta de Google o Microsoft está conectada, sus eventos se copian a Nekal y quedan guardados como tus cosas, con un enlace al evento original."+
      "Si pegas el enlace de calendario de Canvas, lo guardamos cifrado en el servidor de Nekal, lo leemos para mostrar tus eventos (solo lectura: no cambiamos nada en Canvas) y no lo mostramos otra vez; lo puedes quitar cuando quieras.",
    ],
  },
  {
    id: "amigos",
    titulo: "Lo que ven tus amigos",
    parrafos: [
      "Para Amigos se guarda fuera de tu parte privada: tu código de amigo (con tu nombre), tus amistades (con los nombres de ambos) y tu tarjeta pública.",
      "La tarjeta lleva tu nombre, roles, desde cuándo usas Nekal, nivel, polvo estelar, logros conseguidos y un promedio por área (estudio, trabajo, salud, hogar, social, personal). Nunca lleva nombres de tus espacios ni tus cosas. Solo la ven tus amigos aceptados.",
    ],
  },
  {
    id: "dispositivo",
    titulo: "Lo que queda solo en tu dispositivo",
    parrafos: [
      "Los pases de acceso cortos de Google y Microsoft quedan en tu navegador: en el sessionStorage (Google, se borra al cerrar la pestaña) y en la caché de MSAL (Microsoft). Nunca se suben a nuestra base de datos. La llave de renovación sí está en el servidor, cifrada, como dice «Qué guardamos en la nube».",
      "Como invitado, todo queda en el almacenamiento local del dispositivo.",
    ],
  },
  {
    id: "correo",
    titulo: "Tu correo",
    parrafos: [
      "Si conectas Gmail u Outlook, Nekal lee los correos de los últimos 7 días de tu bandeja de entrada solo para mostrártelos y para que Neka los ordene. Los correos nunca se guardan: viven en la memoria de la app mientras está abierta.",
      "Para ordenarlos, Neka ve solo el remitente, el asunto, la fecha y las primeras líneas. Ve el correo completo solo cuando le pides un borrador de respuesta.",
      "Al abrir un correo, Nekal lo marca como leído. Nada se envía sin que toques Enviar.",
    ],
  },
  {
    id: "neka",
    titulo: "Neka y la IA",
    parrafos: [
      "Neka usa Gemini (Google) por medio de Firebase AI Logic.",
      "En cada mensaje Neka recibe: la fecha y hora, tu horario del día, los nombres de tus espacios y grupos, y tus cosas de ayer a 14 días más (título, tipo, fechas, duración, estado y prioridad), los choques entre ellas, más los últimos 20 mensajes del chat. No recibe adjuntos ni el contenido de notas e ideas.",
      "Si le hablas con audio, el audio se manda a Gemini para pasarlo a texto; se guarda solo el texto.",
      "Para el correo, Neka recibe lo descrito en «Tu correo», junto con tus próximas cosas y los nombres de tus espacios.",
      "Para que solo la app real use la IA, Firebase App Check revisa el navegador con reCAPTCHA Enterprise (Google).",
    ],
  },
  {
    id: "google-uso-limitado",
    titulo: "Uso limitado de datos de Google",
    parrafos: [
      "Nekal pide estos permisos de Google: tu correo y perfil básico, Google Calendar (para leer tus eventos y copiar lo que creas en un calendario «Nekal») y gmail.modify (para leer tus correos, marcarlos como leídos y enviar las respuestas que tú apruebas).",
      "El uso y la transferencia a cualquier otra app de la información recibida de las APIs de Google por parte de Nekal se ajustará a la Política de Datos de Usuario de los Servicios de API de Google (Google API Services User Data Policy), incluidos los requisitos de Uso Limitado.",
      "En inglés: Nekal's use and transfer to any other app of information received from Google APIs will adhere to the Google API Services User Data Policy, including the Limited Use requirements.",
      "En concreto: usamos tus datos de Google solo para las funciones que ves en la app; no los vendemos, no los usamos para publicidad, nadie los lee salvo que tú lo pidas o lo exija la ley, y no los usamos para entrenar modelos de IA generales.",
    ],
  },
  {
    id: "microsoft",
    titulo: "Permisos de Microsoft",
    parrafos: [
      "Con Outlook, Nekal pide en Microsoft Graph: User.Read (tu nombre y correo), Calendars.ReadWrite (leer tus eventos y copiar lo que creas en un calendario «Nekal»), Mail.ReadWrite (leer tus correos y marcarlos como leídos) y Mail.Send (enviar las respuestas que tú apruebas).",
      "Estos datos se usan con las mismas reglas que los de Google.",
    ],
  },
  {
    id: "terceros",
    titulo: "Con quién se comparten",
    parrafos: [
      "No vendemos tus datos ni los usamos para publicidad. Solo pasan por los servicios que hacen funcionar la app: Google (Firebase, Gemini, reCAPTCHA, Gmail y Calendar) y Microsoft (Outlook), que pueden procesarlos fuera de Chile.",
    ],
  },
  {
    id: "derechos",
    titulo: "Tus derechos",
    parrafos: [
      "Según las leyes chilenas 19.628 y 21.719 puedes pedir: acceso (saber qué datos tuyos tenemos), rectificación (corregirlos), supresión (borrarlos), oposición (que no los usemos para algo) y portabilidad (recibirlos en un formato que puedas llevarte).",
      "Puedes corregir y borrar tus cosas desde la app, y desconectar tus cuentas en Ajustes → «Cuentas conectadas».",
      "Por ahora la app no tiene un botón para borrar la cuenta. Para borrarla, o para cualquier otro derecho, escribe a nicoarancibia2003@gmail.com.",
    ],
  },
  {
    id: "seguridad",
    titulo: "Seguridad",
    parrafos: [
      "Las reglas de Firestore solo dejan a cada persona leer y escribir su parte privada. Ningún sistema es perfecto: si pasa algo grave con tus datos, te avisaremos.",
    ],
  },
  {
    id: "cambios-privacidad",
    titulo: "Cambios a esta política",
    parrafos: [
      "Si cambiamos esta política, te avisaremos en la app. La fecha de la última versión está al final.",
    ],
  },
];
