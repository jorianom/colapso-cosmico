<img width="782" alt="Schermafbeelding 2022-09-22 om 13 37 22" src="https://user-images.githubusercontent.com/104568148/191741321-32c1f560-29eb-40e0-abc4-1c353b23006f.png">

# Colapso Cósmico - Space Invaders

Un juego Space Invaders personalizado con mecánicas únicas incluyendo agujeros negros/portales, UI animada y narración en español sobre agujeros negros.

## 🎮 Jugar Ahora

**Demo en vivo:** https://jorianom.github.io/colapso-cosmico/

## 🚀 Características

- ✨ **Agujeros Negros**: Portales que teletransportan balas entre ellos
- 🎨 **Estética Retro**: Tema cyberpunk con neón verde
- 🔊 **Narración Educativa**: Diálogos en español sobre física de agujeros negros
- 🎯 **Sistema de Niveles**: Progresión con dificultad incremental
- ⚡ **Optimizado**: 60 FPS constantes con particle pooling y gradient caching
- 🎭 **Efectos Visuales**: Partículas, glows y animaciones CSS

## 🎯 Controles

- **Flechas ← →**: Mover nave
- **Espacio**: Disparar
- **Botón Start Game**: Iniciar juego

## 🛠️ Tecnologías

- **JavaScript Vanilla** (ES6 Modules)
- **Canvas API** (HTML5 2D rendering)
- **Web Audio API** (efectos de sonido)
- **CSS3** (animaciones y estilos)

## 📁 Estructura del Proyecto

```
├── index.html              # Página principal
├── index.js                # Game loop y orquestación
├── dialogue.js             # Sistema de narración no-bloqueante
├── Player.js               # Clase del jugador
├── Enemy.js                # Clase de enemigos
├── EnemyController.js      # Gestión de enemigos
├── Bullet.js               # Clase de balas
├── BulletController.js     # Gestión de balas
├── BlackHole.optimized.js  # Portales con cache compartido
├── BlackHoleController.optimized.js # Gestión de portales
├── ParticlePool.js         # Pool de partículas pre-asignadas
├── LevelManager.js         # Sistema de progresión
├── MovingDirection.js      # Enum de direcciones
├── images/                 # Assets visuales
└── sounds/                 # Audio files
```

## 🚀 Despliegue

Este proyecto se despliega automáticamente en **GitHub Pages** usando **GitHub Actions**.

### Despliegue Automático
Cada push a `main` activa el workflow de despliegue automáticamente.

### Despliegue Manual
1. Ve a la pestaña **Actions** en GitHub
2. Selecciona **"Deploy to GitHub Pages"
3. Click en **"Run workflow"**

## 🎨 Mecánicas Únicas

### Agujeros Negros
- Aparecen cada 10 segundos (configurable)
- Duración de 7 segundos
- Las balas que entran son teletransportadas al otro portal
- Las balas del jugador pueden convertirse en balas enemigas
- Distancia mínima del jugador: 140px

### Sistema de Partículas
- Pool pre-asignado de 200 partículas
- Efectos de explosión al destruir enemigos
- Optimizado para evitar garbage collection

## 🔧 Desarrollo Local

```bash
# Clonar repositorio
git clone https://github.com/jorianom/colapso-cosmico.git

# Abrir con Live Server o cualquier servidor local
# El juego debe correr en un servidor (no file://)
```

## 📝 Licencia

MIT License - Ver archivo LICENSE para detalles

## 🙏 Créditos

- Desarrollado como proyecto educativo
- Fuentes: Press Start 2P (Google Fonts)
- Narración en español sobre física de agujeros negros
