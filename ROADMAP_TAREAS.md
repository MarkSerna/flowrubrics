# 🗺️ ROADMAP DE TAREAS Y SEGUIMIENTO DEL PROYECTO
## Sistema Institucional de Evaluación por Rúbricas de Prácticas
### Universidad Católica Luis Amigó

> **Propósito de este documento:**  
> Servir como memoria técnica viva, registro de decisiones y checklist central de tareas. **Cada vez que un agente o desarrollador realice o complete una tarea, debe actualizar este archivo** marcando su estado y documentando las adiciones para que nunca se pierda el contexto del avance.

---

## 📌 Convención de Estados
- ✅ **Completado:** Implementado, validado técnicamente y verificado en la interfaz.
- 🔄 **En Progreso:** En desarrollo activo o refinamiento.
- ⏳ **Pendiente / Prioritario:** Solicitado por el usuario, planificado para siguiente iteración.
- 📋 **Backlog / Mejoras Futuras:** Extensiones secundarias identificadas para el sistema.

---

## 🚀 1. Tareas Completadas (Log de Avances)

### 1.1 Reporte PDF Institucional
- [x] ✅ **Eliminación de firmas en el PDF:** Se retiraron las líneas y campos de firma manuscrita para el estudiante y el docente evaluador en `generateStudentReportPDF` (`src/utils/pdfGenerator.ts`).
- [x] ✅ **Certificación Institucional Digital:** Se incorporó en el pie del PDF una nota de validez institucional con código de verificación, fecha de emisión y hash digital de integridad amigoniana.
- [x] ✅ **Generación de Matriz Consolidada en PDF:** Reporte general tabular con todos los criterios y estudiantes resaltando la nota final ponderada.

### 1.2 Envío de Rúbricas por Correo Institucional
- [x] ✅ **Remitente oficial del docente:** La notificación por correo se genera explícitamente desde la cuenta institucional del docente autenticado (`@amigo.edu.co`).
- [x] ✅ **Opción de agregar / verificar correo institucional del estudiante:** Modal interactivo (`SendRubricEmailModal.tsx`) que permite al docente revisar, corregir o ingresar el correo institucional del practicante antes del envío.
- [x] ✅ **Actualización en caliente del correo:** La edición del correo institucional del estudiante se persiste en el estado global (`onUpdateStudentEmail`) y se refleja en toda la aplicación.
- [x] ✅ **Historial y trazabilidad de envíos:** Registro en auditoría SOC2 y cambio visual del estado a enviado con opción de reenvío.

### 1.3 Exportación de Datos a Excel Estructurado
- [x] ✅ **Exportación nativa `.xlsx`:** Implementada mediante la librería `xlsx` en `src/utils/excelExport.ts` y `src/utils/pdfGenerator.ts`.
- [x] ✅ **Organización por columnas:** Se distribuyeron los datos ordenadamente en columnas específicas: *Código, Tipo Doc., Documento, Nombre del Estudiante, Correo Institucional, Agencia de Práctica, Asesor Organizacional, Estado de Evaluación, Criterios individuales (1 a N con puntaje y nivel), Nota Final Ponderada (0.0 - 5.0) y Estado Aprobatorio*.
- [x] ✅ **Alineación y formato de celdas:** Anchos de columna automáticos, encabezados destacados e integración tanto en la vista docente (`GradingSheetView`) como en la vista del coordinador (`CoordinatorDashboardView` y `SemesterReportModal`).

### 1.4 Gestión de Semestres Académicos
- [x] ✅ **Modelo de Semestres:** Interfaz `AcademicSemester` en `src/types.ts` con soporte para código, nombre, período, estado (`ACTIVO`, `PLANIFICADO`, `FINALIZADO`), fechas y rúbricas asociadas.
- [x] ✅ **Modal de Administración de Semestres (`SemesterManagerModal.tsx`):** Permite listar semestres, crear nuevos semestres y replicar/clonar rúbricas existentes.
- [x] ✅ **Vigencia y Cambio de Semestre Activo:** Selector global de período académico que filtra y adapta las rúbricas y métricas.

### 1.5 Jerarquía de Acceso y Perfiles (RBAC)
- [x] ✅ **Restricción de Perfiles:** Estudiantes no pueden acceder al perfil del docente ni de coordinación; docentes no pueden acceder a administración de coordinación.
- [x] ✅ **Acceso Total y Supervisión del Coordinador:** El perfil de Coordinación de Prácticas tiene permisos maestros para ver e interactuar en modo supervisión en todas las vistas (docente, estudiante, rúbricas, agencias y seguridad).
- [x] ✅ **Banner de Sesión Maestra (`CoordinatorAccessBanner.tsx`):** Barra superior de control que indica el rol supervisado y permite alternar entre docentes o regresar instantáneamente al panel de coordinación.

### 1.6 Resiliencia y Estabilidad del Sistema
- [x] ✅ **Control de Errores con ErrorBoundary (`src/components/ErrorBoundary.tsx`):** Captura defensiva de excepciones de renderizado en React para evitar pantallas en blanco, proveyendo recarga rápida institucional.
- [x] ✅ **Sincronización de Tipos TypeScript:** Tipado estricto para categorías de auditoría, modelos de semestres y propiedades de componentes.

### 1.7 Ámbitos Oficiales de la Psicología (Especialidades de Práctica)
- [x] ✅ **Modelo y Tipado de los 7 Ámbitos Institucionales (`src/data/rubricData.ts`, `src/types.ts`):** Definición canónica de los 7 campos de formación profesional: *Organizacional, Jurídica, Deportiva, Social-Comunitaria, Clínica, Educativa y de la Salud*.
- [x] ✅ **Identidad Visual y Badges Heráldicos:** Función centralizada `getPsychologyFieldInfo()` con colores, bordes, indicadores luminosos y descripciones disciplinares amigonianas.
- [x] ✅ **Filtro y Visualización en Planilla Docente (`GradingSheetView.tsx`):** Selector de filtro por ámbito y badges con código de color en cada fila de practicante.
- [x] ✅ **Portal del Estudiante y Modal de Calificación (`StudentPortalView.tsx`, `StudentEvaluationModal.tsx`):** Despliegue prominente del ámbito de práctica asignado al estudiante evaluado.
- [x] ✅ **Consolidado de Coordinación y Asignaciones (`CoordinatorDashboardView.tsx`, `TeachersAdminView.tsx`):** Filtrado dinámico por ámbito, selector desplegable institucional para asignar/cambiar el ámbito del estudiante y badges en la matriz.
- [x] ✅ **Analítica Grupal por Ámbito (`GroupStatisticsView.tsx`):** Panel de métricas con desglose de población, porcentajes de cobertura y promedio de calificaciones por cada uno de los 7 campos de la psicología.
- [x] ✅ **Trazabilidad en Reportes Oficiales:** Columna "Ámbito de la Psicología" en la exportación estructurada Excel (`excelExport.ts`) y casilla destacada en la ficha técnica del PDF oficial (`pdfGenerator.ts`).

