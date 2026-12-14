# NEXO Sensorial

**Aplicación PWA de regulación sensorial, respiración guiada, mapas sensoriales y comunicación rápida.**

NEXO Sensorial ayuda a modular la carga sensorial del día a día: perfiles de sonido, luz, tinte visual y vibración que se aplican con un toque, rutinas programadas, mapas de lugares con su nivel de carga, ejercicios de respiración guiada y tarjetas de comunicación rápida para decir "necesito una pausa" sin hablar.

Funciona como **PWA instalable** (móvil, tablet y escritorio) y puede empaquetarse como **APK de Android** con Capacitor. Todo el estado se guarda en local (`localStorage`): **no requiere servidor ni cuenta de usuario**.

> 🧪 Proyecto experimental en fase inicial. No es un dispositivo médico ni sustituye atención profesional.

---

## Características

### 🎛️ Perfiles sensoriales y canales
- **4 plantillas por defecto**: *Concentración*, *Entorno intenso*, *Más estímulo* y *Menos estímulo*, todas editables, además de perfiles personalizados.
- Cada perfil controla cuatro canales:
  - **Núcleo (táctil)** — patrón de vibración (`pulso-suave`, `pulso-ancla`, `ritmico`, `respiracion`) con intensidad 0–100.
  - **Faro (luz)** — temperatura de color 2000–5500 K y brillo 0–100.
  - **Lente (tinte visual)** — tinte de pantalla 0–85 % aplicado como capa superpuesta.
  - **Audio** — atenuación 0 a −40 dB, modo de foco (*Voz clara*, *Filtro urbano*, *Ambiente abierto*, *Ruido rosa suave*), paisaje sonoro y volumen.
- **Simulador de hardware** en vivo que muestra el estado de cada canal del perfil activo (en móvil/tablet va en línea; en escritorio, en la columna derecha).

### 🌊 Motores de experiencia
- **`audioEngine`** — paisajes sonoros generados con Web Audio API: ruido rosa, ruido marrón, lluvia y acorde armónico (sin archivos de audio externos).
- **`hapticEngine`** — patrones de vibración con la Vibration API, escalados por intensidad.
- **`speechEngine`** — lectura en voz alta de las tarjetas de comunicación con `speechSynthesis` (es-ES).
- **Lente de pantalla** opcional que aplica el color del perfil sobre toda la interfaz.

### 🫁 Respiración guiada
- Modal con ritmos visuales configurables: **4-4-6**, **cuadrada** y **4-7-8**.

### ⏰ Rutinas
- Rutinas horarias con duración, perfil asociado y notas (por ejemplo: *Inicio tranquilo del día*, *Trayecto o zona concurrida*, *Bloque de tarea sostenida*).
- Perfil de pausa configurable para volver al estado de menor carga.

### 🗺️ Mapas sensoriales
- Lugares con niveles de carga de **ruido, luz y afluencia** (bajo / medio / alto), punto tranquilo recomendado, notas y **perfil sugerido**.
- Mapa espacial relativo con coordenadas 0–100.

### 💬 Comunicación rápida
- Tarjetas por categorías (*pausa*, *entorno*, *comunicación*, *apoyo*) que se muestran en pantalla grande y pueden leerse en voz alta.
- Selector de **necesidad de apoyo** (*bajar carga*, *subir activación*, *movimiento*, *respirar*, *calma*, *no lo sé*) con sugerencias accionables.

### 📱 PWA e instalación
- Manifest con nombre, iconos `any`/`maskable`, atajos de inicio:
  - **Pausa** → perfil *Menos estímulo* (`/?profile=descompresion`)
  - **Respirar** → ejercicio de respiración (`/?action=breathing`)
  - **Mensajes** → tarjetas de comunicación (`/?tab=comunicacion`)
- Service worker con *autoUpdate*, precache de assets y *cache-first* de Google Fonts → **funciona sin conexión**.
- Banner de instalación, indicador de modo offline y `ErrorBoundary`.
- Metadatos SEO/OG y datos estructurados `WebApplication` (categoría *HealthApplication*).

### ⚙️ Ajustes
- Tema claro / oscuro / sistema, movimiento reducido, simulador visible, tinte de pantalla, campanas y hápticos.
- Persistencia automática en `localStorage` bajo la clave `nexo_sensorial_v1`.

## Estructura del proyecto

