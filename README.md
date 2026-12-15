# NEXO Sensorial

**NEXO Sensorial** es una aplicación web progresiva (PWA) pensada para facilitar la regulación sensorial, la organización de rutinas, la orientación en lugares cotidianos y la comunicación rápida desde el móvil o el ordenador, incluso sin conexión a internet.

> **Aviso:** Esta aplicación es una herramienta de apoyo personal y simulación de interfaz local. No sustituye orientación clínica ni controla dispositivos físicos externos por Bluetooth.

---

## Funcionalidades principales

- **Control (`Ajustes rápidos`)**:
  - 4 plantillas editables (*Concentración*, *Entorno intenso*, *Más estímulo*, *Menos estímulo*) y creación de ajustes propios.
  - Selector contextual no intrusivo (*«¿Qué te vendría bien ahora?»*).
  - **Botón de pausa (mantener 1 s)** configurable para aplicar al instante un perfil tranquilo.
  - **Respiración guiada opcional** (*4-4-6*, *4-4-4-4*, *4-7-8*) con anillo visual, avisos suaves y control manual completo.
- **Canales (`Audio, Luz y Tacto`)**:
  - Generador sonoro local con Web Audio API (*Ruido rosa*, *Ruido marrón*, *Lluvia suave*, *Tono cálido* y *Silencio*).
  - Simulador de temperatura de color (Kelvin), brillo Beacon y filtro óptico Lens con opción de aplicar un tinte suave directamente sobre la pantalla.
  - Patrones de vibración háptica (`navigator.vibrate`) para móviles compatibles.
- **Rutinas y movimiento**:
  - Bloques horarios configurables con temporizador regresivo tranquilo.
  - Registro libre de caminatas, estiramientos y pausas corporales (con soporte opcional de sensor de movimiento en móviles).
- **Mapas sensoriales**:
  - Directorio visual de lugares frecuentes clasificados por carga de ruido, luz y afluencia, con zona tranquila recomendada y acceso directo al perfil sugerido.
- **Mensajes rápidos**:
  - Tarjetas visuales editables y texto libre con **vista a pantalla completa de alto contraste** y lectura en voz alta en español (`SpeechSynthesis`).
- **Manual de usuario en Lectura Fácil**:
  - Guía paso a paso con frases claras y botón de lectura en voz alta en cada apartado, accesible desde **Manual** (barra superior) y **Ajustes**.
- **Privacidad y copias de seguridad**:
  - Todos los datos se guardan localmente en el dispositivo (`localStorage`), con exportación e importación de copia privada en `.json`.

---

## Instalación rápida en móvil (PWA)

La aplicación funciona sin conexión y puede instalarse directamente en la pantalla de inicio:

- **Android (Chrome / Edge):** Pulsa **Instalar en Android** en la barra superior o en **Ajustes**, o usa *Añadir a pantalla de inicio* en el menú del navegador. Incluye accesos rápidos al mantener pulsado el icono (*Menos estímulo*, *Respirar*, *Mensajes*).
- **iPhone / iPad (Safari):** Pulsa **Compartir** → **Añadir a pantalla de inicio**.

---

## Desarrollo local

Requisitos: **Node.js 20+**

```bash
# 1. Instalar dependencias
npm install

# 2. Arrancar entorno de desarrollo (puerto 3000)
npm run dev

# 3. Comprobar tipos TypeScript
npm run lint

# 4. Generar compilación de producción (dist/)
npm run build
Compilar archivo .APK para Android
El repositorio incluye capacitor.config.json, build-apk-local.sh y el flujo .github/workflows/build-android-apk.yml.
Opción A: Automáticamente en GitHub Actions
Sube este proyecto a un repositorio de GitHub en la rama main.
Abre la pestaña Actions y ejecuta Build Android APK (NEXO Sensorial).
Descarga el artefacto nexo-sensorial-debug-apk con el archivo app-debug.apk.
Opción B: En local con Capacitor
Requisitos adicionales: Java 17 y Android SDK (Android Studio).
Bash
chmod +x build-apk-local.sh
./build-apk-local.sh
El APK generado quedará en android/app/build/outputs/apk/debug/app-debug.apk. Consulta README_APK.md para más detalles.
Estructura del proyecto
Text
├── .github/workflows/   # Flujo de compilación automática de APK
├── public/              # Iconos PWA, tarjeta social OG, robots.txt, sitemap.xml y paquete .zip
├── src/
│   ├── components/      # Pestañas, simulador, modales y manual en lectura fácil
│   ├── data/            # Plantillas iniciales, rutinas, lugares y tarjetas
│   ├── hooks/           # Estado persistente (useNexoState) e instalación PWA
│   ├── types/           # Definiciones TypeScript
│   ├── utils/           # Motores Web Audio, vibración háptica y síntesis de voz
│   ├── App.tsx          # Shell adaptable (móvil y escritorio)
│   └── main.tsx         # Punto de entrada con ErrorBoundary
├── capacitor.config.json
├── build-apk-local.sh
├── index.html
└── vite.config.ts