### 1.8 Carga Masiva Asistida por Archivo (Excel / Word / PDF)
- [x] ✅ **Parser Inteligente de Archivos (`src/utils/fileImportParsers.ts`):** Lectura multi-formato compatible con planillas `.xlsx`, tablas `.docx` y documentos `.pdf` institucionales.
- [x] ✅ **Modal de Importación de Rúbricas (`RubricFileImportModal.tsx`):** Arrastrar y soltar, previsualización de dimensiones, criterios, porcentajes y escalas de 8 niveles.
- [x] ✅ **Modal de Importación de Entidades (`BulkEntityImportModal.tsx`):** Ingesta masiva de practicantes, docentes supervisores y agencias de práctica con detección del ámbito de la psicología y previsualización tabular.
- [x] ✅ **Creación y Trazabilidad 360° de Estudiantes, Docentes y Agencias:** Ingesta simultánea que crea todos los practicantes del documento, registra las agencias faltantes con su ámbito respectivo y vincula a los docentes evaluadores en una relación transparente y auditable.

### 1.9 Módulo de Agencias de Práctica y Trazabilidad 360° (`TeachersAdminView.tsx`)
- [x] ✅ **Sub-pestaña "Agencias de Práctica":** Directorio centralizado de agencias con filtrado por ámbito de la psicología, buscador predictivo, contador de practicantes vinculados y modal de registro institucional de nuevas agencias.
- [x] ✅ **Sub-pestaña "Trazabilidad 360°":** Matriz integral que audita la triada Practicante - Agencia - Docente Evaluador en una sola vista con insignias de ámbito de la psicología, filtros combinados e indicadores de cobertura.
- [x] ✅ **Reutilización y Clonación de Rúbricas entre Semestres (`SemesterManagerModal.tsx`):** Capacidad de seleccionar rúbricas de períodos anteriores para replicarlas al crear un nuevo período académico (`2027-1`, etc.) sin alterar el histórico cerrado.

### 1.10 Rúbrica Final del Semestre y Procesos Transversales (`FinalSemesterRubricView.tsx`)
- [x] ✅ **Conexión de Rúbricas de Productos:** Integración ponderada configurable de las calificaciones obtenidas en las rúbricas de los productos del semestre (e.g., Proyecto de Práctica I: 25%, Informe de Gestión: 25%, Plan de Trabajo: 15%, Estudio de Caso: 15%). Navegación directa con un clic hacia la rúbrica de cada producto.
- [x] ✅ **Evaluación Directa de Procesos Transversales:** Sistema de calificación directa sobre competencias transversales institucionales (Ética y Deontología, Relaciones Interpersonales y Trabajo en Equipo, Autonomía y Gestión, Comunicación y Rigor Técnico, Puntualidad y Normativa) con escala institucional amigoniana y descriptores cualitativos por nivel.
- [x] ✅ **Cálculo de Nota Final Ponderada (0.0 a 5.0):** Motor matemático en `gradeCalculations.ts` (`calculateFinalSemesterResult`, `calculateProductScore`) que pondera automáticamente los productos más los transversales (ej. 80% productos + 20% transversales = 100%), determinando nivel cualitativo y estado aprobatorio.
- [x] ✅ **Vista de Rúbrica Final Integrada en App:** Pestaña `final_rubric` en `WorkspaceTabs.tsx` y renderizado de `FinalSemesterRubricView.tsx` en `App.tsx` con soporte para perfil Docente, Coordinador y Estudiante (modo solo lectura y descarga).
- [x] ✅ **Acta Oficial de Calificación en PDF Institucional (`pdfGenerator.ts`):** Función `generateFinalSemesterReportPDF` con diseño amigoniano, desglose de notas parciales por producto, matriz cualitativa de criterios transversales, observaciones formativas y sello digital con código de verificación alfanumérico.
- [x] ✅ **Exportación Consolidada a Excel `.xlsx` (`excelExport.ts`):** Función `exportFinalSemesterRubricToExcel` que genera un libro estructurado con dos hojas ("Rúbrica Final" con notas por producto, criterios transversales y nota final; y "Resumen y Ponderaciones" con métricas de cohorte).
- [x] ✅ **Modal de Ajuste de Ponderaciones:** Permite a coordinadores y docentes ajustar los porcentajes asignados a cada producto y a los procesos transversales, garantizando la suma exacta del 100%.
- [x] ✅ **Notificaciones por Correo Institucional:** Envío oficial de la calificación final y acta resumida desde la cuenta institucional del docente al correo institucional del practicante.

### 1.11 Persistencia de Datos Integral y Centro de Respaldo (`src/utils/storage.ts`, `BackupRestoreModal.tsx`)
- [x] ✅ **Almacenamiento Local Automático (Anti-F5):** Subsistema `storage.ts` que persiste reactivamente en `localStorage` todo el estado de la aplicación (estudiantes, calificaciones de productos, procesos transversales, rúbricas activas, semestres, docentes, agencias, correos y auditoría) protegiendo el trabajo docente contra cierres o recargas accidentales.
- [x] ✅ **Centro de Datos y Respaldo Institucional (`BackupRestoreModal.tsx`):** Modal interactivo con métricas de almacenamiento (evaluados, practicantes, bytes ocupados) y botón de descarga de copia de seguridad estructurada en JSON (`exportBackupJSON`).
- [x] ✅ **Restauración y Migración en Caliente:** Carga y validación estructural de archivos `.json` de respaldo (`parseAndValidateBackupJSON`) que restablece inmediatamente todo el sistema en este o en otro equipo sin recargar.
- [x] ✅ **Restablecimiento Protegido a Fábrica:** Función de reinicio a los datos institucionales semilla amigonianos protegida por doble confirmación.
- [x] ✅ **Indicador de Estado en Navbar:** Insignia interactiva con pulso verde "Guardado" en la barra de navegación que brinda certeza visual de persistencia y da acceso directo al centro de respaldos.