```
Nexo2/
├── index.html                     # PWA head: SEO, OG, JSON-LD, fuentes
├── vite.config.ts                 # React + Tailwind + VitePWA (manifest, Workbox)
├── capacitor.config.json          # app.nexo.sensorial → empaquetado Android
├── build-apk-local.sh             # Build local del APK (Capacitor + Gradle)
├── README_APK.md                  # Instrucciones de compilación del APK
├── .github/workflows/
│   └── build-android-apk.yml      # CI: APK automático en GitHub Actions
├── public/                        # Iconos PWA, og-card, robots, sitemap
└── src/
    ├── App.tsx                    # Layout, navegación por pestañas, deep links
    ├── main.tsx / index.css
    ├── components/
    │   ├── ControlTab.tsx         # Selección y gestión de perfiles
    │   ├── ChannelsTab.tsx        # Edición de los 4 canales del perfil
    │   ├── RoutinesTab.tsx        # Rutinas horarias
    │   ├── MapsTab.tsx            # Mapa y lugares sensoriales
    │   ├── MessagesTab.tsx        # Tarjetas de comunicación
    │   ├── SettingsTab.tsx        # Preferencias globales
    │   ├── HardwareSimulator.tsx  # Simulador en vivo de los canales
    │   ├── BreathingModal.tsx     # Respiración guiada
    │   ├── CreateProfileModal.tsx / UserManualModal.tsx
    │   ├── PWAInstallBanner.tsx   # Instalación + indicador offline
    │   └── ErrorBoundary.tsx
    ├── hooks/
    │   ├── useNexoState.ts        # Estado global + persistencia + tema
    │   └── usePWAInstall.ts       # Prompt de instalación de la PWA
    ├── utils/
    │   ├── audioEngine.ts         # Web Audio: rosa, marrón, lluvia, armónico
    │   ├── hapticEngine.ts        # Patrones de vibración
    │   └── speechEngine.ts        # Síntesis de voz (es-ES)
    ├── data/defaults.ts           # Perfiles, rutinas, lugares, tarjetas
    └── types/nexo.ts              # Tipos del dominio
```

## Stack tecnológico

| Capa        | Tecnología                                              |
| ----------- | ------------------------------------------------------- |
| UI          | React 19 + TypeScript                                   |
| Estilos     | Tailwind CSS 4 (`@tailwindcss/vite`)                    |
| Build       | Vite 8 + `vite-plugin-pwa` (Workbox)                    |
| Animaciones | `motion`                                                |
| Iconos      | `lucide-react`                                          |
| Móvil       | Capacitor (Android) + GitHub Actions para el APK        |
| Audio/Voz   | Web Audio API · Vibration API · SpeechSynthesis API     |
| Estado      | Hook propio `useNexoState` + `localStorage`             |

## Requisitos

- **Node.js** ≥ 20 (o [Bun](https://bun.sh), el repo incluye `bun.lock`)
- Navegador moderno con soporte de Web Audio y service workers
- *(Solo para APK local)* Java 17 + Android SDK ([Android Studio](https://developer.android.com/studio))

## Puesta en marcha

```bash
git clone https://github.com/inigo9937-hash/Nexo2.git
cd Nexo2
npm install        # o: bun install
npm run dev        # http://localhost:3000
```

La app arranca en modo local con datos de ejemplo; no hace falta configurar nada más. El repo incluye un `.env.example` (heredado de la plantilla de AI Studio) por si en el futuro se conecta la API de Gemini, pero **en su estado actual no se usa ninguna clave de API**.

## Scripts

| Script    | Comando                    | Descripción                                    |
| --------- | -------------------------- | ---------------------------------------------- |
| `dev`     | `vite --port=3000 --host=0.0.0.0` | Servidor de desarrollo en el puerto 3000. |
| `build`   | `vite build`               | Compila la PWA a `dist/`.                      |
| `preview` | `vite preview`             | Previsualiza el build.                         |
| `lint`    | `tsc --noEmit`             | Comprobación de tipos.                         |
| `clean`   | `rm -rf dist server.js`    | Elimina artefactos de build.                   |

## Deep links

La app interpreta parámetros de la URL al arrancar:

| Parámetro   | Ejemplo                          | Efecto                                   |
| ----------- | -------------------------------- | ---------------------------------------- |
| `tab`       | `/?tab=comunicacion`            | Abre la pestaña indicada                 |
| `profile`   | `/?profile=descompresion`       | Activa el perfil sensorial indicado      |
| `action`    | `/?action=breathing`            | Abre el ejercicio de respiración         |

## Compilar el APK de Android

Hay dos opciones (detalladas en [`README_APK.md`](./README_APK.md)):

**Opción 1 — GitHub Actions (sin instalar nada)**
1. Sube el repo a GitHub (rama `main`).
2. En la pestaña **Actions**, ejecuta el flujo **Build Android APK (NEXO Sensorial)**.
3. Descarga el artefacto `nexo-sensorial-debug-apk` con `app-debug.apk` (~2 min).

**Opción 2 — Local**
```bash
chmod +x build-apk-local.sh
./build-apk-local.sh
# → android/app/build/outputs/apk/debug/app-debug.apk
```

## Accesibilidad

- Interfaz en **español**, orientación vertical y objetivos táctiles ≥ 44 px.
- Navegación por pestañas con `aria-current`, avisos con `role="status"` / `aria-live`.
- Soporte de **movimiento reducido**, tema oscuro y `prefers-color-scheme`.
- Comunicación alternativa por texto, voz y vibración.

## Estado del proyecto

Fase **experimental** (primeros commits, plantilla de partida incluida):

- Los perfiles de luz/tinte son simulados en pantalla; la integración con hardware real (bombillas, wearables) es futura.
- La API de Gemini está declarada en la plantilla pero **no hay backend activo**: todo funciona en local.
- Las rutinas son recordatorios visuales dentro de la app, no integran el calendario del sistema.

## Licencia

Sin licencia definida todavía. Todos los derechos reservados por defecto mientras no se añada un archivo `LICENSE`.
