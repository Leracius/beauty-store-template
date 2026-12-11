# Salvia & Piel — Plantilla Editorial para Centro de Estética y Boutique Skincare

**Salvia & Piel** es una aplicación web *Single Page (SPA)* diseñada bajo la estética de **"Lujo Silencioso / Editorial Botánico"** para centros de estética clínica, consultorios dermatológicos y boutiques de dermocosmética.

Funciona como una **plantilla profesional lista para adaptar y comercializar**: toda la identidad del negocio (marca, tratamientos, catálogo de productos, especialistas, preguntas frecuentes, reseñas, horarios, ubicación y contacto) se centraliza en un único objeto de configuración (`ESTETICA_CONFIG`) para personalizar el sitio completo en menos de 2 minutos, e incorpora un **Estudio de Estilo, Paleta y Banner en tiempo real** junto con un **emblema 3D interactivo en el header** construido con Three.js y React Three Fiber.

---

## 1. ¿Qué es y cómo funciona?

El proyecto combina dos capas integradas de forma limpia y liviana:

1. **Capa Editorial e Interactiva (`/index.html`)**:
   - Maquetado semántico con **Tailwind CSS** y **variables CSS RGB dinámicas** (`--bg-primary`, `--bg-secondary`, `--bg-card`, `--text-primary`, `--text-secondary`, `--accent`, etc.) que permiten cambiar al instante entre 10 paletas de colores y 4 estilos tipográficos/geométricos.
   - **Motor de configuración (`ESTETICA_CONFIG`)**: al cargar el DOM (`DOMContentLoaded`), el script hidrata dinámicamente todas las secciones (header, hero, barra de confianza, pestañas de tratamientos, grilla de productos, equipo médico, testimonios, preguntas frecuentes, footer y modal de reserva).
   - **Persistencia local (`localStorage`)**: guarda automáticamente el estilo tipográfico, la paleta de colores y la configuración del banner superior elegidos por el usuario.

2. **Capa 3D en el Header (`/src/main.tsx` + `/src/components/Header3DEmblem.tsx`)**:
   - Monta un lienzo WebGL compacto (`#header-3d-root`) junto al logotipo tipográfico en el header usando **React 19**, **Three.js** y **@react-three/fiber**.
   - Representa una escultura botánica compuesta de **7 piezas procedurales** (base de travertino, collarín de bronce cepillado, hoja botánica extruida, gota de sérum de vidrio translúcido, núcleo dorado interior, aro orbital metálico y perla en órbita).
   - Observa los atributos del documento (`MutationObserver`) para sincronizar los materiales 3D al instante con cualquier paleta seleccionada, detecta renderizado WebGL por software para optimizar rendimiento, respeta `prefers-reduced-motion` y ofrece un respaldo vectorial SVG si WebGL no está disponible.

---

## 2. Diagramas de Flujo

### 2.1 Flujo de Carga, Hidratación y Personalización en Vivo

```mermaid
flowchart TD
    A[Carga de index.html] --> B[Lectura de ESTETICA_CONFIG]
    B --> C[Hidratación del DOM]
    C --> C1[Header, Hero y Barra de Confianza]
    C --> C2[Tabs y Grilla de Tratamientos]
    C --> C3[Catálogo Boutique 4 Productos]
    C --> C4[Especialistas, Testimonios, FAQ y Mapa]

    A --> D[Carga de /src/main.tsx]
    D --> E[Montaje de Header3DEmblem en #header-3d-root]

    A --> F[initThemeStudio: Lee localStorage]
    F --> G[Aplica Estilo, Paleta y Banner guardados]

    U[Usuario abre Panel Estilo y Color] --> U1{¿Qué modifica?}
    U1 -->|Estilo| S1[Cambia data-style en html: fuentes y radios]
    U1 -->|Paleta| P1[Actualiza variables CSS --bg / --text / --accent]
    P1 --> P2[Actualiza SVG del Favicon dinámicamente]
    P1 --> P3[MutationObserver actualiza materiales del Emblema 3D]
    U1 -->|Banner Superior| B1[Visible/Oculto, Texto en vivo, Tono o Velocidad]
    S1 & P1 & B1 --> L[(Persiste en localStorage)]
```

