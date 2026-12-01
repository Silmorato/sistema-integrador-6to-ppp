# Grupo 1 - Autenticación y sistema general

## Archivos

| Archivo | Qué hace |
| --- | --- |
| `index.html` (carpeta principal) | Inicio: muestra los módulos según el rol |
| `modulos/autenticacion/login.html` | Pantalla de inicio de sesión |
| `modulos/autenticacion/usuarios.html` | Listado de usuarios (solo el administrador) |
| `modulos/autenticacion/auth.js` | Usuarios, roles, permisos y seguridad |
| `modulos/autenticacion/autenticacion.css` | Estilos del grupo (no modifica `css/estilos.css`) |

## Usuarios de prueba

Contraseña: el nombre de usuario + `123` (ejemplo: `admin123`).

| Usuario | Rol | Puede entrar a |
| --- | --- | --- |
| admin | Administrador | Todo |
| directivo | Directivo | Laboratorio, Comedor, Notebooks |
| docente | Docente | Laboratorio, Comedor, Notebooks |
| preceptor | Preceptor | Comedor, Notebooks |
| alumno | Alumno | Comedor |
| comedor | Encargado de comedor | Comedor |
| laboratorio | Encargado de laboratorio | Laboratorio |
| gabinete | Encargado de gabinete | Usuario inactivo (no puede entrar) |


## Para los otros grupos: cómo proteger su módulo

Pegar en el `<head>` de su página (por ejemplo, `modulos/comedor/comedor.html`):

```html
<script src="../autenticacion/auth.js"></script>
<script>const sesion = proteger(["admin", "comedor"]);</script>
```

Entre corchetes van los roles que pueden entrar. Los nombres de los roles son:
`admin`, `directivo`, `docente`, `preceptor`, `alumno`, `comedor`, `laboratorio`, `gabinete`.

Si quieren mostrar algo solo a un rol:

```js
if (sesion.rol === "admin") { /* mostrar botón Eliminar */ }
```