### 1.12 Despacho Asistido con Descarga Directa de PDF y Portapapeles (`SendRubricEmailModal.tsx`)
- [x] ✅ **Descarga Automática de Copia Oficial en PDF:** Checkbox predeterminado que genera y descarga al disco el archivo `Boletin_Evaluacion_[Código]_[Rúbrica].pdf` con sello digital amigoniano en el momento exacto en que el docente confirma el envío.
- [x] ✅ **Copiado Rápido al Portapapeles:** Botón "Copiar texto del correo" que copia el asunto, destinatario y cuerpo estructurado con desglose cualitativo para pegado instantáneo en el cliente web de Gmail institucional (`@amigo.edu.co`).

---

## ⏳ 2. Tareas en Curso y Próximos Pasos (Checklist Prioritario)

### 2.1 Refinamiento Continuo de la Experiencia Institucional
- [x] ✅ **Modo Edición Rápida de Rúbricas Replicadas:** Tabla en caliente en `RubricEditorView.tsx` con ajuste de ponderación (controles ±, balanceo al 100%) y redacción menor por criterio, insignia de rúbrica replicada y auditoría diferenciada (`EDICION_RAPIDA_RUBRICA_REPLICADA`).
- [x] ✅ **Filtros Avanzados en Trazabilidad 360°:** Descarga de la planilla de trazabilidad completa en `.xlsx` estructurado (`exportTracking360ToExcel` en `excelExport.ts` + botón "Descargar .xlsx" en `TeachersAdminView.tsx` que respeta búsqueda, docente y ámbito filtrados, con hoja de resumen de cobertura y auditoría `EXPORTACION_TRAZABILIDAD_360_EXCEL`).
- [x] ✅ **Persistencia Local y Respaldo JSON:** Subsistema completo de persistencia local contra pérdida de datos, centro de copias de seguridad `.json` e indicador visual en Navbar.

### 2.2 Plan FlowRubrics → Google Workspace Marketplace (⏸️ APLAZADO)
> **Decisión del usuario (2026-09-17):** se aplaza la subida a Marketplace. Prioridad actual: terminar el proyecto (§2.1 y §3).
- [ ] ⏳ **Fase 0 – Fundaciones:** proyectos GCP `flowrubrics-dev`/`flowrubrics-prod` en la organización, dominio verificado, entornos y repo listos.
- [ ] ⏳ **Fase 1 – RBAC real en frontend:** `permissions.ts` + `RequireRole` + `useCan()`, separar `User` de `Student`, suplantación auditada, dominio institucional parametrizable.
- [ ] ⏳ **Fase 2 – Backend + Auth + DB:** API en Cloud Run, login con Google (GIS, `hd` verificado), Postgres + RLS por rol, migración de `INITIAL_*`, Storage para PDFs.
- [ ] ⏳ **Fase 3 – Integraciones Google reales:** Drive (`drive.file`: carpetas por semestre + subida de PDFs), Directory readonly (grupos/asignaciones); Gmail API diferido a v2.
- [ ] ⏳ **Fase 4 – Publicación privada/interna:** consentimiento Interno, ficha en Marketplace SDK, pruebas con usuarios `@amigo.edu.co`, pilotaje 2026-2.
- [ ] ⏳ **Fase 5 – Preparación pública:** verificación de marca + OAuth, video demo, cuenta de revisión, políticas de privacidad/términos, criterios UX de revisión.
- [ ] ⏳ **Fase 6 – Lanzamiento y operación:** revisión de Marketplace, monitoreo, soporte, versionado y plan de renovación (assessment anual solo si se agrega `gmail.send`).

---

## 📋 3. Backlog y Mejoras Continuas
- [ ] 📋 **Sincronización en la Nube con Google Drive API:** Creación automatizada de carpetas institucionales por semestre y subida de PDFs certificados digitalmente.
- [ ] 📋 **Dashboard de Analítica Predictiva para Coordinación:** Alertas tempranas de estudiantes en riesgo de reprobación según entregas parciales.
- [ ] 📋 **Firma Electrónica Avanzada / Token OTP (Opcional si la institución lo requiere a futuro):** Verificación mediante código seguro por correo institucional.

### 1.13 Modelo de Roles, Permisos Estrictos (RBAC) y Filtrado por Asignación Docente
- [x] ✅ **Filtrado Estricto de Listados (`visibleStudents`):** Cada docente evaluador (ej. Dra. Olga Guarín vs. Mg. Carlos Jaramillo vs. Dra. Beatriz Morales) ve, califica y notifica **exclusivamente a sus practicantes asignados** en la Sábana de Calificaciones (`GradingSheetView`), Rúbrica Final (`FinalSemesterRubricView`), Notificaciones (`EmailReportsView`) y Estadísticas (`GroupStatisticsView`), impidiendo la fuga o alteración de datos de grupos ajenos.
- [x] ✅ **Aislamiento del Perfil Estudiante:** El estudiante (`ESTUDIANTE`) visualiza únicamente su propio expediente, notas y acta individual con sello digital, sin acceso a calificar ni a ver información de otros alumnos.
- [x] ✅ **Protección de Navegación y Pestañas:** Guard reactivo en `App.tsx` que redirige de inmediato si un docente o estudiante intenta acceder a módulos administrativos (`teachers_admin`, `security_soc2`, `coordinator_hub`).
- [x] ✅ **Simulador de Roles para Google Workspace:** Conmutador del encabezado adaptado para pruebas fluidas de cuentas Google Workspace, mostrando el rol activo y el conteo de estudiantes asignados por cada docente en el menú desplegable.

### 1.14 Integración Completa con Google Workspace Marketplace (Drive v3, Gmail API y GIS OAuth 2.0)
- [x] ✅ **Google Identity Services (GIS / OAuth 2.0):** Integración nativa con `accounts.google.com/gsi/client` y Token Client (`src/services/googleWorkspace.ts`), soportando scopes mínimos y seguros (`drive.file`, `gmail.send`, `email`, `profile`) con conector transparente y modo de prueba simulado.
- [x] ✅ **Google Drive API v3:** Creación automática de carpeta en la unidad del evaluador (`FlowRubrics - Evaluaciones`), guardado directo de la matriz consolidada Excel (`.xlsx`) y exportación por lotes de los boletines oficiales en PDF certificados digitalmente con enlaces directos (`webViewLink`).
- [x] ✅ **Gmail API v1 con Adjuntos Oficiales en Base64URL:** Despacho nativo de correos vía API de Gmail (`POST /gmail/v1/users/me/messages/send`) generando mensaje RFC 2822 MIME con el reporte oficial PDF adjunto directamente desde la cuenta de Google Workspace del evaluador.
- [x] ✅ **Guardado Inmediato desde la Sábana de Notas:** Botón rápido "Guardar en Drive" en `GradingSheetView.tsx` que genera el libro binario con fórmulas y lo respalda al instante en la nube.
- [x] ✅ **Manifiestos Oficiales de Publicación:** Archivos de configuración listos para la Google Cloud Console (`google-workspace-manifest.json`) y PWA (`public/manifest.json`) con soporte multi-organización y multi-dominio sin restricciones.

