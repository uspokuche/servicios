# Servicios · Ángel Henríquez

Página de presentación del **bot de WhatsApp para gestión de suscripciones, pagos, soporte y consultas GPS (BOT-GPS)**, junto con un catálogo filtrable de **20 soluciones enfocadas en los problemas que resuelven** (ventas y WhatsApp, operaciones, administración, automatización y tecnología) y una demostración interactiva sincronizada con un panel administrativo simulado.

- **Sitio en vivo (GitHub Pages):** https://uspokuche.github.io/servicios/

## Estructura del proyecto

- `index.html` — Estructura semántica, metadatos Open Graph / Twitter Cards y modal de demostración.
- `styles.css` — Estilos responsivos, variables de diseño y soporte para `prefers-reduced-motion`.
- `app.js` — Lógica del simulador interactivo del bot de WhatsApp, sincronización con el panel demo y filtros del catálogo.
- `favicon.svg` — Ícono vectorial de marca (`AH`).
- `og-preview.png` — Imagen de vista previa (1200×630) para enlaces compartidos en WhatsApp y redes sociales.

## Vista previa local

No requiere dependencias ni compilación. Puedes abrir `index.html` directamente en el navegador o servir la carpeta con cualquier servidor estático:

```bash
python -m http.server 8000
```
