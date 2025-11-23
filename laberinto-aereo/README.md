# Laberinto Aéreo

Juego de laberinto con vista aérea (top-down) implementado en HTML, CSS y JavaScript.

Cómo usar

1. Abre `laberinto-aereo/index.html` en tu navegador (doble clic o "Abrir con").
2. Ajusta "Columnas", "Filas" y "Tamaño celda" si quieres cambiar la dificultad y escala.
3. Presiona "Generar laberinto" para crear uno nuevo.
4. Usa las flechas del teclado o WASD para moverte por el laberinto. Llega a la celda verde para ganar.
5. "Reiniciar jugador" te devuelve al inicio.

Notas

- El generador usa el algoritmo de Backtracker (DFS) para crear laberintos perfectos.
- Para mejorar: animaciones de movimiento, guardar tiempos, niveles y obstáculos móviles.

Archivos

- `index.html` — interfaz y canvas.
- `style.css` — estilos.
- `script.js` — lógica del generador y juego.

Disfruta y dime si quieres que añada:
- Animación suave del jugador entre celdas.
- Contador de tiempo / mejores tiempos.
- Guardado de niveles o niveles predefinidos.
- Version móvil con toques en pantalla.
