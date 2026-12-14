import React from 'react';
import {
  Settings,
  LayoutGrid,
  PanelLeft,
  Database,
  Calendar,
  KeyRound,
  Cloud,
  RotateCcw,
  ShieldCheck,
  CheckCircle2
} from 'lucide-react';
import { toast } from 'sonner';
import { DEFAULT_UI_CONFIG, UiConfigSettings, UserRole } from '../types';

interface SettingsViewProps {
  uiSettings: UiConfigSettings;
  onUpdateUiSettings: (next: UiConfigSettings) => void;
  userRole: UserRole;
  onOpenBackupModal: () => void;
  onOpenSemesterModal: () => void;
  onOpenMfaModal: () => void;
  onOpenDriveModal: () => void;
  onNavigateTab: (tab: any) => void;
}

interface ToggleRowProps {
  id: string;
  label: string;
  description: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
}

const ToggleRow: React.FC<ToggleRowProps> = ({
  id,
  label,
  description,
  checked,
  onChange,
  disabled = false
}) => (
  <label
    htmlFor={id}
    className={`flex items-center justify-between gap-4 p-3.5 rounded-xl border transition-colors ${
      disabled
        ? 'bg-slate-50 border-slate-200 opacity-60 cursor-not-allowed'
        : 'bg-white border-slate-200 hover:border-[#007b99]/40 cursor-pointer'
    }`}
  >
    <div className="min-w-0">
      <p className="text-sm font-semibold text-slate-900">{label}</p>
      <p className="text-xs text-slate-500 mt-0.5">{description}</p>
    </div>
    <div className="relative shrink-0">
      <input
        id={id}
        type="checkbox"
        role="switch"
        aria-checked={checked}
        disabled={disabled}
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="sr-only peer"
      />
      <div className="w-11 h-6 rounded-full bg-slate-300 peer-checked:bg-[#007b99] transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-[#007b99]/40" />
      <div className="absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow-xs transition-transform peer-checked:translate-x-5" />
    </div>
  </label>
);

