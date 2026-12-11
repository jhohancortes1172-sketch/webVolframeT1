# Volframe - sitio web

## Ejecutar con XAMPP

El formulario de contacto guarda los envíos en MySQL. Después de guardarlo, muestra un enlace al chat de Instagram de Volframe. Instagram requiere que la persona copie y envíe el mensaje manualmente; el sitio no puede enviar un DM automáticamente.

1. Copia la carpeta del proyecto a `C:\xampp\htdocs\webVolframeT1`.
2. Inicia **Apache** y **MySQL** desde el panel de XAMPP.
3. Abre `http://localhost/phpmyadmin`, selecciona **Importar** y carga `database.sql` si aún no importaste la base de datos.
4. Revisa las variables de conexión (`$dbHost`, `$dbName`, `$dbUser`, `$dbPassword`) en `api/guardar-contacto.php` y ajústalas a tu instalación local de MySQL.
5. Abre el sitio en `http://localhost/webVolframeT1/`. No uses Live Server para probar el envío, porque no ejecuta PHP.

Cuando el formulario se guarde, conserva el texto, abre el chat de Instagram y pégalo para enviarlo. Los registros también quedan en `volframe_contacto.contactos`.

Los mensajes quedan en la tabla `volframe_contacto.contactos`. Puedes revisarlos desde phpMyAdmin con:

```sql
SELECT id, nombre_completo, correo, telefono, asunto, mensaje, fecha_creacion
FROM contactos
ORDER BY fecha_creacion DESC;
```

La conexión configurada inicialmente usa `root` sin contraseña, como algunas instalaciones locales de XAMPP. Usa credenciales seguras y HTTPS antes de publicar el sitio en Internet; no expongas una cuenta administrativa de MySQL.

## Estructura

- `index.html`
- `css/styles.css`
- `js/main.js`
- `api/guardar-contacto.php`
- `database.sql`
- `img/` y `video/` (recursos multimedia del sitio)
