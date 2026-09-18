import React, { useState } from 'react';
import { 
  Calendar, 
  Plus, 
  Check, 
  CheckCircle2, 
  Sliders, 
  Copy, 
  Clock, 
  X, 
  Layers, 
  GraduationCap, 
  ChevronRight,
  ShieldCheck,
  AlertCircle
} from 'lucide-react';
import { AcademicSemester, PracticeRubric, UserRole } from '../types';

interface SemesterManagerModalProps {
  isOpen?: boolean;
  onClose: () => void;
  semesters: AcademicSemester[];
  activeSemesterCode: string;
  onSelectActiveSemester: (semesterCode: string) => void;
  onCreateSemester: (newSemester: AcademicSemester, selectedRubricIds: string[], duplicateRubrics?: boolean) => void;
  availableRubrics?: PracticeRubric[];
  existingRubrics?: PracticeRubric[];
  userRole?: UserRole;
}

export const SemesterManagerModal: React.FC<SemesterManagerModalProps> = ({
  isOpen = true,
  onClose,
  semesters,
  activeSemesterCode,
  onSelectActiveSemester,
  onCreateSemester,
  availableRubrics = [],
  existingRubrics = [],
  userRole = 'COORDINADOR'
}) => {
  const rubricsToUse = availableRubrics.length > 0 ? availableRubrics : existingRubrics;
  const [activeTab, setActiveTab] = useState<'LIST' | 'CREATE'>('LIST');

  // Form State
  const [newCode, setNewCode] = useState('2027-1');
  const [newName, setNewName] = useState('Semestre Académico 2027-I');
  const [newPeriod, setNewPeriod] = useState('Enero - Junio 2027');
  const [newStatus, setNewStatus] = useState<'ACTIVO' | 'PLANIFICADO' | 'FINALIZADO'>('PLANIFICADO');
  const [selectedRubricIds, setSelectedRubricIds] = useState<string[]>(
    rubricsToUse.map((r) => r.id)
  );
  const [duplicateRubrics, setDuplicateRubrics] = useState<boolean>(true);
  const [setAsActiveImmediately, setSetAsActiveImmediately] = useState<boolean>(true);
  const [formError, setFormError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleToggleRubric = (id: string) => {
    setSelectedRubricIds((prev) =>
      prev.includes(id) ? prev.filter((rId) => rId !== id) : [...prev, id]
    );
  };

  const handleSelectAllRubrics = () => {
    if (selectedRubricIds.length === rubricsToUse.length) {
      setSelectedRubricIds([]);
    } else {
      setSelectedRubricIds(rubricsToUse.map((r) => r.id));
    }
  };

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const trimmedCode = newCode.trim();
    if (!trimmedCode) {
      setFormError('El código del semestre es obligatorio (ej. 2027-1).');
      return;
    }

    if (semesters.some((s) => s.code.toLowerCase() === trimmedCode.toLowerCase())) {
      setFormError(`El semestre ${trimmedCode} ya se encuentra registrado.`);
      return;
    }

    const newSemester: AcademicSemester = {
      id: `sem-${trimmedCode.replace(/[^a-zA-Z0-9]/g, '-')}-${Date.now()}`,
      code: trimmedCode,
      name: newName.trim() || `Semestre ${trimmedCode}`,
      period: newPeriod.trim() || 'Período Académico',
      status: setAsActiveImmediately ? 'ACTIVO' : newStatus,
      rubricIds: selectedRubricIds,
      isCurrent: setAsActiveImmediately,
      createdAt: new Date().toISOString().slice(0, 10),
      studentsCount: 0
    };

    onCreateSemester(newSemester, selectedRubricIds, duplicateRubrics);

    if (setAsActiveImmediately) {
      onSelectActiveSemester(newSemester.code);
    }

    setActiveTab('LIST');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden">
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#e6f4f7] text-[#007b99] flex items-center justify-center">
              <Calendar className="w-5 h-5 text-[#007b99]" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Gestión de Semestres y Períodos Académicos
              </h2>
              <p className="text-xs text-slate-500">
                Crea nuevos períodos académicos y replica rúbricas institucionales
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="px-6 pt-3 flex items-center gap-2 border-b border-slate-100 bg-white">
          <button
            onClick={() => setActiveTab('LIST')}
            className={`pb-2.5 px-3 text-xs font-bold transition-all border-b-2 cursor-pointer ${
              activeTab === 'LIST'
                ? 'border-[#007b99] text-[#007b99]'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            Semestres Registrados ({semesters.length})
          </button>
          <button
            onClick={() => setActiveTab('CREATE')}
            className={`pb-2.5 px-3 text-xs font-bold transition-all border-b-2 flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'CREATE'
                ? 'border-[#007b99] text-[#007b99]'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Crear Nuevo Semestre</span>
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto flex-1 space-y-4">
          {activeTab === 'LIST' ? (
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs text-slate-500">
                <span>Selecciona el semestre activo para trabajar en la plataforma:</span>
                <span className="font-bold text-[#007b99]">
                  Semestre Activo Actual: {activeSemesterCode}
                </span>
              </div>

              <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl overflow-hidden bg-white shadow-xs">
                {semesters.map((sem) => {
                  const isActive = sem.code === activeSemesterCode;
                  return (
                    <div
                      key={sem.id}
                      className={`p-4 flex items-center justify-between transition-colors ${
                        isActive ? 'bg-[#e6f4f7]/40' : 'hover:bg-slate-50'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <div className={`w-9 h-9 rounded-xl flex items-center justify-center font-bold text-xs ${
                          isActive
                            ? 'bg-[#007b99] text-white'
                            : 'bg-slate-100 text-slate-600'
                        }`}>
                          {sem.code.slice(-2)}
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <h4 className="text-xs font-bold text-slate-900">
                              {sem.name}
                            </h4>
                            <span className="font-mono text-[10px] font-bold px-1.5 py-0.5 rounded bg-slate-100 text-slate-600">
                              {sem.code}
                            </span>
                            {isActive && (
                              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-300">
                                En Uso
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] text-slate-500 mt-0.5">
                            {sem.period} • {sem.rubricIds?.length || 0} Rúbrica(s) asociada(s)
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        {!isActive ? (
                          <button
                            onClick={() => onSelectActiveSemester(sem.code)}
                            className="px-3 py-1.5 rounded-lg border border-slate-300 hover:bg-slate-100 text-xs font-semibold text-slate-700 transition-colors cursor-pointer"
                          >
                            Activar Semestre
                          </button>
                        ) : (
                          <span className="flex items-center gap-1 text-xs font-bold text-[#007b99]">
                            <Check className="w-4 h-4 text-[#007b99]" /> Activo
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="pt-2">
                <button
                  onClick={() => setActiveTab('CREATE')}
                  className="w-full py-2.5 rounded-xl border border-dashed border-[#007b99]/50 text-[#007b99] hover:bg-[#e6f4f7]/50 text-xs font-bold transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Configurar Nuevo Período Académico</span>
                </button>
              </div>
            </div>
          ) : (
            /* CREATE FORM */
            <form onSubmit={handleCreateSubmit} className="space-y-4">
              {formError && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                  <span>{formError}</span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">
                    Código del Semestre:
                  </label>
                  <input
                    type="text"
                    required
                    value={newCode}
                    onChange={(e) => setNewCode(e.target.value)}
                    placeholder="Ej. 2027-1"
                    className="w-full text-xs font-semibold px-3 py-2 rounded-lg border border-slate-300 text-slate-900 focus:outline-hidden focus:border-[#007b99]"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">
                    Nombre Descriptivo:
                  </label>
                  <input
                    type="text"
                    required
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    placeholder="Ej. Semestre Académico 2027-I"
                    className="w-full text-xs font-semibold px-3 py-2 rounded-lg border border-slate-300 text-slate-900 focus:outline-hidden focus:border-[#007b99]"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700">
                  Período / Meses de Aplicación:
                </label>
                <input
                  type="text"
                  value={newPeriod}
                  onChange={(e) => setNewPeriod(e.target.value)}
                  placeholder="Ej. Enero - Junio 2027"
                  className="w-full text-xs font-semibold px-3 py-2 rounded-lg border border-slate-300 text-slate-900 focus:outline-hidden focus:border-[#007b99]"
                />
              </div>

              {/* Apply existing rubrics */}
              <div className="border border-slate-200 rounded-xl p-4 bg-slate-50/60 space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                      <Sliders className="w-4 h-4 text-[#007b99]" /> Aplicar Rúbricas al Nuevo Semestre
                    </h4>
                    <p className="text-[11px] text-slate-500">
                      Selecciona las rúbricas que estarán disponibles para calificar en este período
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleSelectAllRubrics}
                    className="text-[11px] text-[#007b99] hover:underline font-bold cursor-pointer"
                  >
                    {selectedRubricIds.length === rubricsToUse.length
                      ? 'Deseleccionar todas'
                      : 'Seleccionar todas'}
                  </button>
                </div>

                <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
                  {rubricsToUse.map((rubric) => {
                    const isSelected = selectedRubricIds.includes(rubric.id);
                    return (
                      <label
                        key={rubric.id}
                        className={`p-2.5 rounded-lg border flex items-center justify-between text-xs cursor-pointer transition-all ${
                          isSelected
                            ? 'border-[#007b99] bg-white shadow-xs'
                            : 'border-slate-200 bg-white/70 hover:bg-white'
                        }`}
                      >
                        <div className="flex items-center gap-2.5">
                          <input
                            type="checkbox"
                            checked={isSelected}
                            onChange={() => handleToggleRubric(rubric.id)}
                            className="rounded text-[#007b99] focus:ring-[#007b99] w-4 h-4 cursor-pointer"
                          />
                          <div>
                            <span className="font-bold text-slate-900 block">
                              {rubric.name}
                            </span>
                            <span className="text-[10px] text-slate-500">
                              {rubric.criteria.length} criterios • Código: {rubric.code}
                            </span>
                          </div>
                        </div>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-600">
                          {rubric.semester}
                        </span>
                      </label>
                    );
                  })}
                </div>

                {/* Duplication option */}
                <div className="pt-2 border-t border-slate-200/80 flex items-center justify-between">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={duplicateRubrics}
                      onChange={(e) => setDuplicateRubrics(e.target.checked)}
                      className="rounded text-[#007b99] focus:ring-[#007b99] w-4 h-4 cursor-pointer"
                    />
                    <div>
                      <span className="text-xs font-semibold text-slate-800 block">
                        Duplicar como versiones independientes para este semestre
                      </span>
                      <span className="text-[10px] text-slate-500">
                        Permite hacer ajustes específicos a los criterios de este período sin alterar las rúbricas históricas
                      </span>
                    </div>
                  </label>
                </div>
              </div>

              {/* Set as active checkbox */}
              <div className="p-3 bg-[#e6f4f7]/50 border border-[#007b99]/30 rounded-xl">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={setAsActiveImmediately}
                    onChange={(e) => setSetAsActiveImmediately(e.target.checked)}
                    className="rounded text-[#007b99] focus:ring-[#007b99] w-4 h-4 cursor-pointer"
                  />
                  <span className="text-xs font-bold text-slate-900">
                    Establecer {newCode} como el Semestre Activo del Sistema inmediatamente
                  </span>
                </label>
              </div>

              {/* Form Buttons */}
              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setActiveTab('LIST')}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
                >
                  Volver al Listado
                </button>
                <button
                  type="submit"
                  className="flex items-center gap-1.5 px-5 py-2 rounded-xl bg-[#007b99] hover:bg-[#006077] text-white text-xs font-bold shadow-xs transition-colors cursor-pointer"
                >
                  <CheckCircle2 className="w-4 h-4 text-white" />
                  <span>Crear Semestre y Aplicar Rúbricas</span>
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
