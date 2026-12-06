# Pokédex Kanto — React + Vite

Aplicación SPA migrada a **React** y **Vite** a partir del proyecto de clase. Conserva el enfoque de la primera generación (151 Pokémon), el buscador, los filtros por tipo y la ficha de estadísticas.

## Requisitos
- Node.js 18 o superior
- npm

## Ejecutar
```bash
npm install
npm run dev
```
Abrí la dirección local que muestra Vite (normalmente `http://localhost:5173`).

## Generar versión final
```bash
npm run build
```

## Publicar en GitHub Pages
1. Sube el contenido de esta carpeta a tu repositorio de GitHub.
2. Abre `vite.config.js` y cambia `base: '/'` por `base: '/NOMBRE-DEL-REPOSITORIO/'`. Usa el nombre exacto de tu repositorio. Si el repositorio se llama `usuario.github.io`, deja `base: '/'`.
3. En la terminal ejecuta:
   ```bash
   npm install
   npm run deploy
   ```
4. En GitHub abre **Settings → Pages** y selecciona la rama `gh-pages` y la carpeta `/ (root)`.
5. El enlace tendrá esta forma: `https://TU-USUARIO.github.io/NOMBRE-DEL-REPOSITORIO/`.

## Funciones
- Consulta los 151 Pokémon de Kanto desde PokéAPI.
- Búsqueda por nombre, número o tipo.
- Filtros por los 18 tipos.
- Ficha modal con imagen oficial, altura, peso y estadísticas base.
- Diseño adaptable a computadora, tablet y celular.

## Fuente de datos
[PokéAPI](https://pokeapi.co/)