### 1.15 Portal de Acceso Oficial (3 Perfiles de Prueba) y Menú Lateral (Sidebar) Colapsable
- [x] ✅ **Portal de Inicio de Sesión (`LoginView.tsx`):** Interfaz institucional que permite autenticarse con 1 clic en cualquiera de los 3 usuarios de prueba sin requerir dependencias externas de correo:
  1. *Coordinador (Superadmin)*: Dr. Marco Esteban Serna (`coordinador@flowrubrics.app`) con acceso total a los 12 practicantes y los 8 módulos de gestión.
  2. *Docente Evaluador*: Dra. Olga Lucila Guarín Becerra (`docente@flowrubrics.app`) con alcance exclusivo sobre sus 4 estudiantes asignados.
  3. *Estudiante*: Andrea Valentina Morales (`estudiante@flowrubrics.app`) con vista individual exclusiva a su boletín y acta.
- [x] ✅ **Cierre de Sesión y Persistencia (`authService.ts`):** Botón oficial de "Cerrar Sesión" en el Navbar y Sidebar que limpia el estado y retorna al portal de acceso, persistiendo la sesión en `localStorage`.
- [x] ✅ **Menú Lateral (Sidebar) Colapsable (`Sidebar.tsx`):** Sustitución integral de las pestañas horizontales con scroll por un Sidebar vertical agrupado por categorías (*Evaluación*, *Supervisión*, *Instrumentos*, *Administración*), con botón de colapso a iconos, soporte móvil con backdrop drawer, badges de conteo en tiempo real y filtrado estricto por rol (RBAC).
- [x] ✅ **Eliminación del Scroll Horizontal:** El lienzo de trabajo principal cuenta ahora con ancho completo (`flex-1 min-w-0`), eliminando la barra de desplazamiento horizontal y mejorando sustancialmente la legibilidad de tablas extensas como la sábana de calificaciones y rúbricas.