export const SettingsView: React.FC<SettingsViewProps> = ({
  uiSettings,
  onUpdateUiSettings,
  userRole,
  onOpenBackupModal,
  onOpenSemesterModal,
  onOpenMfaModal,
  onOpenDriveModal,
  onNavigateTab
}) => {
  const isAdmin = userRole === 'COORDINADOR';

  const updateField = (key: keyof UiConfigSettings, value: boolean) => {
    onUpdateUiSettings({
      ...uiSettings,
      [key]: value
    });
  };

  const handleResetDefaults = () => {
    onUpdateUiSettings(DEFAULT_UI_CONFIG);
    toast.success('Configuración restablecida', {
      description: 'Se restauró la vista limpia recomendada por defecto.'
    });
  };

  return (
    <div className="w-full max-w-5xl mx-auto space-y-6">
      {/* Header */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3.5">
          <div className="w-11 h-11 rounded-xl bg-[#e6f4f7] border border-[#007b99]/30 flex items-center justify-center shrink-0">
            <Settings className="w-6 h-6 text-[#007b99]" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
                Configuración del Sistema
              </h1>
              <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#e6f4f7] text-[#007b99] border border-[#007b99]/30">
                {isAdmin ? 'Administrador' : 'Preferencias'}
              </span>
            </div>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Personaliza qué módulos se muestran en el menú lateral, simplifica la barra superior y accede a respaldos y seguridad.
            </p>
          </div>
        </div>

        {isAdmin && (
          <button
            type="button"
            onClick={handleResetDefaults}
            className="flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold transition-colors cursor-pointer shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Restablecer vista limpia</span>
          </button>
        )}
      </div>

      {!isAdmin && (
        <div className="bg-[#fef5e6] border border-[#f39200]/40 rounded-xl p-4 text-xs text-[#9a5b00] flex items-center gap-2.5 font-medium">
          <ShieldCheck className="w-4 h-4 shrink-0" />
          <span>
            La visibilidad global de módulos es administrada por la Coordinación General. Aquí puedes acceder a tus respaldos y seguridad de cuenta.
          </span>
        </div>
      )}

      {/* 1. Visibilidad de módulos en Sidebar */}
      <section className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-xs space-y-4">
        <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
          <PanelLeft className="w-5 h-5 text-[#007b99]" />
          <div>
            <h2 className="text-base font-bold text-slate-900">Módulos visibles en el menú lateral (Sidebar)</h2>
            <p className="text-xs text-slate-500">
              Activa únicamente las secciones que tu equipo necesita durante el período académico actual.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <ToggleRow
            id="cfg-project-matrix"
            label="Monitoreo de Proyectos y Sociodemografía"
            description="Matriz de indicadores, caracterización poblacional y seguimiento."
            checked={uiSettings.showProjectMatrix}
            onChange={(val) => updateField('showProjectMatrix', val)}
            disabled={!isAdmin}
          />
          <ToggleRow
            id="cfg-final-rubric"
            label="Rúbrica Final del Semestre"
            description="Consolidado automático de entregables y competencias transversales."
            checked={uiSettings.showFinalRubric}
            onChange={(val) => updateField('showFinalRubric', val)}
            disabled={!isAdmin}
          />
          <ToggleRow
            id="cfg-email-reports"
            label="Envío de Rúbricas por Correo"
            description="Despacho de boletines PDF institucionales a estudiantes."
            checked={uiSettings.showEmailReports}
            onChange={(val) => updateField('showEmailReports', val)}
            disabled={!isAdmin}
          />
          <ToggleRow
            id="cfg-learning-outcomes"
            label="Medición de Resultados de Aprendizaje (RA)"
            description="Dashboard analítico consolidado de Proyecto de Práctica e Informe Final."
            checked={uiSettings.showLearningOutcomes !== false}
            onChange={(val) => updateField('showLearningOutcomes', val)}
            disabled={!isAdmin}
          />
          <ToggleRow
            id="cfg-transport-visits"
            label="Transporte Visitas y Presupuesto"
            description="Tarifario por agencia y proyección presupuestal semestral de visitas presenciales."
            checked={uiSettings.showTransportVisits !== false}
            onChange={(val) => updateField('showTransportVisits', val)}
            disabled={!isAdmin}
          />
          <ToggleRow
            id="cfg-letters-certificates"
            label="Cartas y Certificados"
            description="Emisión oficial en PDF de cartas de presentación y certificados de práctica."
            checked={uiSettings.showLettersCertificates !== false}
            onChange={(val) => updateField('showLettersCertificates', val)}
            disabled={!isAdmin}
          />
          <ToggleRow
            id="cfg-group-stats"
            label="Analítica y Resultado Grupal"
            description="Gráficas de distribución por ámbitos y promedios de cohorte."
            checked={uiSettings.showGroupStats}
            onChange={(val) => updateField('showGroupStats', val)}
            disabled={!isAdmin}
          />
          <ToggleRow
            id="cfg-security-soc2"
            label="Seguridad y Auditoría SOC2"
            description="Bitácora de eventos y políticas de cumplimiento en el menú."
            checked={uiSettings.showSecuritySoc2}
            onChange={(val) => updateField('showSecuritySoc2', val)}
            disabled={!isAdmin}
          />
          <ToggleRow
            id="cfg-student-sim"
            label="Vista Simulada de Practicante (Docentes)"
            description="Permite al docente previsualizar el portal individual del estudiante."
            checked={uiSettings.showStudentSimulationForTeachers}
            onChange={(val) => updateField('showStudentSimulationForTeachers', val)}
            disabled={!isAdmin}
          />
          <ToggleRow
            id="cfg-rubric-consult"
            label="Consulta de Rúbricas (Docentes)"
            description="Muestra el acceso de solo lectura al editor de rúbricas para docentes."
            checked={uiSettings.showRubricConsultForTeachers}
            onChange={(val) => updateField('showRubricConsultForTeachers', val)}
            disabled={!isAdmin}
          />
          <ToggleRow
            id="cfg-sidebar-badges"
            label="Badges e indicadores numéricos en Sidebar"
            description="Muestra etiquetas de estado y contadores junto a cada módulo."
            checked={uiSettings.showSidebarBadges}
            onChange={(val) => updateField('showSidebarBadges', val)}
            disabled={!isAdmin}
          />
        </div>
      </section>

      {/* 2. Barra Superior (Navbar) */}
      <section className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-xs space-y-4">
        <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
          <LayoutGrid className="w-5 h-5 text-[#007b99]" />
          <div>
            <h2 className="text-base font-bold text-slate-900">Barra Superior (Navbar)</h2>
            <p className="text-xs text-slate-500">
              Controla qué accesos rápidos aparecen en la cabecera para evitar saturación visual.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <ToggleRow
            id="cfg-nav-drive"
            label="Controles de Google Drive"
            description="Estado y botón de sincronización rápida en barra superior."
            checked={uiSettings.showNavbarDriveControls}
            onChange={(val) => updateField('showNavbarDriveControls', val)}
            disabled={!isAdmin}
          />
          <ToggleRow
            id="cfg-nav-soc2"
            label="Insignia SOC2 Type II"
            description="Muestra el distintivo de cumplimiento en el Navbar."
            checked={uiSettings.showNavbarSoc2Badge}
            onChange={(val) => updateField('showNavbarSoc2Badge', val)}
            disabled={!isAdmin}
          />
          <ToggleRow
            id="cfg-nav-report"
            label="Botón Informe Semestral"
            description="Acceso directo al informe consolidado desde el Navbar."
            checked={uiSettings.showNavbarSemesterReportBtn}
            onChange={(val) => updateField('showNavbarSemesterReportBtn', val)}
            disabled={!isAdmin}
          />
        </div>
      </section>

      {/* 3. Herramientas del Sistema y Datos */}
      <section className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-xs space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div>
            <h2 className="text-base font-bold text-slate-900">Herramientas, Respaldos y Seguridad</h2>
            <p className="text-xs text-slate-500">
              Accesos centralizados que antes saturaban la barra superior.
            </p>
          </div>
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-full">
            <CheckCircle2 className="w-3.5 h-3.5" /> Guardado automático activo
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <button
            type="button"
            onClick={onOpenBackupModal}
            className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 hover:bg-[#e6f4f7] hover:border-[#007b99]/40 text-left transition-colors cursor-pointer space-y-1.5"
          >
            <Database className="w-5 h-5 text-[#007b99]" />
            <p className="text-xs font-bold text-slate-900">Respaldos (.json)</p>
            <p className="text-[11px] text-slate-500">Exportar o restaurar copia completa local.</p>
          </button>

          <button
            type="button"
            onClick={onOpenSemesterModal}
            className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 hover:bg-[#e6f4f7] hover:border-[#007b99]/40 text-left transition-colors cursor-pointer space-y-1.5"
          >
            <Calendar className="w-5 h-5 text-[#007b99]" />
            <p className="text-xs font-bold text-slate-900">Semestres Académicos</p>
            <p className="text-[11px] text-slate-500">Crear períodos y replicar rúbricas.</p>
          </button>

          <button
            type="button"
            onClick={onOpenMfaModal}
            className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 hover:bg-[#e6f4f7] hover:border-[#007b99]/40 text-left transition-colors cursor-pointer space-y-1.5"
          >
            <KeyRound className="w-5 h-5 text-[#007b99]" />
            <p className="text-xs font-bold text-slate-900">Autenticación MFA</p>
            <p className="text-[11px] text-slate-500">Configurar verificación en dos pasos.</p>
          </button>

          <button
            type="button"
            onClick={onOpenDriveModal}
            className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 hover:bg-[#e6f4f7] hover:border-[#007b99]/40 text-left transition-colors cursor-pointer space-y-1.5"
          >
            <Cloud className="w-5 h-5 text-[#007b99]" />
            <p className="text-xs font-bold text-slate-900">Google Drive</p>
            <p className="text-[11px] text-slate-500">Revisar carpeta y estado de nube.</p>
          </button>
        </div>

        {isAdmin && (
          <div className="pt-2 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => onNavigateTab('group_stats')}
              className="px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 cursor-pointer"
            >
              Ir a Analítica Grupal
            </button>
            <button
              type="button"
              onClick={() => onNavigateTab('security_soc2')}
              className="px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 cursor-pointer"
            >
              Ir a Auditoría SOC2
            </button>
          </div>
        )}
      </section>
    </div>
  );
};
