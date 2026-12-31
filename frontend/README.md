# Recursos del frontend

Los recursos visuales son parte del código fuente y viven en `src/assets`:

- `src/assets/Iconos/`: logo e iconos compartidos por la plataforma.
- `src/assets/Softwares/<slug-del-software>/`: imágenes de cada producto, por ejemplo `src/assets/Softwares/Tienda-Gestion/`.

Para añadir un software, crea su carpeta bajo `src/assets/Softwares/`, guarda allí sus imágenes e impórtalas en `src/pages/softwareCatalog.js` para registrar su catálogo y galería. Vite conservará automáticamente el nombre de esa carpeta al generar `dist`.

Vite genera `dist` al compilar y mantiene las imágenes en `Iconos/` o `Softwares/<slug>/`; los recursos compartidos de paquetes van en `assets/`. `dist` es salida compilada, está ignorada por Git y se regenera con `npm run build`.
