# 🏛️ NORMATIVA Y GUÍA PARA AGENTES DE IA (AGENTS.md)
## FlowRubrics — Sistema Institucional de Rúbricas de Práctica
### Universidad Católica Luis Amigó (Medellín, Colombia)

> **AVISO CRÍTICO PARA EL AGENTE:**  
> Este archivo contiene la normativa técnica, de negocio y de seguridad que rige este repositorio. Todo agente que opere en este proyecto **DEBE** leer, respetar y cumplir estrictamente estas reglas.

---

## 📋 1. Mantenimiento Obligatorio del Roadmap
1. **Actualización Obligatoria:** En cada turno donde se cree, modifique o complete una funcionalidad, el agente **DEBE actualizar el archivo `/ROADMAP_TAREAS.md`** cambiando el estado del ítem a `[x] ✅ Completado` o agregando el nuevo hito en la bitácora.
2. **Chequeo de Contexto Previo:** Antes de empezar una nueva tarea, consulta `/ROADMAP_TAREAS.md` para verificar qué está completado y qué está pendiente según las solicitudes del usuario.

---

## 👥 2. Modelo de Roles y Control de Acceso Estricto (RBAC)
La aplicación cuenta con una estricta jerarquía de tres perfiles de usuario:

### 2.1 Coordinación de Prácticas (`COORDINADOR`)
- **Nivel de Acceso:** **Acceso Total y Maestro**.
- **Privilegios:**
  - Puede acceder a todos los perfiles de la aplicación: perfil docente, perfil estudiante, editor de rúbricas, administración de docentes, agencias, semestres, métricas y seguridad SOC2.
  - Puede cambiar de vista para supervisar qué ve cualquier docente o estudiante mediante el componente `CoordinatorAccessBanner`.
  - Puede crear, activar, clonar y cerrar semestres académicos.
  - Puede importar masivamente rúbricas, docentes, practicantes y agencias por archivo.

### 2.2 Docente Evaluador (`DOCENTE_EVALUADOR`)
- **Nivel de Acceso:** **Restringido a sus grupos y asignaciones**.
- **Privilegios:**
  - Calificar estudiantes asignados con base en las rúbricas institucionales vigentes.
  - Descargar informe individual en PDF y matriz consolidada.
  - Exportar datos a Excel `.xlsx` estructurado por columnas.
  - Enviar rúbricas por correo electrónico institucional.
- **Restricciones Absolutas:**
  - **NO PUEDE** acceder al panel de Coordinación de Prácticas, ni a configuración global de seguridad o administración de otros docentes.

### 2.3 Estudiante / Practicante (`ESTUDIANTE`)
- **Nivel de Acceso:** **Solo Lectura Individual (Portal Estudiantil)**.
- **Privilegios:**
  - Consultar su propia calificación, retroalimentación formativa y desglose por criterios.
  - Descargar su reporte oficial en PDF.
- **Restricciones Absolutas:**
  - **NO PUEDE** acceder al panel de calificación de docentes ni a la coordinación.
  - **NO PUEDE** ver notas ni información de otros estudiantes.

---

## 📜 3. Normativa de Negocio y Reglas Institucionales

### 3.1 Reportes en PDF (`src/utils/pdfGenerator.ts`)
- **Prohibición de firmas:** **NO DEBEN** aparecer líneas ni espacios para firmas manuales del estudiante ni del docente.
- **Certificación Institucional:** El pie de página de cada PDF debe contener la leyenda oficial de certificación amigoniana con código de verificación alfanumérico único, fecha/hora y hash criptográfico simulado de integridad.

### 3.2 Envío de Correos Electrónicos Institucionales
- **Remitente:** El remitente debe ser siempre la cuenta institucional del docente (`@amigo.edu.co`).
- **Destinatario:** El sistema debe permitir ingresar o corregir el correo institucional del estudiante antes de enviar (`SendRubricEmailModal.tsx`).
- **Persistencia:** Cualquier modificación al correo del estudiante debe guardarse en el estado de la aplicación (`onUpdateStudentEmail`).

### 3.3 Exportaciones a Excel (`src/utils/excelExport.ts`)
- **Formato:** Exclusivamente formato nativo `.xlsx` (mediante la librería `xlsx`), no archivos CSV planos con comas mal alineadas.
- **Estructura:** La información debe estar distribuida en columnas bien delimitadas:
  1. *Código Estudiantil*
  2. *Tipo Documento*
  3. *Número de Documento*
  4. *Nombre Completo del Practicante*
  5. *Correo Institucional*
  6. *Agencia de Práctica*
  7. *Asesor Organizacional*
  8. *Estado de Evaluación*
  9. *Columnas de Criterios (Puntaje y Nivel de cada criterio)*
  10. *Nota Final Ponderada (0.0 a 5.0)*
  11. *Resultado (Aprobado / Reprobado)*

### 3.4 Gestión de Semestres Académicos (`SemesterManagerModal.tsx`)
- Los semestres se identifican por código (ej. `2026-2`, `2027-1`).
- Al crear un semestre nuevo, debe existir la opción de **replicar y vincular las mismas rúbricas** del semestre actual o anterior para facilitar la continuidad curricular.

### 3.5 Carga Masiva de Archivos (Excel / Word / PDF)
- **Rúbricas:** Debe admitir la ingesta de archivos Excel, Word o PDF para extraer dimensiones, criterios, porcentajes y niveles de desempeño sin tener que escribirlos manualmente.
- **Entidades:** Debe admitir archivos de Excel/Word/PDF para cargar de una sola vez listas de docentes, practicantes y agencias de práctica.

---

## 🛠️ 4. Estándares Técnicos y Arquitectura de Código

### 4.1 Tecnologías del Stack
- **Framework:** React 18+ con Vite y TypeScript en modo estricto.
- **Estilos:** Tailwind CSS con variables institucionales amigonianas (ver `DESIGN.md`).
- **Iconografía:** Exclusivamente `lucide-react`. Prohibido crear iconos SVG manuales arbitrarios salvo el escudo isotipo oficial en `AmigoBrand.tsx`.
- **Manejo de Errores:** Todos los componentes clave deben estar protegidos por `ErrorBoundary` para impedir pantallas en blanco.

### 4.2 Reglas para Edición de Código
1. **Lectura Previa Obligatoria:** Siempre ejecuta `view_file` antes de editar un archivo. Nunca asumas su contenido.
2. **Defensividad Extrema:** Usa encadenamiento opcional (`obj?.prop`) y valores por defecto al acceder a propiedades de usuarios, roles o semestres para evitar caídas de renderizado (`Cannot read properties of undefined`).
3. **Verificación de Compilación:** Antes de concluir cada turno, ejecuta `lint_applet` y `compile_applet`. Todo cambio debe compilar limpiamente sin advertencias críticas ni errores de TypeScript.
4. **Respeto a la Identidad:** La aplicación representa a la **Universidad Católica Luis Amigó**. Todo texto, encabezado y mensaje debe mantener tono académico, formal y con la ortografía correcta en español.