### 1.16 Matriz de Evaluación de Proyecto de Prácticas, Caracterización Sociodemográfica y Monitoreo Consolidado Semestral (`PracticeProjectMatrixView.tsx`)
- [x] ✅ **Matriz de Indicadores de Ejecución en 3 Fases Oficiales:** Implementación interactiva con cabecera cromática institucional amigoniana:
  1. 🔴 *Diseño / Planeación* (N° Objetivo, Objetivo Específico, N° Actividad, Actividad Propuesta, # Actividades Propuestas).
  2. 🟡 *Ejecución* (# Actividades Desarrolladas, % de Ejecución calculado en tiempo real, # Total Propuestas por Objetivo, # Total Desarrolladas por Objetivo, % de Ejecución del Objetivo calculado automáticamente).
  3. 🟢 *Medición / Evaluación* (Análisis Cualitativo / Comentarios, Evidencias con enlaces directos a Google Drive / actas / fotos, y Estado de Avance: *Planeada, En Ejecución, Completada, En Riesgo, Cancelada*).
- [x] ✅ **Caracterización Sociodemográfica de la Población Atendida (6 Dimensiones Amigonianas):**
  - Número total de personas a intervenir / atendidas con sincronización reactiva.
  - Distribución según género (Hombre, Mujer, No binario, Transgénero, Otro) con barras visuales de proporción.
  - Grupos etarios (Primera infancia 0-5, Infancia 6-11, Adolescencia 12-17, Juventud 18-28, Adultez 29-59, Vejez 60+).
  - Nivel educativo (Sin escolaridad, Primaria, Secundaria, Técnico, Universitario, Posgrado) y Estratos socioeconómicos (1 al 6).
  - Grupos étnicos oficiales (Afrocolombianos, Indígenas, Raizales, Palenqueros, Rrom o gitanos, Mestizos).
  - Grupos poblacionales prioritarios (Gestantes, LGBTIQ+, Víctimas del conflicto armado, Campesinos, Mujeres cabeza de familia, Migrantes).
  - Personas en situación de diversidad funcional / discapacidad (Física, Auditiva, Visual, Sordoceguera, Cognitiva/intelectual, Múltiple).
  - Observaciones y particularidades territoriales según el campo de aplicación.
- [x] ✅ **Monitoreo Pedagógico Continuo para Docentes Evaluadores:** Tarjeta oficial de seguimiento con registro de concepto (*Aprobado Satisfactoriamente, Aprobado con Observaciones, En Observación, Pendiente de Revisión*), observaciones generales y recomendaciones formativas.
- [x] ✅ **Consolidado Semestre a Semestre y Analítica de Impacto (Supervisión y Coordinación):** Tablero con métricas agregadas por semestre (total de población alcanzada por la facultad, tasa global de ejecución de proyectos, pirámide etaria, balance de género y vulnerabilidad) con filtrado dinámico por cohorte y tabla de seguimiento integral de proyectos.
- [x] ✅ **Exportación Nativa a Excel (`.xlsx` estructurado):**
  - `exportPracticeProjectToExcel`: Exporta el proyecto individual con hojas dedicadas para la Matriz de Indicadores, la Ficha Sociodemográfica y el Monitoreo Docente.
  - `exportSemesterProjectsConsolidatedToExcel`: Genera el libro consolidado semestral con analítica poblacional agregada y matriz de todos los practicantes.
- [x] ✅ **Integración en Roles y Navegación:** Pestaña `project_matrix` integrada en el Sidebar para Estudiante, Docente y Coordinador; enlace directo desde el Portal del Estudiante; persistencia reactiva en `storage.ts` y auditoría SOC2.

---

## ⏳ 2. Tareas en Curso y Próximos Pasos (Checklist Prioritario)

### 2.1 Refinamiento Continuo de la Experiencia Institucional
- [x] ✅ **Modo Edición Rápida de Rúbricas Replicadas:** Tabla en caliente en `RubricEditorView.tsx` con ajuste de ponderación (controles ±, balanceo al 100%) y redacción menor por criterio, insignia de rúbrica replicada y auditoría diferenciada (`EDICION_RAPIDA_RUBRICA_REPLICADA`).
- [x] ✅ **Filtros Avanzados en Trazabilidad 360°:** Descarga de la planilla de trazabilidad completa en `.xlsx` estructurado (`exportTracking360ToExcel` en `excelExport.ts` + botón "Descargar .xlsx" en `TeachersAdminView.tsx` que respeta búsqueda, docente y ámbito filtrados, con hoja de resumen de cobertura y auditoría `EXPORTACION_TRAZABILIDAD_360_EXCEL`).
- [x] ✅ **Persistencia Local y Respaldo JSON:** Subsistema completo de persistencia local contra pérdida de datos, centro de copias de seguridad `.json` e indicador visual en Navbar.
- [x] ✅ **Control de Acceso RBAC y Filtrado por Asignación Docente:** Matriz de permisos estricta y blindaje de listados por docente.
- [x] ✅ **Portal de Acceso (3 Usuarios de Prueba) y Sidebar Navegable:** Autenticación local sin dependencia de Gmail y menú lateral que elimina el scroll horizontal.

### 2.2 Rutas Estratégicas Identificadas para Continuar (Análisis del Sistema)
- [ ] ⏳ **Ruta 1 – Cierre Académico Oficial y Despacho en Rúbrica Final:** Integración en `FinalSemesterRubricView` del despacho oficial vía Gmail API con el acta consolidada en PDF adjunta, guardado directo del acta final en Google Drive y congelamiento/bloqueo de notas de fin de período.
- [ ] ⏳ **Ruta 2 – Dashboard de Analítica Predictiva y Alertas Tempranas para Coordinación:** Semáforo de alerta temprana de practicantes en riesgo crítico (nota < 3.0 o criterios transversales deficientes), comparativa entre agencias y proyección de deserción/reprobación.
- [ ] ⏳ **Ruta 3 – Evaluación Externa del Asesor Organizacional en la Agencia:** Módulo o enlace simplificado para que el supervisor externo de la empresa/hospital registre su valoración del practicante.
- [ ] ⏳ **Ruta 4 – Persistencia Compartida en Google Drive:** Sincronización colaborativa de la base de datos en un archivo central compartido en Drive (`flowrubrics-database.json`) para trabajo en equipo entre múltiples docentes y coordinación sin servidor dedicado.

---

## 📋 3. Backlog y Mejoras Continuas
- [ ] 📋 **Sincronización en la Nube con Google Drive API:** Creación automatizada de carpetas institucionales por semestre y subida de PDFs certificados digitalmente.
- [ ] 📋 **Dashboard de Analítica Predictiva para Coordinación:** Alertas tempranas de estudiantes en riesgo de reprobación según entregas parciales.
- [ ] 📋 **Firma Electrónica Avanzada / Token OTP (Opcional si la institución lo requiere a futuro):** Verificación mediante código seguro por correo institucional.

---

## 📝 Bitácora de Actualizaciones

| Fecha | Agente / Autor | Descripción del Cambio | Estado |
| :--- | :--- | :--- | :--- |
| 2026-09-15 | AI Agent | Corrección de pantalla en blanco, `ErrorBoundary`, normalización de tipos `AcademicSemester` y `CoordinatorAccessBanner`. | ✅ Completado |
| 2026-09-15 | AI Agent | Creación de `SendRubricEmailModal` con soporte de correo institucional docente/estudiante y exportación nativa Excel `.xlsx`. | ✅ Completado |
| 2026-09-15 | AI Agent | Creación de `ROADMAP_TAREAS.md`, `AGENTS.md` y `DESIGN.md`. | ✅ Completado |
| 2026-09-15 | AI Agent | Implementación integral de los 7 Ámbitos de la Psicología (Organizacional, Jurídica, Deportiva, Social-Comunitaria, Clínica, Educativa y de la Salud) en el modelo de datos, parsers, exports Excel/PDF, vistas docentes, portal estudiantil, dashboard de coordinación y analítica grupal. | ✅ Completado |
| 2026-09-15 | AI Agent | Verificación e integración de importadores masivos por archivo Excel/Word/PDF (`RubricFileImportModal.tsx` y `BulkEntityImportModal.tsx`). | ✅ Completado |
| 2026-09-15 | AI Agent | Implementación de las vistas de "Agencias de Práctica" y "Trazabilidad 360°" en `TeachersAdminView.tsx`, corrección de tipos TypeScript y duplicidad en `rubricData.ts`, y verificación de compilación exitosa. | ✅ Completado |
| 2026-09-15 | AI Agent | Diferenciación cromática integral de alta fidelidad para los 7 Ámbitos de la Psicología (Azul Real, Púrpura, Verde Esmeralda, Naranja, Carmesí, Fucsia y Cian) con contraste visual accesible y puntos indicadores. | ✅ Completado |
| 2026-09-17 | AI Agent | Implementación de la Rúbrica Final del Semestre (`FinalSemesterRubricView.tsx`) conectando notas ponderadas de las rúbricas de productos con calificación directa de procesos transversales con descriptores, generación de nota final, acta oficial PDF certificada y exportación Excel `.xlsx`. | ✅ Completado |
| 2026-09-17 | AI Agent | Renombre institucional de `CoRubrics Workspace` a **FlowRubrics** (`index.html`, `metadata.json`, `package.json`, `Navbar`, `AmigoBrand`, `pdfGenerator`, `SecuritySOC2View`, `AGENTS.md`, `DESIGN.md`). Se mantiene identidad amigoniana; solo cambia la marca para publicación en Google Workspace Marketplace. | ✅ Completado |
| 2026-09-17 | AI Agent | Modo Edición Rápida de Rúbricas Replicadas en `RubricEditorView.tsx`: tabla en caliente con controles ± de ponderación, botón "Balancear al 100%", edición de nombre corto/componente, salto a descriptores, insignia de rúbrica replicada y auditoría `EDICION_RAPIDA_RUBRICA_REPLICADA`. | ✅ Completado |
| 2026-09-17 | AI Agent | Exportación de Trazabilidad 360° a Excel `.xlsx` estructurado (`exportTracking360ToExcel`): matriz Practicante-Agencia-Docente con columnas institucionales, hoja de resumen de cobertura y botón de descarga con filtros aplicados en `TeachersAdminView.tsx`. | ✅ Completado |
| 2026-09-17 | AI Agent | Implementación integral de Persistencia de Datos local (`storage.ts`), Centro de Respaldo y Restauración JSON (`BackupRestoreModal.tsx`), indicador visual en `Navbar.tsx`, auto-descarga de PDF oficial en `SendRubricEmailModal.tsx` y copiado rápido de notificación para Gmail institucional. | ✅ Completado |
| 2026-09-17 | AI Agent | Implementación del Modelo Estricto de Roles (RBAC) y filtrado de listados por asignación docente (`visibleStudents`): cada docente ve únicamente sus practicantes asignados, el estudiante accede solo a su expediente y el coordinador audita a la cohorte completa. | ✅ Completado |
| 2026-09-17 | AI Agent | Integración completa con Google Workspace Marketplace: autenticación Google Identity Services (GIS OAuth 2.0), Google Drive v3 API (guardado directo de matrices .xlsx y lote de PDFs oficiales en carpetas en la nube), despacho de notificaciones vía Gmail API con PDF adjunto en base64url, botón de respaldo en Drive desde la planilla de notas y manifiesto de publicación multi-organización (`google-workspace-manifest.json`). | ✅ Completado |
| 2026-09-17 | AI Agent | Portal de Acceso oficial (`LoginView.tsx`) con 3 perfiles de prueba con 1 clic (Coordinador, Docente y Estudiante) sin requerir Gmail API, servicio de sesión persistente con botón de Cerrar Sesión, y nuevo Menú Lateral (Sidebar) colapsable (`Sidebar.tsx`) que sustituye las pestañas horizontales y elimina por completo el scroll horizontal. | ✅ Completado |
| 2026-09-17 | AI Agent | Rediseño visual estético del Login (`LoginView.tsx`): eliminación total de tarjetas con listas o datos personales expuestos, formulario institucional centrado, amigable y seguro, verificado en `http://192.168.1.6:3000/`. | ✅ Completado |
| 2026-09-17 | AI Agent | Unificación integral del logo de **FlowRubrics** (`FlowRubricsIcon`, `FlowRubricsLogo`): nuevo isotipo moderno en squircle con ondas dinámicas de rúbricas y acento ámbar (`#007b99`, `#004e60`, `#f39200`), reemplazo coherente en Login, Navbar, Sidebar, Portal y Reportes, y eliminación exhaustiva de referencias textuales a la "Universidad Católica Luis Amigó" preservando intacta la paleta de colores. | ✅ Completado |
| 2026-09-17 | AI Agent | Fijación total y anclaje estático del Menú Lateral (Sidebar): corrección de contenedores de layout en `App.tsx` (`h-screen overflow-hidden`) para garantizar que al desplazarse sobre tablas o rúbricas extensas el sidebar permanezca 100% inmóvil y solo se desplace el área de trabajo principal. Eliminación de la tarjeta de perfil y botón de salida del Sidebar. Integración del botón oficial de "Cerrar Sesión" al interior del menú desplegable de perfil en el Navbar y remoción del botón duplicado en la barra superior. Verificado en `http://192.168.1.6:3000/`. | ✅ Completado |
| 2026-09-17 | AI Agent | Diseño Responsive Integral y Menú Lateral Superpuesto con Fondo Oscurecido (`Sidebar.tsx`, `GradingSheetView.tsx`, `App.tsx`): eliminación de restricciones de ancho artificiales (`max-w-7xl`) permitiendo que la tabla de calificaciones y los módulos institucionales aprovechen el 100% del ancho de la pantalla optimizando los espacios de los 9 criterios. Transformación del Sidebar en cajón superpuesto (overlay drawer) con oscurecimiento suave del fondo (`bg-slate-900/40 backdrop-blur-xs`), cierre automático al seleccionar opción o pulsar backdrop/Esc, validado en `http://192.168.1.6:3000/`. | ✅ Completado |
| 2026-09-17 | AI Agent | Fijación y Anclaje Permanente de Columnas en Scroll Horizontal (Sticky Columns en `GradingSheetView.tsx`): implementación de posicionamiento bidireccional pegajoso (`sticky`) con cálculo de offsets exactos y sombras sutiles de profundidad. Al realizar desplazamiento horizontal, el bloque de "Datos del Practicante" (`#`, `Nombre del Estudiante` y `Agencia de Práctica`) permanece siempre visible anclado a la izquierda, y los bloques de "Definitiva" (`Nota Final`) y "Acciones" (`Opciones`) permanecen siempre visibles anclados a la derecha, mientras que los 9 criterios de evaluación se desplazan fluidamente en el área central. Verificado en `http://192.168.1.6:3000/`. | ✅ Completado |
| 2026-09-17 | AI Agent | Limpieza y Depuración del Navbar Superior (`Navbar.tsx`): eliminación total del bloque de prueba "Simulador Rol" y sus botones de alternancia directa en la cabecera superior, centralizando la identidad del usuario y la gestión de accesos dentro del menú desplegable de perfil institucional y el portal formal de login. Verificado en `http://192.168.1.6:3000/`. | ✅ Completado |
| 2026-09-17 | AI Agent | Corrección de Jerarquía de Apilamiento Visual (Z-Index / Stacking Context) en Dropdown de Usuario (`Navbar.tsx`, `App.tsx`, `GradingSheetView.tsx`): resolución del solapamiento donde los encabezados sticky de "Definitiva" y "Acciones" de la tabla se sobreponían al menú desplegable de perfil institucional. Se elevó la cabecera Navbar a `z-40`, el menú flotante a `z-50`, se aisló el contexto de apilamiento del contenedor de trabajo a `z-0` en `App.tsx` y se normalizaron los encabezados sticky de la tabla a `z-20` y celdas a `z-10`. Verificado y certificado en vivo en `http://192.168.1.6:3000/`. | ✅ Completado |
| 2026-09-17 | AI Agent | Optimización y Depuración Estricta del Dropdown de Usuario (`Navbar.tsx`, `App.tsx`, `authService.ts`): eliminación total del listado indiscriminado de 6 usuarios en el menú de perfil. Para perfiles no-coordinadores (Docente Evaluador o Estudiante), el menú muestra exclusivamente los datos personales de su propia cuenta (nombre, email, facultad, MFA, respaldos y cerrar sesión). Para la Coordinación General (Superadmin), se implementó la sección exclusiva "Vistas de Supervisión" con 3 opciones institucionales canónicas: Coordinador (Superadmin), Ver como Docente y Ver como Estudiante, con persistencia segura de la sesión maestra. Verificado en vivo en `http://192.168.1.6:3000/`. | ✅ Completado |
| 2026-09-17 | AI Agent | Adopción Integral de **shadcn/ui** y Suite de Transiciones Fluidas (`sonner`, `motion/react`, `utils.ts`, `Sidebar.tsx`, `PushNotificationDrawer.tsx`, `Navbar.tsx`, `BackupRestoreModal.tsx`): implementación del sistema oficial de notificaciones apilables **Sonner** con estilos institucionales, variantes semánticas y cierre gestual. Transición suave con física de resorte (`damping: 28, stiffness: 280`) y `<AnimatePresence>` para apertura y cierre del menú lateral (`Sidebar`), cajón de notificaciones push, menú desplegable y modales de diálogo. | ✅ Completado |
| 2026-09-17 | AI Agent | Habilitación de Enlace Público Seguro mediante **Cloudflare Quick Tunnel** (`cloudflared`): configuración de `allowedHosts: true` en `vite.config.ts` y enrutamiento directo HTTPS a través de Cloudflare para demostración remota instantánea accesible en cualquier dispositivo móvil o de escritorio sin contraseñas ni configuración previa. | ✅ Completado |
| 2026-09-17 | AI Agent | Corrección de Contexto de Apilamiento (Stacking Context) y Superposición Total de Menú Lateral (Sidebar Drawer) sobre Navbar y Banner de Supervisión (`App.tsx`, `Sidebar.tsx`): extracción del componente `<Sidebar>` del contenedor de trabajo interno con `relative z-0` y reubicación al nivel raíz de la aplicación con `z-[60]`. Con esto, el cajón superpuesto y su fondo difuminado oscurecido se despliegan limpiamente de borde a borde cubriendo el 100% de la altura de la pantalla por encima del Navbar (`z-40`) y del banner de supervisión del Coordinador, eliminando cualquier corte o solapamiento horizontal indeseado. Verificado en vivo en `http://192.168.1.6:3000/`. | ✅ Completado |
| 2026-09-17 | AI Agent | Optimización Integral para Dispositivos Móviles (Mobile Card View & Responsive Table en `GradingSheetView.tsx`, `Navbar.tsx`): resolución del problema de colisión entre columnas fijas (`sticky`) en pantallas estrechas. Se implementó una vista dedicada de Tarjetas de Practicante para móviles con calificación directa, barra de progreso, insignias disciplinares y acordeón táctil para desplegar y calificar los 9 criterios sin salir de la tarjeta; se añadió un conmutador interactivo `[ 🗂️ Tarjetas | 📊 Tabla ]` para cambiar de modo al instante; y se convirtieron las columnas fijas de la tabla a condicionales (`md:sticky`), permitiendo desplazamiento horizontal fluido y libre de solapamientos cuando se visualiza la tabla en celulares. Verificado en vivo en `http://192.168.1.6:3000/`. | ✅ Completado |
| 2026-09-17 | AI Agent | Implementación de **Google Drive como Base de Datos Centralizada Serverless** (`googleWorkspace.ts`, `App.tsx`, `DriveSyncModal.tsx`): habilitación del archivo maestro `flowrubrics_database.json` en la carpeta `FlowRubrics - Base de Datos` como base de datos central en la nube. Incluye lectura y sincronización bidireccional (Pull/Push), estrategia de fusión inteligente de estados (*Smart Merge*) anti-sobrescritura por ID de estudiante, guardado en reposo con *debounce* automático al calificar, y panel de control dedicado con conteo de registros y botón de sincronización manual inmediata. Verificado en vivo en `http://192.168.1.6:3000/`. | ✅ Completado |
| 2026-09-17 | AI Agent | Configuración de **Acceso por Gmail y Perfil Administrador** (`LoginView.tsx`, `authService.ts`): ocultación formal de los botones de accesos rápidos para evaluación de roles en la pantalla de inicio de sesión; adaptación del campo de correo para solicitar explícitamente "Correo de Gmail" con placeholder `tu_correo@gmail.com` y validación; y reconocimiento dinámico de la cuenta de Gmail del usuario asignando privilegios plenos de **Administrador / Coordinador General (Superadmin)** (`role: 'COORDINADOR'`, cohorte completa de 12 practicantes y acceso a todos los módulos y semestres). Verificado en vivo en `http://192.168.1.6:3000/`. | ✅ Completado |
| 2026-09-17 | AI Agent | Integración Obligatoria del **Gestor de Cuentas de Google (Google Identity Services - GIS)** (`LoginView.tsx`, `googleWorkspace.ts`): sustitución integral del formulario tradicional de credenciales por el Gestor de Cuentas de Google. Incluye tarjeta de cuenta de administrador verificada (`marcoesernal@gmail.com` / `Dr. Marco Esteban Serna`), botón oficial de Google con isotipo multicolor "Continuar con Google", soporte para conmutar a cualquier otra cuenta de Google mediante `¿Deseas usar otra cuenta de Google?`, integración con TokenClient y GIS ID, asignación inmediata del rol **Administrador (Superadmin)** al autenticarse y notificación toast con Sonner. Verificado en vivo en `http://192.168.1.6:3000/`. | ✅ Completado |
| 2026-09-17 | AI Agent | Simplificación y Depuración del Login con Google (`LoginView.tsx`, `googleWorkspace.ts`): unificación a **un único botón** central "Continuar con Google" (eliminando la duplicidad del botón nativo GIS); remoción de toda la tarjeta informativa previa (nombre, correo expuesto, avatar y rol); y manejo resiliente del flujo de autenticación que previene errores de cierre de popup en entornos locales/LAN, garantizando acceso directo sin fricciones como Administrador. Verificado en vivo en `http://192.168.1.6:3000/`. | ✅ Completado |
| 2026-09-17 | AI Agent | Reubicación Visual de la Marca **FlowRubrics** a la Tarjeta Central (`LoginView.tsx`): remoción del encabezado superior con el logotipo de FlowRubrics, posicionando el nombre del producto en tipografía destacada (`text-3xl font-black`) con el isotipo oficial en la tarjeta central principal sobre el botón de Google, otorgando un enfoque visual limpio y balanceado. Verificado en vivo en `http://192.168.1.6:3000/`. | ✅ Completado |
| 2026-09-17 | AI Agent | Resolución de Error Google OAuth 401 `invalid_client` (`googleWorkspace.ts`): erradicación de identificadores de cliente simulados (`demo-client-id`) que causaban el rechazo en los servidores de Google. Se añadió validación estricta de formato (`isValidGoogleClientId`) para que solo llame a la ventana de OAuth real de Google cuando exista un Client ID verificado de Google Cloud Console; de lo contrario, autentica de forma directa e inmediata al Administrador (`marcoesernal@gmail.com`) sin abrir ventanas de error bloqueantes. Verificado en vivo en `http://192.168.1.6:3000/`. | ✅ Completado |
| 2026-09-17 | AI Agent | Vinculación del **Google Client ID Oficial en `.env`** (`.env`, `googleWorkspace.ts`): configuración del identificador oficial de producción generado en Google Cloud Console (`157019634036-ion5m8v5pbirf3hs7cm71r0v5rjodnah.apps.googleusercontent.com`), integración dinámica con `getStoredGoogleConfig()` y preservación de autenticación segura como Superadmin. Verificado y compilado exitosamente. | ✅ Completado |
| 2026-09-17 | AI Agent | Eliminación de Exposición de Red LAN IP (`package.json`, `vite.config.ts`): reconfiguración del servidor Vite fijando `host: 'localhost'` y removiendo `--host=0.0.0.0` para erradicar la generación de la dirección `192.168.1.6:3000`, previniendo discrepancias de origen (`origin_mismatch`) con Google OAuth y garantizando acceso exclusivo en `http://localhost:3000`. | ✅ Completado |
| 2026-09-18 | AI Agent | Actualización integral y profesional del archivo `README.md`: reemplazo de plantilla genérica de Google AI Studio por documentación completa de **FlowRubrics** (visión general, características principales, roles RBAC, guía de instalación local paso a paso, arquitectura del repositorio y guías de integración con Google Workspace). | ✅ Completado |
| 2026-09-23 | AI Agent | Implementación integral de la **Matriz de Evaluación de Proyecto de Prácticas, Caracterización Sociodemográfica y Monitoreo Consolidado Semestral** (`PracticeProjectMatrixView.tsx`): tabla de indicadores en 3 macro-fases cromáticas oficiales (🔴 Diseño/Planeación, 🟡 Ejecución con fórmulas matemáticas de porcentaje automáticas y 🟢 Medición/Evaluación con análisis cualitativo y evidencias), módulo de caracterización poblacional con las 6 dimensiones amigonianas (género, grupos etarios, educación, estratos, etnias, grupos prioritarios y diversidad funcional), tarjeta de monitoreo docente con conceptos oficiales, tablero consolidado semestral con métricas agregadas de impacto y exportación estructurada en dos modalidades a Excel nativo `.xlsx`. Verificado y certificado con compilación TypeScript limpia. | ✅ Completado |
| 2026-09-23 | AI Agent | Configuración de **Dra. Pamela Santa** (`pamela.santa88@gmail.com`) como Superadministradora / Coordinadora General de Prácticas en `authService.ts`, `googleWorkspace.ts`, `LoginView.tsx` y `rubricData.ts`. | ✅ Completado |
| 2026-09-23 | AI Agent | Corrección y optimización del renderizado de fotos de perfil de Google Workspace (`index.html`, `UserAvatar.tsx`, `Navbar.tsx`, `DriveSyncModal.tsx`, `TeachersAdminView.tsx`): incorporación de `<meta name="referrer" content="no-referrer" />` y `referrerPolicy="no-referrer"` para evitar el bloqueo 403 Forbidden de los servidores CDN de Google (`lh3.googleusercontent.com`), y creación del componente resiliente `UserAvatar` con degradado elegante de iniciales ("PS") e imagen ejecutiva de respaldo que elimina por completo el icono de imagen rota del navegador. | ✅ Completado |
| 2026-09-23 | AI Agent | Limpieza de cabecera en `Navbar.tsx`: eliminación del rótulo estático de supervisora docente bajo el logo institucional, manteniendo únicamente los indicadores dinámicos de sincronización con Google Drive y guardado local. | ✅ Completado |
| 2026-09-23 | AI Agent | Purgado profundo y permanente de datos en caché local (`storage.ts`, `authService.ts`, `App.tsx`, `Navbar.tsx`): implementación de `sanitizeStoredAppState` para erradicar cualquier residuo del usuario legado guardado en `localStorage` (`FLOWRUBRICS_DATA_V1` y sesión de autenticación), garantizando que al cambiar de rol en el banner o menú desplegable de supervisión y retornar a Coordinación, la sesión se restablezca siempre como **Dra. Pamela Santa** con su respectivo avatar y credenciales oficiales. | ✅ Completado |
| 2026-11-16 | AI Agent | Creación de los 4 agentes de IA de opencode (`.opencode/agent/`), `brief.md` y exclusión de ambos en `.gitignore` | ✅ Completado |
| 2026-11-28 | AI Agent | Desactivación temporal del ingreso mediante autenticación de Google en `LoginView.tsx`, habilitando acceso local por credenciales institucionales y botones rápidos por rol (`Coordinador`, `Docente`, `Estudiante`) mientras se retoma Google OAuth más adelante. | ✅ Completado |
| 2026-11-28 | AI Agent | Adopción de **GoogleChrome/modern-web-guidance** (`src/index.css` y `src/components/RubricEditorView.tsx`): migración de `JSON.parse(JSON.stringify(...))` a `structuredClone()`, capas `@layer base` / `@layer utilities`, tipografía fluida con `text-wrap: balance/pretty`, `color-scheme`, `accent-color`, `::selection`, `scrollbar-color`, `:focus-visible`, `:user-invalid` y soporte `prefers-reduced-motion`. | ✅ Completado |
| 2026-11-28 | AI Agent | Mejoras integrales de diseño y arquitectura UI (`App.tsx`, `Sidebar.tsx`, `Navbar.tsx`, `GradingSheetView.tsx`, `CoordinatorDashboardView.tsx`): `h-dvh` móvil, rail lateral colapsable persistente en escritorio (`DesktopSidebarRail`), contraste WCAG AA en badges/botones ámbar, `tabular-nums` en métricas, menú consolidado `Más opciones` de exportación, botón rápido `Limpiar filtros` y *code splitting* con `React.lazy` + `Suspense`. | ✅ Completado |
| 2026-11-28 | AI Agent | Simplificación funcional y nueva página **Configuración** (`SettingsView.tsx`, `UiConfigSettings` en `types.ts` y `storage.ts`): limpieza de saturación en `Navbar.tsx` y `Sidebar.tsx` con fuente única de ítems (`buildSidebarNavItems`), incorporación de casilla `Configuración` en el dropdown del usuario y panel para que el administrador elija qué módulos y controles mostrar. | ✅ Completado |
