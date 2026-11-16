// ============================================================
//  auth.js - Autenticación y roles del Sistema Escolar (Grupo 1)
// ============================================================

// ---------- 1. ROLES (los sugeridos en docs/acuerdos-de-interfaz.md) ----------
const ROLES = {
  admin: "Administrador",
  directivo: "Directivo",
  docente: "Docente",
  preceptor: "Preceptor",
  alumno: "Alumno",
  comedor: "Encargado de comedor",
  laboratorio: "Encargado de laboratorio",
  gabinete: "Encargado de gabinete",
};

// ---------- 2. USUARIOS ----------
// La contraseña NO se guarda escrita: se guarda su hash SHA-256.
// Contraseña de prueba de cada usuario: su nombre de usuario + "123" (ej: admin123).
// Para sacar el hash de una contraseña nueva: abrí el login, F12 > Consola
// y escribí:  await hashear("laContraseña")
const USUARIOS = [
  { usuario: "admin",       nombre: "Ana",    apellido: "Gómez",     rol: "admin",       estado: "Activo",   clave: "240be518fabd2724ddb6f04eeb1da5967448d7e831c08c8fa822809f74c720a9" },
  { usuario: "directivo",   nombre: "Carlos", apellido: "Ruiz",      rol: "directivo",   estado: "Activo",   clave: "1705a369e59361e7b85a0d3b95c96b82725ff35a874916576ba3281c8d28048d" },
  { usuario: "docente",     nombre: "Laura",  apellido: "García",    rol: "docente",     estado: "Activo",   clave: "9228105f4ea40ae4b70fde55ee2caf4495c1f188333c41ef566417ab04819f56" },
  { usuario: "preceptor",   nombre: "Diego",  apellido: "Sosa",      rol: "preceptor",   estado: "Activo",   clave: "4e277adc6d139560de0767a142b1888fa0d8f554fdd8b38a5c95758d9b398548" },
  { usuario: "alumno",      nombre: "Juan",   apellido: "Pérez",     rol: "alumno",      estado: "Activo",   clave: "c1042ecc51482cef39f2e89e1273a35074db7f873f1ac6050efd546a9bceefc0" },
  { usuario: "comedor",     nombre: "Marta",  apellido: "López",     rol: "comedor",     estado: "Activo",   clave: "397776c312931ad6b13a6e4fa1f4f7b46cb553c48d751633ca26e353bd74a2b8" },
  { usuario: "laboratorio", nombre: "Pablo",  apellido: "Díaz",      rol: "laboratorio", estado: "Activo",   clave: "f35dd11826f481f839558cdf80fc18c40bc662d164ef885a58a561c884ee6a7f" },
  { usuario: "gabinete",    nombre: "Sofía",  apellido: "Martínez",  rol: "gabinete",    estado: "Inactivo", clave: "dbbdadff06c79bf683c369bfd3333d809355020b37fd1d70cd009bffabb4cad7" },
];

// ---------- 3. MÓDULOS Y QUÉ ROLES PUEDEN ENTRAR ----------
// La url se escribe desde la carpeta principal del proyecto.
const MODULOS = [
  { nombre: "Laboratorio", url: "modulos/laboratorio/laboratorio.html", roles: ["admin", "directivo", "docente", "laboratorio"] },
  { nombre: "Comedor",     url: "modulos/comedor/comedor.html",         roles: ["admin", "directivo", "docente", "preceptor", "alumno", "comedor"] },
  { nombre: "Notebooks",   url: "modulos/notebooks/notebooks.html",     roles: ["admin", "directivo", "docente", "preceptor", "gabinete"] },
  { nombre: "Usuarios",    url: "modulos/autenticacion/usuarios.html",  roles: ["admin"] },
];

// ---------- 4. AJUSTES DE SEGURIDAD ----------
const MAX_INTENTOS = 3;        // intentos fallidos permitidos
const SEGUNDOS_BLOQUEO = 30;   // tiempo de bloqueo
const MINUTOS_SESION = 60;     // la sesión vence a la hora

