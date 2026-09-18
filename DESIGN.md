# 🎨 SISTEMA DE DISEÑO Y NORMAS VISUALES (DESIGN.md)
## Identidad Institucional — Universidad Católica Luis Amigó
### FlowRubrics

> **Propósito:**  
> Este documento define la paleta cromática oficial, la jerarquía tipográfica, las reglas de espaciado, los componentes de interfaz y las pautas de accesibilidad para todas las pantallas del sistema de evaluación.

---

## 🏛️ 1. Paleta de Colores Institucionales

La interfaz adopta estrictamente los colores oficiales del **Manual de Identidad Visual de la Universidad Católica Luis Amigó**:

### 1.1 Colores Principales de Marca

| Nombre | Código Hex | Pantone / Muestra | Uso Principal |
| :--- | :--- | :--- | :--- |
| **Azul Institucional** | `#007b99` | Pantone 3145 C (R:0, G:123, B:153) | Botones primarios, Navbar institucional, encabezados de tablas, estados activos. |
| **Azul Oscuro (Hover)** | `#006077` | Tono profundo | Estados hover de botones primarios y bordes activos. |
| **Azul Claro (Fondo)** | `#e6f4f7` | Tinte 10% | Fondos de tarjetas seleccionadas, badges de rol docente y áreas activas. |
| **Naranja Dinámico** | `#f39200` | Pantone 144 C (R:243, G:146, B:0) | Botones de acento, botón de envío de correo pendiente, llamados a la acción, insignias. |
| **Naranja Oscuro (Hover)** | `#d98200` | Tono profundo | Estados hover de botones naranjas. |
| **Naranja Claro (Alerta)** | `#fef5e6` | Tinte 10% | Fondos de badges de atención o advertencia, botones secundarios pendientes. |
| **Gris Institucional** | `#848585` | Pantone 423 C (R:132, G:133, B:133) | Textos complementarios, subtítulos, divisores y bordes sutiles. |
| **Gris Fondo / Canvas** | `#f8fafc` / `#f1f5f9` | Slate 50/100 | Fondo general de la aplicación y paneles de lectura. |
| **Gris Texto Primario** | `#0f172a` / `#1e293b` | Slate 900/800 | Texto principal de lectura con alto contraste para accesibilidad (WCAG AA). |
| **Blanco Puro** | `#ffffff` | Pure White | Fondo de tarjetas, tablas, modales y formularios. |

### 1.2 Colores Semánticos y Académicos

| Estado | Color Hex | Fondo Tinte | Uso |
| :--- | :--- | :--- | :--- |
| **Aprobado / Desempeño Superior/Alto** | `#059669` (Emerald 600) | `#ecfdf5` (Emerald 50) | Notas $\ge 3.0$, estudiantes aprobados, calificaciones completas. |
| **Reprobado / Desempeño Bajo** | `#dc2626` (Red 600) | `#fef2f2` (Red 50) | Notas $< 3.0$, alertas críticas o indicadores deficientes. |
| **En Progreso / Pendiente** | `#d97706` (Amber 600) | `#fffbeb` (Amber 50) | Evaluaciones parciales sin completar o calificaciones pendientes. |
| **Supervisión Coordinador** | `#6366f1` / `#4f46e5` (Indigo) | `#eef2ff` | Modo auditoría y visualización de perfiles supervisados. |

---

## 🔤 2. Tipografía y Jerarquía

### 2.1 Fuentes del Sistema
- **Tipografía de Interfaz y Cuerpo:** `Plus Jakarta Sans`, sans-serif (pesos 400, 500, 600, 700, 800).
- **Tipografía de Títulos y Cifras Destacadas:** `Space Grotesk` o `Plus Jakarta Sans` con peso negrita / seminegrita.
- **Tipografía Numérica y Códigos:** `ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace`. Se usa obligatoriamente para:
  - Notas numéricas (ej. `4.5 / 5.0`).
  - Códigos de estudiantes (ej. `EST-2026-001`).
  - Códigos de rúbricas y semestres (ej. `RUB-PROY-01`, `2026-2`).
  - Hashes y códigos de verificación en certificados PDF.

### 2.2 Escala Tipográfica
- **Display / H1 (Encabezados Principales):** `text-xl` a `text-2xl` (`font-bold text-slate-900 tracking-tight`).
- **H2 (Subtítulos de Sección):** `text-lg` (`font-bold text-slate-800`).
- **H3 (Títulos de Tarjetas / Modales):** `text-base` (`font-semibold text-slate-800`).
- **Cuerpo de Texto Estándar:** `text-sm` (`text-slate-600 leading-relaxed`).
- **Etiquetas y Metadatos:** `text-xs` (`font-medium text-slate-500`).
- **Micro-etiquetas y Badges:** `text-[10px]` o `text-[11px]` (`font-bold uppercase tracking-wider`).

---

## 📐 3. Espaciado, Proporciones y Bordes

1. **Regla de Proporción en Botones:**  
   El padding horizontal (`px`) debe ser el doble del padding vertical (`py`):
   - Botón estándar: `px-4 py-2 text-xs font-semibold rounded-xl`
   - Botón compacto: `px-3 py-1.5 text-xs font-semibold rounded-lg`
   - Botón icono: `p-2 rounded-lg`
2. **Radio de Bordes (Border-Radius):**
   - Tarjetas y paneles principales: `rounded-xl` (12px) o `rounded-2xl` (16px).
   - Botones y campos de formulario: `rounded-lg` (8px) o `rounded-xl` (12px).
   - Badges y chips de estado: `rounded-full` (pills).
   - **Regla Matemática de Contenedores Anidados:**  
     $$\text{Radio Interior} = \text{Radio Exterior} - \text{Padding}$$
3. **No Slop:**
   - Prohibidos los degradados aleatorios morado-azul o texto cian chillón.
   - Prohibidas sombras difusas exageradas en modo oscuro.
   - Los textos en badges o botones deben permanecer en una sola línea (`whitespace-nowrap`).

---

## 🧩 4. Componentes UI Estandarizados

### 4.1 Botones
- **Primario Amigoniano:** `bg-[#007b99] hover:bg-[#006077] text-white shadow-xs transition-colors cursor-pointer`
- **Acento Dinámico (Naranja):** `bg-[#f39200] hover:bg-[#d98200] text-white shadow-xs transition-colors cursor-pointer`
- **Secundario / Contorno:** `border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 transition-colors cursor-pointer`
- **Peligro / Destructivo:** `bg-rose-600 hover:bg-rose-700 text-white shadow-xs transition-colors cursor-pointer`

### 4.2 Tablas de Calificación y Reportes
- **Cabecera:** `bg-slate-50/90 border-b border-slate-200 text-slate-600 text-xs font-semibold`
- **Filas:** Alternancia sutil con `hover:bg-slate-50/80 transition-colors`
- **Celdas Numéricas:** Alineadas a la derecha con `font-mono font-bold`

### 4.3 Modales
- **Overlay:** `fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50`
- **Contenedor:** `bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-2xl w-full overflow-hidden`
- **Cabecera:** Con icono institucional (`AmigoShieldIcon`), título claro y botón de cierre (`X`)
- **Pie:** Alineado a la derecha con botón de cancelación y botón de confirmación destacado

---

## 🛡️ 5. Accesibilidad y Contraste (WCAG AA)
- Todos los textos interactivos deben superar el ratio de contraste 4.5:1 contra su fondo.
- No utilizar texto gris claro sobre fondos de color.
- Los botones deshabilitados deben indicar claramente su estado (`disabled:opacity-50 disabled:cursor-not-allowed`).
