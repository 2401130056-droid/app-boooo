# Boomerang — Plataforma de entregas locales

<p align="center"><img src="logo.png" alt="Logo de Boomerang" width="140"></p>

Boomerang es un proyecto académico de aplicación web para conectar a clientes, negocios de su comunidad y repartidores. Este repositorio contiene un prototipo instalable como PWA, desarrollado con HTML, CSS y JavaScript.

## Estado del proyecto

El prototipo permite explorar los flujos de la aplicación y conserva información en el navegador. La base de datos compartida, la autenticación mediante SMS, los pagos reales, la sincronización entre dispositivos y el rastreo de repartidores desde un servidor están pendientes de integración. Los pedidos, códigos de verificación y recorridos de demostración no representan operaciones reales.

## Funciones del prototipo

- Bienvenida animada y acceso con número de celular y selección de país.
- Código de verificación visible de demostración, selección de rol y aceptación de documentos.
- Direcciones con referencias, selección de punto en mapa y cobertura de ejemplo.
- Categorías, negocios y productos de ejemplo, búsqueda, carrito y notas por producto.
- Flujos de pedidos y seguimiento simulado.
- Formularios para solicitar registro como repartidor o registrar un negocio.
- Apartados de ayuda, ajustes, términos y aviso de privacidad del prototipo.
- Manifest, iconos y service worker para instalación y acceso parcial sin conexión.

## Ejecutar en tu computadora

Se requiere Python 3 para el servidor local. No hay dependencias que instalar mediante npm.

```bash
git clone https://github.com/2401130056-droid/app-boooo.git
cd app-boooo
python3 -m http.server 8000 --bind 127.0.0.1
```

Abre <http://127.0.0.1:8000> en tu navegador. Para probar el registro, utiliza datos ficticios y escribe el código de demostración que muestra la propia aplicación. No se envían mensajes SMS ni WhatsApp.

## Instalar como aplicación

Publica todos los archivos en un alojamiento estático con HTTPS, como el Cloudflare que utiliza el proyecto. Mantén `index.html`, `sw.js`, `pwa.js`, `sprint1.js`, `manifest.webmanifest` y la carpeta `icons` en sus rutas actuales.

- En iPhone o iPad, abre el sitio en Safari y selecciona Compartir → Agregar a pantalla de inicio.
- En navegadores compatibles de escritorio o Android, utiliza la opción de instalación del navegador.
- El service worker requiere HTTPS o localhost. Abrir el HTML directamente como archivo no permite probar todas las funciones de la PWA.

La primera visita necesita conexión para guardar recursos. Los mapas, búsquedas de direcciones y recursos externos que no estén almacenados necesitan internet. El navegador puede bloquear el audio automático de la intro.

## Estructura

| Archivo o carpeta | Función |
| --- | --- |
| `index.html` | Interfaz, estilos y lógica principal del prototipo |
| `sprint1.js` | Flujo local de registro, consentimiento y direcciones |
| `pwa.js` | Registro del service worker y controles de instalación y actualización |
| `sw.js` | Caché de recursos y navegación sin conexión |
| `manifest.webmanifest` | Nombre, alcance, colores e iconos de instalación |
| `offline.html` | Pantalla alternativa sin conexión |
| `icons/`, `apple-touch-icon*.png`, `logo.png` | Recursos gráficos de la aplicación |
| `_headers` | Configuración de cabeceras para alojamientos compatibles |

## Datos de demostración

Los datos se almacenan localmente en el navegador. No existe respaldo ni sincronización con otra instalación. Borrar el almacenamiento del sitio puede eliminar esos datos. Los roles elegidos durante el registro no constituyen permisos de seguridad reales.

## Desarrollo y siguientes pasos

1. Revisar y acordar las historias de usuario con el equipo.
2. Separar progresivamente la interfaz, los estilos y la lógica principal en módulos.
3. Integrar persistencia compartida y autenticación con permisos por rol.
4. Conectar pedidos, pagos y seguimiento con servicios reales.
5. Validar accesibilidad, comportamiento móvil y recuperación ante errores.

## Colaboración

Puedes abrir un issue con el comportamiento esperado, los pasos para reproducir un problema y el navegador utilizado. Evita incluir números de teléfono, direcciones o credenciales personales en los reportes. Las propuestas de cambio deben explicar su propósito y cómo se probaron.

## Créditos y recursos

Proyecto académico Boomerang, desarrollado por Israel Martínez y su equipo. La interfaz utiliza recursos de Tabler Icons, Google Fonts, Leaflet y OpenStreetMap. Los nombres y logotipos de comercios mostrados en la demostración pertenecen a sus respectivos titulares y no implican afiliación.

La licencia de distribución del código está pendiente de definición por el equipo. Este repositorio todavía no declara una licencia de código abierto.

## Página de florería (`floreria/`)

Sitio de una sola página para una florería de ejemplo, «Florería Amapola», en `floreria/index.html`. Funciona sin dependencias: abre <http://127.0.0.1:8000/floreria/> con el servidor local anterior.

- Catálogo con filtros por ocasión y nochebuenas de temporada.
- Armador de ramos (flor, color, cantidad, envoltura y mensaje) con vista previa ilustrada y precio en vivo.
- Carrito guardado en el navegador, costo de envío por zona y resumen del pedido para enviar por WhatsApp o copiar.
- Horario con indicador de «abierto ahora», sección de entregas y datos de contacto.

El nombre, los precios, las zonas, la dirección, el teléfono (55 5555 5555) y el correo son de ejemplo: cámbialos en `floreria/index.html` (arreglos `PRODS`, `FLOWERS`, `ZONES` y `HOURS`, y el número en el enlace de WhatsApp) antes de publicar.