### 2.2 Flujo de Conversión: Reserva de Turnos y Compras por WhatsApp

```mermaid
flowchart LR
    T[Tarjeta de Tratamiento] -->|Clic en Reservar| M[Abre Modal de Reserva Rápida]
    H[CTA Header / Hero / Footer / Barra Móvil] -->|Clic en Agendar| M
    M --> F1[Selecciona Tratamiento, Día, Franja y Nombre opcional]
    F1 --> G[Genera vista previa del mensaje en tiempo real]
    G --> A1[Botón Copiar Texto -> Portapapeles]
    G --> A2[Botón Continuar en WhatsApp -> wa.me con texto codificado]

    P[Tarjeta de Producto Boutique] -->|Consultar / Comprar| W[Abre enlace directo wa.me con producto y precio]
```

### 2.3 Flujo de Renderizado y Resiliencia del Emblema 3D

```mermaid
flowchart TD
    M1[Montaje Header3DEmblem] --> W{¿WebGL disponible?}
    W -->|No o Contexto Perdido| FB[Muestra Fallback SVG Botánico]
    W -->|Sí| SW{¿WebGL por Software o GPU?}
    SW -->|Software| OPT1[DPR 1, sin antialias, sin pase transmission]
    SW -->|GPU Hardware| OPT2[DPR 1-2, antialias y vidrio físico refractive]
    OPT1 & OPT2 --> ENV[RoomEnvironment PMREM + Iluminación Cálida/Fría]
    ENV --> LOOP{¿prefers-reduced-motion?}
    LOOP -->|Activo| STAT[Pose estática compuesta]
    LOOP -->|Desactivado| ANIM[Rotación suave + inclinación reactiva al puntero]
```

---

## 3. Todas las Posibilidades que Ofrece

### Personalización Rápida para Negocios (Plantilla Reutilizable)
Desde el bloque `ESTETICA_CONFIG` en `/index.html` puedes adaptar todo el sitio editando únicamente un objeto JavaScript:
- **Identidad y contacto**: nombre de marca, eslogan, año, matrícula/habilitación, teléfono WhatsApp, email, dirección, nota barrial, horarios de atención y URLs de Google Maps.
- **Hero y métricas de confianza**: titular, subtítulo, texto de CTAs, fotografía principal y 4 pilares de respaldo clínico.
- **Categorías y tratamientos**: pestañas configurables (`Facial`, `Corporal`, `Depilación / Láser`, `Masajes` o las que agregues) con tarjetas adaptables para móvil y escritorio.
- **Boutique skincare**: catálogo con foto, nombre, tipo de piel/contenido, descripción, precio y compra directa por WhatsApp.
- **Equipo, testimonios y FAQ**: especialistas con iniciales, matrícula y especialidad; reseñas de pacientes; y acordeón de preguntas frecuentes.

### Estudio Interactivo de Estilo, Color y Banner (40+ Combinaciones en Vivo)
Desde el botón flotante inferior derecho (**Estilo y color**) cualquier visitante o cliente puede probar en vivo:

- **4 Estilos Tipográficos y de Geometría**:
  1. **Botánico Suave** (*Cormorant Garamond + Plus Jakarta Sans*, marco arqueado clásico y botones pill).
  2. **Alta Costura** (*Playfair Display + DM Sans*, esquinas arquitectónicas rectas de 6px).
  3. **Clínico Moderno** (*Outfit + Plus Jakarta Sans*, estética tecnológica limpia con radios de 10–12px).
  4. **Atelier Orgánico** (*Fraunces + Manrope*, marco hero asimétrico orgánico y tarjetas amplias).

