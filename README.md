# 🎓 FlowRubrics

<div align="center">

![FlowRubrics Banner](https://img.shields.io/badge/FlowRubrics-Sistema%20Institucional%20de%20R%C3%BAbricas-007b99?style=for-the-badge&logo=google-classroom&logoColor=white)

[![React](https://img.shields.io/badge/React-19.0-61DAFB?style=flat-square&logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-6.2-646CFF?style=flat-square&logo=vite&logoColor=white)](https://vitejs.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4.1-38B2AC?style=flat-square&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![Google Workspace](https://img.shields.io/badge/Google%20Workspace-Drive%20%7C%20Gmail%20%7C%20GIS-4285F4?style=flat-square&logo=google&logoColor=white)](https://developers.google.com/workspace)
[![Status](https://img.shields.io/badge/Estado-Producci%C3%B3n-success?style=flat-square)](#)

**Plataforma Integral de Evaluación por Rúbricas por Competencias, Trazabilidad 360° y Gestión de Prácticas Profesionales.**

[Características](#-características-principales) • [Roles y Permisos](#-roles-y-control-de-acceso-rbac) • [Instalación](#-instalación-y-puesta-en-marcha) • [Estructura](#-arquitectura-del-proyecto) • [Integraciones](#-integración-con-google-workspace)

</div>

---

## 📌 Visión General

**FlowRubrics** es una solución web de alto rendimiento diseñada para estandarizar, agilizar y auditar el proceso de evaluación de estudiantes y practicantes universitarios mediante rúbricas formativas y sumativas.

Permite a coordinadores, docentes evaluadores y estudiantes interactuar en un entorno seguro, eliminando la dispersión de información y automatizando la generación de actas oficiales certificadas, sábanas de notas, consolidación de entregables y despacho institucional.

---

## ✨ Características Principales

### 📊 1. Evaluación por Rúbricas Multinivel y Criterios Ponderados
- Calificación interactiva en tiempo real sobre escalas cuantitativas (0.0 a 5.0) y cualitativas por niveles de desempeño.
- Ponderación porcentual configurable por dimensión y criterio con validación automática del 100%.
- Vista dual para dispositivos: **Sábana de notas tabular con columnas fijas (`sticky`)** para escritorio y **Tarjetas táctiles interactivas (`Mobile Cards`)** para teléfonos móviles.

### 🎯 2. Rúbrica Final del Semestre y Competencias Transversales
- Consolidación automática de entregables de cohorte (proyectos, planes de trabajo, informes de gestión).
- Matriz de valoración directa de competencias transversales institucionales (Ética y Deontología, Comunicación y Rigor, Relaciones Interpersonales, Autonomía y Cumplimiento Normativo).
- Algoritmo de nota final ponderada con determinación inmediata de aprobación o reprobación.

### 📜 3. Emisión de Documentos Oficiales Certificados
- **Boletines y Actas en PDF:** Generación al vuelo de reportes individuales y consolidados con sello digital amigoniano, código de verificación alfanumérico único, fecha/hora y hash criptográfico de integridad (sin firmas manuales requeridas).
- **Exportación a Excel (`.xlsx`):** Descarga estructurada de matrices completas por estudiante, docente, agencia, puntaje discriminado por criterio y promedios.

### 🔍 4. Trazabilidad 360° y Ámbitos de Práctica
- Auditoría integral de la tríada **Practicante – Agencia de Práctica – Docente Supervisor**.
- Clasificación por **7 Ámbitos Profesionales de la Psicología** (*Organizacional, Jurídica, Deportiva, Social-Comunitaria, Clínica, Educativa y de la Salud*) con identidad visual de alto contraste y analítica de distribución.

### 📂 5. Ingesta Masiva Asistida por Archivos
- Parser inteligente capaz de extraer directamente rúbricas, escalas, descriptores y listados de entidades (docentes, estudiantes, agencias) desde archivos **Excel (`.xlsx`)**, **Word (`.docx`)** y **PDF (`.pdf`)**.

### ☁️ 6. Persistencia Anti-Pérdida y Google Drive como Nube Serverless
- **Persistencia Local Reactiva (Anti-F5):** Salvaguarda instantánea en `localStorage` de todas las calificaciones, notas y estados.
- **Centro de Respaldo y Restauración:** Exportación e importación de copias completas del sistema en formato `.json`.
- **Google Drive Sync:** Sincronización colaborativa con archivos maestros en Drive (`flowrubrics_database.json`) y respaldo en carpetas en la nube.

---

## 👥 Roles y Control de Acceso (RBAC)

La plataforma cuenta con una jerarquía estricta de perfiles y permisos:

| Rol | Alcance | Capacidades Principales |
| :--- | :--- | :--- |
| **Coordinador General** *(Superadmin)* | Acceso Maestro | Gestión global de semestres, creación y clonación de rúbricas, importación masiva, directorio de agencias y docentes, auditoría SOC 2 y vistas de supervisión sobre cualquier evaluador. |
| **Docente Evaluador** | Asignación Específica | Visualización y calificación exclusiva de sus estudiantes asignados, emisión de boletines PDF, guardado en Drive y envío de actas por correo institucional. |
| **Estudiante / Practicante** | Consulta Individual | Acceso exclusivo a su propio expediente de práctica, desglose detallado de criterios evaluados y descarga de su boletín oficial certificado. |

---

## 🚀 Instalación y Puesta en Marcha

### Prerrequisitos
- [Node.js](https://nodejs.org/) (versión 18.0 o superior recomendada)
- Gestor de paquetes `npm`

### 1. Clonar el Repositorio
```bash
git clone https://github.com/MarkSerna/flowrubrics.git
cd flowrubrics
```

### 2. Instalar Dependencias
```bash
npm install
```

### 3. Configuración de Variables de Entorno (Opcional)
Crea un archivo `.env` en la raíz del proyecto si deseas conectar credenciales de Google Cloud Console:
```env
VITE_GOOGLE_CLIENT_ID=tu_google_client_id.apps.googleusercontent.com
```
> *Nota: Si no se proporciona un Client ID, la plataforma opera automáticamente con perfiles locales simulados y almacenamiento en navegador sin bloquear el flujo de trabajo.*

### 4. Ejecutar el Entorno de Desarrollo
```bash
npm run dev
```
La aplicación iniciará en: **`http://localhost:3000`**

### 5. Compilar para Producción
```bash
npm run build
```

---

## 🌐 Integración con Google Workspace

FlowRubrics está preparado para integrarse nativamente con el ecosistema de Google Workspace:

- **Google Identity Services (GIS / OAuth 2.0):** Inicio de sesión seguro con cuentas institucionales o de Gmail.
- **Google Drive API v3:** Exportación automatizada de sábanas `.xlsx` y lote de actas PDF a la carpeta personal del evaluador (`FlowRubrics - Evaluaciones`).
- **Gmail API v1:** Envío formal de calificaciones con el PDF oficial adjunto en base64url directamente desde la cuenta institucional del docente.

---

## 📁 Arquitectura del Proyecto

```plaintext
flowrubrics/
├── public/                     # Recursos estáticos y manifiesto PWA
├── src/
│   ├── components/             # Componentes modulares y vistas
│   │   ├── CoordinatorDashboardView.tsx  # Panel maestro de coordinación
│   │   ├── GradingSheetView.tsx          # Sábana de notas interactiva
│   │   ├── FinalSemesterRubricView.tsx   # Rúbrica final y competencias transversales
│   │   ├── StudentPortalView.tsx         # Portal individual del practicante
│   │   ├── TeachersAdminView.tsx         # Gestión docente, agencias y trazabilidad 360
│   │   ├── RubricEditorView.tsx          # Diseñador y editor de rúbricas
│   │   ├── LoginView.tsx                 # Portal de acceso seguro
│   │   ├── Sidebar.tsx                   # Menú lateral colapsable con Motion
│   │   └── Navbar.tsx                    # Barra de navegación institucional
│   ├── data/                   # Datos semilla institucionales y rúbricas
│   ├── services/               # Clientes API (Google Workspace, Auth, etc.)
│   ├── utils/                  # Generadores PDF, exportador Excel, parsers y storage
│   │   ├── pdfGenerator.ts     # Generador de actas y boletines certificados
│   │   ├── excelExport.ts      # Motor de exportación nativa .xlsx
│   │   ├── fileImportParsers.ts# Ingesta de archivos Excel/Word/PDF
│   │   └── storage.ts          # Subsistema de persistencia local y respaldos
│   ├── types.ts                # Definiciones y contratos de TypeScript
│   ├── App.tsx                 # Enrutador principal y control de sesión
│   └── main.tsx                # Punto de entrada de la aplicación
├── AGENTS.md                   # Normativa técnica y reglas del sistema
├── ROADMAP_TAREAS.md           # Bitácora histórica y seguimiento de hitos
├── package.json                # Dependencias y scripts del proyecto
└── vite.config.ts              # Configuración de Vite y Tailwind CSS
```

---

## 🛡️ Seguridad y Buenas Prácticas

- **RBAC Defensivo:** Filtrado estricto de estudiantes en memoria y en componentes según el docente autenticado, impidiendo fugas de notas entre grupos.
- **Protección de Renderizado:** Integración de `ErrorBoundary` para prevenir pantallas en blanco y garantizar alta disponibilidad.
- **Auditoría:** Registro de eventos del sistema para trazabilidad de exportaciones, modificaciones de rúbricas y envíos de notificaciones.

---

<div align="center">

Desarrollado con ❤️ para la excelencia académica y formativa.

</div>
