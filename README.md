# Servicios · Ángel Henríquez

Página comercial de **Software a medida y Automatización por WhatsApp** orientada a los problemas operativos, comerciales y administrativos que resuelven los sistemas desarrollados por Ángel Henríquez.

- **Sitio en vivo (GitHub Pages):** https://uspokuche.github.io/servicios/

## Qué incluye

- **Hero con vista previa interactiva en 3 pestañas:** *Cobranza y GPS*, *Prospección B2B* y *Operación y Control*.
- **Comparativa Antes vs. Después:** Contraste directo entre la operación manual y los flujos automatizados con control humano.
- **Catálogo de 20 soluciones por problema:** Filtrable por área (*Ventas y WhatsApp*, *Operaciones*, *Administración*, *Automatización* y *Tecnología*) con consulta directa por WhatsApp prellenada.
- **Proceso en 3 pasos y selector dinámico de contacto:** Personaliza el mensaje de WhatsApp según el problema elegido.
- **Demo interactiva en modal (`<dialog>`):** Simulador local del bot de WhatsApp sincronizado en vivo con un panel administrativo.

## Estructura

- `index.html` — Estructura semántica y metadatos Open Graph / Twitter Cards.
- `styles.css` — Estilos responsivos, variables de diseño y soporte para `prefers-reduced-motion`.
- `app.js` — Lógica del simulador de WhatsApp, pestañas del Hero, filtros del catálogo y selector de contacto.
- `favicon.svg` — Ícono vectorial de marca (`AH`).
- `og-preview.png` — Imagen de vista previa (`1200×630`) para enlaces compartidos en WhatsApp y redes sociales.

## Vista previa local

No requiere dependencias ni compilación. Abre `index.html` en tu navegador o ejecuta:

```bash
python -m http.server 8000
```