- **10 Paletas Curadas con Contraste Verificado (8 Claras + 2 Nocturnas)**:
  1. *Salvia & Alabastro* (Botánico clásico)
  2. *Arcilla & Lino* (Solar editorial)
  3. *Piedra & Olivo* (Clínica mineral)
  4. *Rosa Té & Ciruela* (Parisino empolvado)
  5. *Bruma & Pizarra* (Spa nórdico)
  6. *Champagne & Bronce* (Atelier dorado)
  7. *Porcelana & Jade* (Dermo clínico)
  8. *Lino & Azul Tinta* (Mediterráneo)
  9. *Carbón & Salvia* (Boutique nocturna — modo oscuro)
  10. *Obsidiana & Arena* (Lujo nocturno — modo oscuro)

- **Banner Deslizante Superior (Marquee) Personalizable**:
  - Activar o desactivar visibilidad al instante.
  - Editar el texto promocional en vivo desde el panel.
  - Elegir entre **4 tonos** integrados con la paleta activa (*Acento*, *Arena*, *Contraste*, *Alabastro*).
  - Regular la **velocidad de desplazamiento** (*Suave*, *Normal*, *Ágil*), con pausa automática al pasar el cursor y soporte nativo para `prefers-reduced-motion`.

### Detalles de Experiencia de Usuario (UX) e Ingeniería
- **Emblema 3D reactivo en el Header**: acompaña la marca con movimiento sutil e interacción al pasar el puntero, cambiando su color de hoja, esencia y perla al elegir una nueva paleta.
- **Favicon SVG adaptativo**: el ícono de la pestaña del navegador se actualiza dinámicamente con los colores del tema seleccionado.
- **Conversión optimizada en móvil**:
  - Barra inferior fija (`Agendar Turno`) de lectura clara y área táctil amplia en dispositivos móviles.
  - Pestañas de tratamientos flexibles que se acomodan en múltiples filas sin deformarse en pantallas estrechas o con muchas categorías.
  - Modal de reserva rápida con preselección automática del tratamiento elegido, copia de mensaje en un clic y apertura directa en WhatsApp.
- **Mapa desaturado por CSS**: el iframe de Google Maps aplica automáticamente un filtro cálido/invertido acorde a paletas claras u oscuras para integrarse visualmente sin romper la estética.
- **Accesibilidad y rendimiento**: animaciones de entrada por `IntersectionObserver`, acordeón FAQ fluido por CSS Grid, navegación por teclado (`Escape` para cerrar modales/popovers, `aria-selected`, `aria-pressed`) y cero dependencias de bases de datos externas.

---

## 4. Estructura del Proyecto

```text
├── index.html                        # SPA principal, Tailwind CDN, ESTETICA_CONFIG y motor JS
├── metadata.json                     # Metadatos del proyecto
├── package.json                      # Dependencias (React 19, Three.js, R3F, Vite 8)
├── tsconfig.json                     # Configuración TypeScript
├── vite.config.ts                    # Configuración Vite + copia de assets estáticos al build
├── public/
│   └── favicon.svg                   # Favicon vectorial botánico por defecto
└── src/
    ├── main.tsx                      # Montaje de Header3DEmblem en #header-3d-root
    ├── App.tsx                       # Exportación del componente 3D
    ├── index.css                     # Hoja de estilos base
    ├── components/
    │   └── Header3DEmblem.tsx        # Escena Three.js / React Three Fiber con fallback SVG
    └── assets/
        └── images/                   # Fotografía editorial del spa, clínica y 4 productos
```

---

## 5. Instalación, Desarrollo y Despliegue

### Requisitos previos
- **Node.js** 18+ y **npm**

### Comandos principales

```bash
# 1. Instalar dependencias
npm install

# 2. Iniciar servidor de desarrollo en el puerto 3000
npm run dev

# 3. Verificar tipos TypeScript
npm run lint

# 4. Compilar para producción (genera la carpeta /dist)
npm run build
```

### Despliegue en Vercel / Hosting Estático
El proyecto compila directamente con `npm run build` hacia la carpeta `dist/`, copiando automáticamente las imágenes de `src/assets/` y el favicon de `public/` para funcionar en Vercel, Netlify o cualquier servidor de archivos estáticos sin backend requerido.