// Ubicación de las páginas. Se calcula desde donde está este archivo,
// así funciona desde cualquier carpeta del proyecto.
const CARPETA_AUTH = new URL(".", document.currentScript.src);
const RAIZ = new URL("../../", CARPETA_AUTH);
const PAGINA_LOGIN = new URL("login.html", CARPETA_AUTH).href;
const PAGINA_INICIO = new URL("index.html", RAIZ).href;


// Convierte un texto en su hash SHA-256 (usa la función que trae el navegador)
async function hashear(texto) {
  const bytes = new TextEncoder().encode(texto);
  const hash = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(hash))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

// Devuelve cuántos segundos falta de bloqueo (0 si no está bloqueado)
function segundosBloqueado() {
  const hasta = Number(localStorage.getItem("bloqueadoHasta")) || 0;
  return Math.max(0, Math.ceil((hasta - Date.now()) / 1000));
}

// Intenta iniciar sesión. Devuelve un mensaje de error, o "" si salió bien.
async function iniciarSesion(usuario, clave) {
  if (usuario === "" || clave === "") {
    return "Completá el usuario y la contraseña.";
  }

  if (segundosBloqueado() > 0) {
    return "Demasiados intentos. Esperá " + segundosBloqueado() + " segundos.";
  }

  const claveHash = await hashear(clave);
  const encontrado = USUARIOS.find(
    (u) => u.usuario === usuario.toLowerCase() && u.clave === claveHash
  );

  if (!encontrado) {
    let intentos = Number(localStorage.getItem("intentos")) || 0;
    intentos++;
    if (intentos >= MAX_INTENTOS) {
      localStorage.setItem("bloqueadoHasta", Date.now() + SEGUNDOS_BLOQUEO * 1000);
      localStorage.setItem("intentos", 0);
      return "Demasiados intentos. Esperá " + SEGUNDOS_BLOQUEO + " segundos.";
    }
    localStorage.setItem("intentos", intentos);
    // Mismo mensaje si falla el usuario o la clave: no revela qué usuarios existen
    return "Usuario o contraseña incorrectos.";
  }

  if (encontrado.estado !== "Activo") {
    return "Tu usuario está inactivo. Consultá con el administrador.";
  }

  // Login correcto: se borran los intentos y se guarda la sesión
  localStorage.removeItem("intentos");
  const sesion = {
    usuario: encontrado.usuario,
    nombre: encontrado.nombre + " " + encontrado.apellido,
    rol: encontrado.rol,
    vence: Date.now() + MINUTOS_SESION * 60 * 1000,
  };
  sessionStorage.setItem("sesion", JSON.stringify(sesion));
  return "";
}

// Devuelve la sesión actual, o null si no hay o ya venció
function obtenerSesion() {
  const sesion = JSON.parse(sessionStorage.getItem("sesion"));
  if (sesion === null) return null;
  if (Date.now() > sesion.vence) {
    sessionStorage.removeItem("sesion");
    return null;
  }
  return sesion;
}

// Va al principio de cada página protegida.
// Sin sesión -> al login. Rol sin permiso -> al inicio.
function proteger(rolesPermitidos) {
  const sesion = obtenerSesion();
  if (sesion === null) {
    location.replace(PAGINA_LOGIN + "?sinSesion=1");
    return null;
  }
  if (rolesPermitidos && !rolesPermitidos.includes(sesion.rol)) {
    location.replace(PAGINA_INICIO + "?sinPermiso=1");
    return null;
  }
  return sesion;
}

// Módulos que puede ver el usuario que inició sesión
function modulosPermitidos() {
  const sesion = obtenerSesion();
  if (sesion === null) return [];
  return MODULOS.filter((m) => m.roles.includes(sesion.rol));
}

// Dirección completa de un módulo
function urlModulo(modulo) {
  return new URL(modulo.url, RAIZ).href;
}

function cerrarSesion() {
  sessionStorage.removeItem("sesion");
  location.replace(PAGINA_LOGIN);
}
