# Con qué se va a hacer el juego

Investigación del 30 de diciembre de 2026. Nada está instalado todavía.

**Decisión propuesta: Unity 6 + Blender + Claude Code + Git.** Falta ver el computador antes de confirmarla.

## Qué usa la gente hoy

| Dato | Unity | Unreal | Godot | Fuente |
|---|---|---|---|---|
| Demos del Steam Next Fest, octubre de 2026 | 45,9 % | 12,3 % | 17,4 % | [GameDiscoverCo, vía GameDev Reports](https://gamedevreports.substack.com/p/weekly-gaming-reports-recap-november-f2f) |
| Motor principal, encuesta GDC (reporte de noviembre de 2026) | 28 % | 35 % | 6 a 11 %, según el grupo | [GameDev Reports](https://gamedevreports.substack.com/p/gdc-the-state-of-the-game-industry-52b) |

Unity es el más usado en juegos independientes; Unreal, entre los profesionales encuestados. Godot es el que más crece.

## Qué funciona mejor cuando programa Claude

- Un creador hizo casi el mismo juego en cuatro motores con Claude Code y Blender durante 4 días. Escogió **Three.js y Unity**. De Unreal dijo que se ve muy bien, pero que sus archivos cerrados frenan a la IA. [Publicación](https://x.com/luccacerf/status/2117328213495967850), [video](https://www.youtube.com/watch?v=uBalYqhdjdg)
- Varios programadores prefieren **Godot** para trabajar con IA, porque casi todo es texto. [Ejemplo 1](https://dev.to/mistyhx/why-ai-writes-better-game-code-in-godot-than-in-unity-10hf), [ejemplo 2](https://dev.to/abagames/godot-is-well-suited-for-game-development-with-ai-coding-agents-2lcm)
- Con Unity hay quejas de conexiones que se congelan. [Recuento de casos](https://chierhu.medium.com/claude-code-for-game-development-7a88fcd19992)

**Por qué Unity y no Godot:** el juego es en 3D, con mucha gente, casas y menús, y el aspecto visual es lo más importante. Godot queda como plan B si el computador es modesto o si la conexión de Unity falla mucho.

## Herramientas y conectores

| Para qué | Herramienta | Costo | Estado |
|---|---|---|---|
| Motor | Unity 6, plan Personal | Gratis por debajo de unos US$200.000 al año ([fuente no oficial](https://ai-game.dev/blog/unity-pricing-unreal-royalties-2026)) | Vigente |
| Claude ↔ Unity | [Plugin oficial](https://docs.unity.com/en-us/ai/unity-plugin/claude-code) y [Unity CLI](https://unity.com/the-unity-cli-1.0-is-here) | Sin confirmar en página oficial | La CLI ya salió de beta |
| Repuesto | [MCP for Unity](https://github.com/CoplayDev/unity-mcp), de la comunidad | Gratis (MIT) | Actualizado el 30 de diciembre de 2026 |
| Modelado | Blender | Gratis | Vigente |
| Claude ↔ Blender | [Conector de Blender Lab](https://claude.com/connectors/blender) | No lo indica la página | [Anunciado en abril de 2026](https://www.anthropic.com/news/claude-for-creative-work) |
| Guardar versiones | Git y GitHub | Gratis | Vigente |

Las funciones de Unity para generar arte con IA sí piden suscripción. No se necesitan.

## Generadores de modelos 3D con IA

Sirven para bocetos y objetos de relleno, no para las piezas principales: [necesitan revisión](https://wavect.io/blog/ai-3d-model-generators-game-development-2026/) y no hay pruebas de que mantengan un mismo estilo. [Licencias](https://vibegamer.io/blog/meshy-vs-tripo-vs-hunyuan-3d): el plan gratis de Tripo no permite uso comercial, el de Meshy exige dar crédito y Hunyuan3D tiene límites por país.

## Instalación en Windows, en este orden

0. **Revisar el computador** (tarjeta gráfica, RAM y espacio libre). Unity pide [mínimo 8 GB de RAM](https://docs.unity3d.com/6000.0/Documentation/Manual/system-requirements.html); con Blender abierto conviene tener 16 o más.
1. **Git**: https://git-scm.com/downloads/win
2. **Claude Code**, en PowerShell ([guía oficial](https://code.claude.com/docs/en/setup)): `irm https://claude.ai/install.ps1 | iex`. Comprobar con `claude --version`.
3. **Unity Hub** y, desde ahí, Unity 6 en la versión marcada LTS. Evitar 6000.5.0 a 6000.5.2: su conexión no arranca.
4. **Unity CLI**: las versiones recientes del Hub la traen. Si falta: `irm https://unity.com/install.ps1 | iex`. En la carpeta del proyecto de Unity: `unity pipeline install`.
5. **Plugin de Unity**, dentro de Claude Code: agregar el catálogo `Unity-Technologies/unity-agent-plugin` e instalar `unity@unity-agent-plugin`. Con Unity abierto, comprobar con `unity status`.
6. **Blender** y su conector, siguiendo la página del conector. También pide un complemento dentro de Blender.
7. **Prueba final:** que Claude cree un cubo en cada programa y tome una captura.

Cuidado: estos conectores ejecutan código en el computador. Usar solo los de esta lista y guardar el trabajo antes de cada sesión.

## Qué no se pudo comprobar

- Los videos de YouTube no se pudieron ver, solo sus títulos y descripciones. Reddit no permite la consulta.
- Las páginas de Unity y Epic se leyeron por medio del buscador, no directamente.
- El costo exacto del conector de Unity y la versión LTS actual. Se confirman al instalar.
