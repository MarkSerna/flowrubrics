import React, { useState } from 'react';
import { 
  Plus, 
  Trash2, 
  RotateCcw, 
  Save, 
  AlertTriangle, 
  CheckCircle2, 
  Layers, 
  Sparkles,
  Edit3,
  HelpCircle,
  Lock,
  Eye,
  BookOpen,
  Sliders,
  Check,
  ShieldCheck,
  X,
  FilePlus,
  Scale,
  UploadCloud,
  Zap
} from 'lucide-react';
import { PracticeRubric, RubricCriterion, ScaleLevel, ScaleLevelId, UserRole } from '../types';
import { INITIAL_CRITERIA, SCALE_LEVELS } from '../data/rubricData';
import { FlowRubricsIcon, FlowRubricsGraphicElement } from './AmigoBrand';
import { RubricFileImportModal } from './RubricFileImportModal';

interface RubricEditorViewProps {
  practiceRubrics: PracticeRubric[];
  activeRubricId: string;
  onSelectRubricId: (id: string) => void;
  onSaveRubrics: (rubrics: PracticeRubric[]) => void;
  onAddAuditLog: (action: string, category: any, details: string, severity?: any) => void;
  userRole?: UserRole;
  criteria?: RubricCriterion[];
  onSaveCriteria?: (newCriteria: RubricCriterion[]) => void;
  activeSemester?: string;
  availableSemesters?: string[];
}

export const RubricEditorView: React.FC<RubricEditorViewProps> = ({
  practiceRubrics,
  activeRubricId,
  onSelectRubricId,
  onSaveRubrics,
  onAddAuditLog,
  userRole = 'COORDINADOR',
  criteria,
  onSaveCriteria,
  activeSemester = '2026-2',
  availableSemesters = ['2026-2', '2027-1']
}) => {
  const isCoordinator = userRole === 'COORDINADOR';
  const isReadOnly = !isCoordinator;
  const [showImportModal, setShowImportModal] = useState(false);

  // Local copy of all rubrics for editing
  const [localRubrics, setLocalRubrics] = useState<PracticeRubric[]>(
    practiceRubrics && practiceRubrics.length > 0
      ? JSON.parse(JSON.stringify(practiceRubrics))
      : [
          {
            id: 'rub-1',
            code: 'RUB-PROY-01',
            name: 'Rúbrica: Proyecto de Práctica I',
            productName: 'Proyecto de Práctica I (Cohorte 2026-2)',
            description: 'Evaluación del proyecto de práctica en psicología.',
            semester: '2026-2',
            criteria: criteria || INITIAL_CRITERIA,
            scaleLevels: SCALE_LEVELS,
            createdAt: '2026-08-01',
            updatedAt: '2026-09-14',
            isActive: true
          }
        ]
  );

  // Sub-tabs: 'CRITERIA' (criteria, weights & descriptors) vs 'SCALE' (valuation scale & performance levels)
  const [editorSubTab, setEditorSubTab] = useState<'CRITERIA' | 'SCALE'>('CRITERIA');

  // Selected rubric in editor
  const currentRubric = localRubrics.find((r) => r.id === activeRubricId) || localRubrics[0];
  
  // Selected criterion inside the current rubric
  const [selectedCritId, setSelectedCritId] = useState<string>(
    currentRubric.criteria[0]?.id || ''
  );

  // Modal: Create New Rubric
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newRubricForm, setNewRubricForm] = useState({
    name: '',
    productName: '',
    code: `RUB-PROD-0${localRubrics.length + 1}`,
    semester: '2026-2',
    description: '',
    templateMode: 'CLONE_CURRENT' as 'CLONE_CURRENT' | 'BLANK'
  });

  const [saveSuccess, setSaveSuccess] = useState(false);

  // Current criterion being edited
  const currentCriterion =
    currentRubric.criteria.find((c) => c.id === selectedCritId) ||
    currentRubric.criteria[0];

  // Scale levels for current rubric
  const currentScaleLevels: ScaleLevel[] = currentRubric.scaleLevels || SCALE_LEVELS;

  // Total weight check
  const totalWeight = currentRubric.criteria.reduce((acc, c) => acc + (c.weightPercent || 0), 0);
  const isWeightValid = Math.abs(totalWeight - 100) < 0.01;

  // Detección de rúbrica replicada entre semestres (patrón "Nombre (2027-1)" generado por SemesterManagerModal)
  const isReplicatedRubric = /\(\d{4}-\d\)/.test(currentRubric?.name || '');

  // Modo edición rápida: ajustes menores de ponderación y redacción en caliente, sin abrir el panel de detalle
  const [quickEditMode, setQuickEditMode] = useState(false);

  // Actualización directa de un campo del criterio desde la tabla de edición rápida
  const handleQuickUpdateCriterion = (
    criterionId: string,
    field: 'component' | 'shortName' | 'name' | 'weightPercent',
    val: string | number
  ) => {
    if (isReadOnly) return;
    const rubricId = currentRubric.id;
    setLocalRubrics((prev) =>
      prev.map((r) => {
        if (r.id !== rubricId) return r;
        return {
          ...r,
          criteria: r.criteria.map((c) => (c.id === criterionId ? { ...c, [field]: val } : c))
        };
      })
    );
  };

  // Redistribuye la ponderación equitativamente hasta sumar exactamente 100%
  const handleBalanceWeights = () => {
    if (isReadOnly || currentRubric.criteria.length === 0) return;
    const n = currentRubric.criteria.length;
    const base = Math.floor(100 / n);
    const remainder = 100 - base * n;
    const rubricId = currentRubric.id;
    setLocalRubrics((prev) =>
      prev.map((r) => {
        if (r.id !== rubricId) return r;
        return {
          ...r,
          criteria: r.criteria.map((c, idx) => ({ ...c, weightPercent: base + (idx < remainder ? 1 : 0) }))
        };
      })
    );
  };

  // Guardado desde edición rápida con trazabilidad diferenciada en auditoría
  const handleSaveQuickEdits = () => {
    if (!isWeightValid) {
      alert(`La sumatoria de los porcentajes de ponderación debe ser exactamente del 100%. Actualmente suma ${totalWeight}%. Ajuste los valores o pulse "Balancear al 100%" antes de guardar.`);
      return;
    }

    onSaveRubrics(localRubrics);
    if (onSaveCriteria && currentRubric.criteria) {
      onSaveCriteria(currentRubric.criteria);
    }

    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 3000);

    onAddAuditLog(
      'EDICION_RAPIDA_RUBRICA_REPLICADA',
      'RÚBRICA',
      `Coordinador aplicó edición rápida sobre la rúbrica "${currentRubric.name}": ponderaciones (${totalWeight}%) y redacción menor de ${currentRubric.criteria.length} criterios.`
    );
  };

  // Handler to update a criterion field
  const handleUpdateCurrentField = (field: keyof RubricCriterion, val: any) => {
    if (isReadOnly) return;
    const updatedRubrics = localRubrics.map((r) => {
      if (r.id !== currentRubric.id) return r;
      return {
        ...r,
        criteria: r.criteria.map((c) => {
          if (c.id !== currentCriterion.id) return c;
          return { ...c, [field]: val };
        })
      };
    });
    setLocalRubrics(updatedRubrics);
  };

  // Handler to update descriptor
  const handleUpdateDescriptor = (levelId: ScaleLevelId, text: string) => {
    if (isReadOnly) return;
    const updatedRubrics = localRubrics.map((r) => {
      if (r.id !== currentRubric.id) return r;
      return {
        ...r,
        criteria: r.criteria.map((c) => {
          if (c.id !== currentCriterion.id) return c;
          return {
            ...c,
            descriptors: {
              ...c.descriptors,
              [levelId]: text
            }
          };
        })
      };
    });
    setLocalRubrics(updatedRubrics);
  };

  // Handler to update scale level
  const handleUpdateScaleLevel = (levelId: ScaleLevelId, field: keyof ScaleLevel, val: any) => {
    if (isReadOnly) return;
    const updatedRubrics = localRubrics.map((r) => {
      if (r.id !== currentRubric.id) return r;
      return {
        ...r,
        scaleLevels: (r.scaleLevels || SCALE_LEVELS).map((lvl) => {
          if (lvl.id !== levelId) return lvl;
          return { ...lvl, [field]: val };
        })
      };
    });
    setLocalRubrics(updatedRubrics);
  };

  // Handler to add a criterion
  const handleAddCriterion = () => {
    if (isReadOnly) return;
    const newId = `crit-${Date.now()}`;
    const newCrit: RubricCriterion = {
      id: newId,
      component: 'Nuevo Componente',
      name: 'Nuevo Criterio de Evaluación',
      shortName: 'Nuevo Criterio',
      weightPercent: 10,
      descriptors: {
        UNGRADED: 'Sin calificar.',
        EXCELLENT: 'Desempeño sobresaliente y riguroso con cumplimiento integral.',
        OUTSTANDING: 'Desempeño destacado con adecuada fundamentación.',
        GOOD: 'Cumple satisfactoriamente con observaciones menores.',
        ACCEPTABLE: 'Cumplimiento básico con aspectos a mejorar.',
        INSUFFICIENT: 'No alcanza los estándares mínimos esperados.',
        DEFICIENT: 'Presenta falencias críticas en el desarrollo.',
        VERY_DEFICIENT: 'Deficiencias graves e incumplimiento.',
        FAIL: 'No presenta o evidencia ausencia total.'
      }
    };

    const updatedRubrics = localRubrics.map((r) => {
      if (r.id !== currentRubric.id) return r;
      return {
        ...r,
        criteria: [...r.criteria, newCrit]
      };
    });

    setLocalRubrics(updatedRubrics);
    setSelectedCritId(newId);
  };

  // Handler to delete a criterion
  const handleDeleteCriterion = (id: string) => {
    if (isReadOnly) return;
    if (currentRubric.criteria.length <= 1) {
      alert('La rúbrica debe contener al menos un criterio.');
      return;
    }

    const updatedRubrics = localRubrics.map((r) => {
      if (r.id !== currentRubric.id) return r;
      return {
        ...r,
        criteria: r.criteria.filter((c) => c.id !== id)
      };
    });

    setLocalRubrics(updatedRubrics);
    const remaining = currentRubric.criteria.filter((c) => c.id !== id);
    setSelectedCritId(remaining[0]?.id || '');
  };

  // Handler to create a new rubric
  const handleCreateNewRubric = () => {
    if (!newRubricForm.name.trim() || !newRubricForm.productName.trim()) {
      alert('Por favor ingrese el nombre de la rúbrica y del producto de práctica.');
      return;
    }

    const newId = `rub-${Date.now()}`;
    let templateCriteria: RubricCriterion[] = [];

    if (newRubricForm.templateMode === 'CLONE_CURRENT') {
      templateCriteria = JSON.parse(JSON.stringify(currentRubric.criteria));
    } else {
      templateCriteria = [
        {
          id: `crit-${Date.now()}-1`,
          component: 'Fundamentación',
          name: 'Calidad conceptual y teórica del producto',
          shortName: 'Marco Teórico',
          weightPercent: 30,
          descriptors: {
            UNGRADED: 'Sin calificar.',
            EXCELLENT: 'Dominio exhaustivo y fundamentación con literatura indexada reciente.',
            OUTSTANDING: 'Fundamentación adecuada con pertinencia disciplinar.',
            GOOD: 'Marco conceptual correcto con oportunidades de profundización.',
            ACCEPTABLE: 'Fundamentación elemental con fuentes desactualizadas.',
            INSUFFICIENT: 'Vacíos conceptuales graves.',
            DEFICIENT: 'Sin marco conceptual identificable.',
            VERY_DEFICIENT: 'Incoherencia disciplinar manifiesta.',
            FAIL: 'No presenta.'
          }
        },
        {
          id: `crit-${Date.now()}-2`,
          component: 'Metodología',
          name: 'Procedimientos, técnicas y rigor en la aplicación',
          shortName: 'Metodología',
          weightPercent: 40,
          descriptors: {
            UNGRADED: 'Sin calificar.',
            EXCELLENT: 'Procedimientos impecables con estándares bioéticos y control metodológico.',
            OUTSTANDING: 'Diseño metodológico riguroso y bien documentado.',
            GOOD: 'Metodología adecuada con vacíos procedimentales menores.',
            ACCEPTABLE: 'Metodología básica con limitaciones en la recolección.',
            INSUFFICIENT: 'Errores metodológicos evidentes.',
            DEFICIENT: 'Procedimientos no válidos ni justificados.',
            VERY_DEFICIENT: 'Sin rigor metodológico.',
            FAIL: 'No presenta.'
          }
        },
        {
          id: `crit-${Date.now()}-3`,
          component: 'Resultados y Conclusiones',
          name: 'Análisis de datos, lecciones aprendidas y redacción APA',
          shortName: 'Resultados y APA',
          weightPercent: 30,
          descriptors: {
            UNGRADED: 'Sin calificar.',
            EXCELLENT: 'Discusión analítica profunda, recomendaciones viables y normas APA 7 impecables.',
            OUTSTANDING: 'Resultados claros con adecuada redacción académica.',
            GOOD: 'Resultados descriptivos con escaso análisis crítico.',
            ACCEPTABLE: 'Resultados incompletos con múltiples errores de estilo.',
            INSUFFICIENT: 'Sin articulación entre hallazgos y objetivos.',
            DEFICIENT: 'Conclusiones erróneas o contradictorias.',
            VERY_DEFICIENT: 'Plagio parcial o sin fuentes citadas.',
            FAIL: 'No presenta.'
          }
        }
      ];
    }

    const createdRubric: PracticeRubric = {
      id: newId,
      code: newRubricForm.code.trim() || `RUB-${Date.now().toString().slice(-4)}`,
      name: newRubricForm.name.trim(),
      productName: newRubricForm.productName.trim(),
      description: newRubricForm.description.trim() || 'Rúbrica oficial para producto de práctica en psicología.',
      semester: newRubricForm.semester || '2026-2',
      criteria: templateCriteria,
      scaleLevels: JSON.parse(JSON.stringify(SCALE_LEVELS)),
      createdAt: new Date().toISOString().slice(0, 10),
      updatedAt: new Date().toISOString().slice(0, 10),
      isActive: true
    };

    const updatedList = [...localRubrics, createdRubric];
    setLocalRubrics(updatedList);
    onSaveRubrics(updatedList);
    onSelectRubricId(newId);
    setSelectedCritId(createdRubric.criteria[0]?.id || '');
    setShowCreateModal(false);

    onAddAuditLog(
      'CREACION_RUBRICA_PRODUCTO',
      'RÚBRICA',
      `El Coordinador creó la nueva rúbrica "${createdRubric.name}" (${createdRubric.code}) para el producto "${createdRubric.productName}".`
    );
  };

  const handleImportRubric = (newRubric: PracticeRubric) => {
    const updated = [...localRubrics, newRubric];
    setLocalRubrics(updated);
    onSaveRubrics(updated);
    onSelectRubricId(newRubric.id);
    if (newRubric.criteria.length > 0) {
      setSelectedCritId(newRubric.criteria[0].id);
    }
    onAddAuditLog(
      'IMPORTACION_RUBRICA_ARCHIVO',
      'RÚBRICA',
      `Rúbrica "${newRubric.name}" importada exitosamente desde archivo con ${newRubric.criteria.length} criterios para el semestre ${newRubric.semester}.`
    );
  };

  // Save changes to current rubric or all rubrics
  const handleSaveAll = () => {
    if (!isWeightValid) {
      alert(`La sumatoria de los porcentajes de ponderación debe ser exactamente del 100%. Actualmente suma ${totalWeight}%. Ajuste los valores antes de guardar.`);
      return;
    }

    onSaveRubrics(localRubrics);
    if (onSaveCriteria && currentRubric.criteria) {
      onSaveCriteria(currentRubric.criteria);
    }

    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 3000);

    onAddAuditLog(
      'MODIFICACION_RUBRICA_INSTITUCIONAL',
      'RÚBRICA',
      `Coordinador actualizó la estructura, ponderaciones (${totalWeight}%), descriptores y escalas de la rúbrica "${currentRubric.name}".`
    );
  };

  return (
    <div className="w-full space-y-6">
      {/* Role / Mode Banner with Amigo Branding */}
      {isReadOnly ? (
        <div className="bg-[#fef5e6] border border-[#f39200]/40 rounded-xl p-4 flex items-center justify-between gap-3 text-slate-800 shadow-xs">
          <div className="flex items-center gap-2.5">
            <Lock className="w-5 h-5 text-[#f39200] shrink-0" />
            <div className="text-xs">
              <span className="font-bold">Modo Consulta Institucional: </span>
              Usted tiene rol de <span className="font-bold">{userRole === 'ESTUDIANTE' ? 'Estudiante' : 'Docente'}</span>. La creación de rúbricas para productos de práctica, el ajuste de descriptores, niveles y escala de valoración están reservados exclusivamente para el <span className="font-bold">Coordinador de Prácticas (Super Admin)</span>.
            </div>
          </div>
          <span className="text-[11px] font-bold px-2.5 py-1 bg-[#f39200]/20 text-[#d98200] rounded-lg shrink-0">
            Solo Lectura
          </span>
        </div>
      ) : (
        <div className="bg-[#e6f4f7] border border-[#007b99]/30 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-slate-900 shadow-xs">
          <div className="flex items-center gap-2.5">
            <FlowRubricsIcon size={36} className="shrink-0 drop-shadow-xs" />
            <div>
              <p className="text-xs font-bold text-[#006077]">
                Panel del Coordinador de Prácticas • Super Administrador de Rúbricas
              </p>
              <p className="text-[11px] text-[#007b99]">
                Puede crear nuevas rúbricas para todos los productos de prácticas, ajustar los descriptores, niveles de desempeño, escalas de valoración y porcentajes.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={() => setShowImportModal(true)}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white hover:bg-slate-50 text-[#007b99] border border-[#007b99]/40 text-xs font-bold shadow-xs transition-colors cursor-pointer"
              title="Importar criterios y ponderaciones desde un archivo Excel, Word o PDF"
            >
              <UploadCloud className="w-4 h-4 text-[#007b99]" />
              <span>Importar desde Archivo (Excel / Word / PDF)</span>
            </button>
            <button
              onClick={() => setShowCreateModal(true)}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#007b99] hover:bg-[#006077] text-white text-xs font-bold shadow-xs transition-colors cursor-pointer"
            >
              <FilePlus className="w-4 h-4" />
              <span>+ Nueva Rúbrica de Producto</span>
            </button>
          </div>
        </div>
      )}

      {/* Top Header: Rubric Selector & Global Actions */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 font-bold border border-slate-300">
              {currentRubric.code}
            </span>
            <span className="text-xs px-2.5 py-0.5 rounded-full bg-[#e6f4f7] text-[#007b99] font-bold border border-[#007b99]/30">
              Semestre {currentRubric.semester}
            </span>
            <span className="text-xs px-2.5 py-0.5 rounded-full bg-[#fef5e6] text-[#f39200] font-bold border border-[#f39200]/40">
              {currentRubric.criteria.length} Criterios
            </span>
            {isReplicatedRubric && (
              <span className="text-xs px-2.5 py-0.5 rounded-full bg-violet-50 text-violet-800 font-bold border border-violet-300" title="Esta rúbrica fue replicada desde un período anterior. Use la edición rápida para ajustes menores.">
                Replicada de período anterior
              </span>
            )}
          </div>
          <h1 className="text-lg sm:text-xl font-bold text-slate-900">
            {currentRubric.name}
          </h1>
          <p className="text-xs text-[#848585] max-w-2xl">
            {currentRubric.description}
          </p>
        </div>

        {/* Rubric Selector Dropdown + Save Button */}
        <div className="flex items-center gap-2.5 flex-wrap">
          <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5">
            <BookOpen className="w-4 h-4 text-[#007b99] shrink-0" />
            <span className="text-xs font-semibold text-slate-600">Rúbrica:</span>
            <select
              value={currentRubric.id}
              onChange={(e) => {
                const nextId = e.target.value;
                onSelectRubricId(nextId);
                const chosen = localRubrics.find((r) => r.id === nextId);
                if (chosen && chosen.criteria.length > 0) {
                  setSelectedCritId(chosen.criteria[0].id);
                }
              }}
              className="text-xs font-bold text-slate-900 bg-transparent border-none focus:ring-0 cursor-pointer pr-4"
            >
              {localRubrics.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.name} ({r.code})
                </option>
              ))}
            </select>
          </div>

          {!isReadOnly && (
            <button
              onClick={handleSaveAll}
              disabled={!isWeightValid}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold shadow-xs transition-all cursor-pointer ${
                isWeightValid
                  ? 'bg-[#007b99] hover:bg-[#006077] text-white'
                  : 'bg-slate-300 text-slate-500 cursor-not-allowed'
              }`}
            >
              <Save className="w-4 h-4" />
              <span>Guardar Cambios</span>
            </button>
          )}
        </div>
      </div>

      {/* Save Success Alert */}
      {saveSuccess && (
        <div className="bg-[#e6f4f7] border border-[#007b99]/40 text-[#006077] p-3.5 rounded-xl flex items-center gap-2.5 text-xs font-bold shadow-xs animate-in fade-in">
          <CheckCircle2 className="w-4 h-4 text-[#007b99] shrink-0" />
          <span>Cambios en la rúbrica institucional guardados exitosamente y registrados en el log de auditoría.</span>
        </div>
      )}

      {/* Navigation Sub-Tabs: Criterios y Descriptores vs Escala de Valoración */}
      <div className="flex items-center justify-between border-b border-slate-200 pb-2 gap-4 flex-wrap">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setEditorSubTab('CRITERIA')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              editorSubTab === 'CRITERIA'
                ? 'bg-[#007b99] text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Sliders className="w-4 h-4" />
            <span>Criterios, Ponderación y Descriptores ({currentRubric.criteria.length})</span>
          </button>

          <button
            onClick={() => setEditorSubTab('SCALE')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              editorSubTab === 'SCALE'
                ? 'bg-[#007b99] text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Scale className="w-4 h-4" />
            <span>Escala de Valoración y Niveles de Desempeño ({currentScaleLevels.length})</span>
          </button>
        </div>

        {editorSubTab === 'CRITERIA' && (
          <div className="flex items-center gap-2 flex-wrap">
            {!isReadOnly && (
              <button
                onClick={() => setQuickEditMode((v) => !v)}
                className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                  quickEditMode
                    ? 'bg-[#007b99] text-white border-[#007b99] shadow-xs'
                    : 'bg-white text-[#007b99] border-[#007b99]/40 hover:bg-[#e6f4f7]/60'
                }`}
                title={quickEditMode ? 'Volver a la edición detallada por criterio' : 'Ajustar ponderaciones y redacción de todos los criterios en una sola tabla'}
              >
                <Zap className="w-4 h-4" />
                <span>{quickEditMode ? 'Volver a edición detallada' : 'Edición rápida'}</span>
              </button>
            )}
            <span className="text-xs font-medium text-slate-600">Ponderación Total:</span>
            <span
              className={`text-xs font-bold px-2.5 py-1 rounded-full border ${
                isWeightValid
                  ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                  : 'bg-rose-100 text-rose-800 border-rose-300'
              }`}
            >
              {totalWeight}% / 100% {isWeightValid ? '✓ Correcto' : '⚠ Requiere 100%'}
            </span>
          </div>
        )}
      </div>

      {/* TAB 1b: EDICIÓN RÁPIDA — tabla en caliente de ponderaciones y redacción menor */}
      {editorSubTab === 'CRITERIA' && quickEditMode && !isReadOnly && (
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
          <div className="border-b border-slate-200 pb-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Zap className="w-4 h-4 text-[#f39200]" />
                <span>Edición rápida en caliente ({currentRubric.criteria.length} criterios)</span>
              </h2>
              <p className="text-xs text-[#848585] mt-0.5">
                Ajuste ponderaciones y redacción menor sin abrir cada criterio. Los descriptores por nivel se editan en la vista detallada.
              </p>
            </div>
            <button
              onClick={handleBalanceWeights}
              className="px-3.5 py-2 rounded-xl bg-white hover:bg-slate-50 text-[#007b99] border border-[#007b99]/40 text-xs font-bold transition-colors cursor-pointer whitespace-nowrap"
              title="Reparte el 100% en partes iguales entre todos los criterios"
            >
              Balancear al 100%
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead className="bg-slate-50 text-slate-700 border-b border-slate-200">
                <tr>
                  <th className="p-3 font-bold w-10">#</th>
                  <th className="p-3 font-bold">Nombre corto (matriz)</th>
                  <th className="p-3 font-bold">Componente</th>
                  <th className="p-3 font-bold text-center w-44">Ponderación</th>
                  <th className="p-3 font-bold w-28"><span className="sr-only">Acciones</span></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {currentRubric.criteria.map((c, idx) => (
                  <tr key={c.id} className="hover:bg-slate-50/60 transition-colors">
                    <td className="p-3 font-bold text-slate-500">{idx + 1}</td>
                    <td className="p-3">
                      <input
                        type="text"
                        value={c.shortName}
                        onChange={(e) => handleQuickUpdateCriterion(c.id, 'shortName', e.target.value)}
                        className="w-full text-xs p-2 rounded-lg border border-slate-200 focus:ring-2 focus:ring-[#007b99] font-semibold"
                      />
                    </td>
                    <td className="p-3">
                      <input
                        type="text"
                        value={c.component}
                        onChange={(e) => handleQuickUpdateCriterion(c.id, 'component', e.target.value)}
                        className="w-full text-xs p-2 rounded-lg border border-slate-200 focus:ring-2 focus:ring-[#007b99]"
                      />
                    </td>
                    <td className="p-3">
                      <div className="flex items-center justify-center gap-1.5">
                        <button
                          onClick={() => handleQuickUpdateCriterion(c.id, 'weightPercent', Math.max(0, (c.weightPercent || 0) - 1))}
                          className="w-7 h-7 rounded-lg border border-slate-200 text-slate-600 font-bold hover:bg-slate-100 transition-colors cursor-pointer"
                          title="Reducir 1%"
                        >
                          −
                        </button>
                        <div className="relative w-20">
                          <input
                            type="number"
                            min="0"
                            max="100"
                            value={c.weightPercent}
                            onChange={(e) => handleQuickUpdateCriterion(c.id, 'weightPercent', Number(e.target.value) || 0)}
                            className="w-full text-xs p-2 rounded-lg border border-slate-200 focus:ring-2 focus:ring-[#007b99] text-center font-bold"
                          />
                        </div>
                        <button
                          onClick={() => handleQuickUpdateCriterion(c.id, 'weightPercent', Math.min(100, (c.weightPercent || 0) + 1))}
                          className="w-7 h-7 rounded-lg border border-slate-200 text-slate-600 font-bold hover:bg-slate-100 transition-colors cursor-pointer"
                          title="Aumentar 1%"
                        >
                          +
                        </button>
                      </div>
                    </td>
                    <td className="p-3">
                      <button
                        onClick={() => {
                          setSelectedCritId(c.id);
                          setQuickEditMode(false);
                        }}
                        className="text-[11px] font-bold text-[#007b99] hover:text-[#006077] hover:underline cursor-pointer whitespace-nowrap"
                        title="Abrir este criterio en la vista detallada para editar descriptores"
                      >
                        Descriptores →
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot className="bg-slate-50 border-t border-slate-200">
                <tr>
                  <td colSpan={3} className="p-3 text-xs font-bold text-slate-700 text-right">
                    Total ponderado:
                  </td>
                  <td className="p-3 text-center">
                    <span
                      className={`text-xs font-bold px-2.5 py-1 rounded-full border ${
                        isWeightValid
                          ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                          : 'bg-rose-100 text-rose-800 border-rose-300'
                      }`}
                    >
                      {totalWeight}% / 100%
                    </span>
                  </td>
                  <td />
                </tr>
              </tfoot>
            </table>
          </div>

          {!isWeightValid && (
            <div className="bg-rose-50 border border-rose-200 text-rose-800 p-3 rounded-xl flex items-center gap-2 text-xs font-semibold">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>La suma debe ser exactamente 100% para guardar. Use los controles ± o pulse "Balancear al 100%".</span>
            </div>
          )}

          <div className="flex justify-end pt-1">
            <button
              onClick={handleSaveQuickEdits}
              disabled={!isWeightValid}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold shadow-xs transition-all cursor-pointer ${
                isWeightValid
                  ? 'bg-[#007b99] hover:bg-[#006077] text-white'
                  : 'bg-slate-300 text-slate-500 cursor-not-allowed'
              }`}
            >
              <Save className="w-4 h-4" />
              <span>Guardar edición rápida</span>
            </button>
          </div>
        </div>
      )}

      {/* TAB 1: CRITERIOS, PONDERACIÓN Y DESCRIPTORES */}
      {editorSubTab === 'CRITERIA' && !quickEditMode && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column: Criteria List (4 cols) */}
          <div className="lg:col-span-4 bg-white rounded-2xl border border-slate-200 p-4 shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-700">
                Lista de Criterios ({currentRubric.criteria.length})
              </span>
              {!isReadOnly && (
                <button
                  onClick={handleAddCriterion}
                  className="flex items-center gap-1 text-xs text-[#007b99] hover:text-[#006077] font-bold cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>+ Agregar Criterio</span>
                </button>
              )}
            </div>

            <div className="space-y-2 max-h-[650px] overflow-y-auto pr-1">
              {currentRubric.criteria.map((c, idx) => {
                const isSelected = c.id === selectedCritId;
                return (
                  <div
                    key={c.id}
                    onClick={() => setSelectedCritId(c.id)}
                    className={`p-3 rounded-xl border text-left cursor-pointer transition-all ${
                      isSelected
                        ? 'border-[#007b99] bg-[#e6f4f7]/70 shadow-xs'
                        : 'border-slate-200 hover:border-slate-300 bg-white hover:bg-slate-50/50'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] uppercase font-bold text-[#848585]">
                        Criterio #{idx + 1} • {c.component}
                      </span>
                      <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-800 border border-slate-200">
                        {c.weightPercent}%
                      </span>
                    </div>
                    <p className={`text-xs font-bold mt-1 line-clamp-2 ${isSelected ? 'text-[#006077]' : 'text-slate-800'}`}>
                      {c.name}
                    </p>
                    <p className="text-[11px] text-[#848585] mt-0.5">
                      Alias: <span className="font-semibold text-slate-700">{c.shortName}</span>
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right Column: Criterion Details & Descriptors Editor (8 cols) */}
          <div className="lg:col-span-8 bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-6">
            {currentCriterion ? (
              <>
                {/* Header info of selected criterion */}
                <div className="border-b border-slate-200 pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <span className="text-xs font-bold text-[#007b99] uppercase tracking-wider">
                      Edición de Criterio y Descriptores
                    </span>
                    <h2 className="text-base font-bold text-slate-900 mt-0.5">
                      {currentCriterion.name}
                    </h2>
                  </div>
                  {!isReadOnly && currentRubric.criteria.length > 1 && (
                    <button
                      onClick={() => handleDeleteCriterion(currentCriterion.id)}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold text-rose-700 hover:bg-rose-50 border border-rose-200 transition-colors cursor-pointer self-start"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Eliminar Criterio</span>
                    </button>
                  )}
                </div>

                {/* Criterion Meta Inputs */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1">
                      Componente / Categoría
                    </label>
                    <input
                      type="text"
                      disabled={isReadOnly}
                      value={currentCriterion.component}
                      onChange={(e) => handleUpdateCurrentField('component', e.target.value)}
                      className="w-full text-xs p-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-[#007b99] disabled:bg-slate-50 disabled:text-slate-600"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1">
                      Nombre Corto (Tabla / Matriz)
                    </label>
                    <input
                      type="text"
                      disabled={isReadOnly}
                      value={currentCriterion.shortName}
                      onChange={(e) => handleUpdateCurrentField('shortName', e.target.value)}
                      className="w-full text-xs p-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-[#007b99] disabled:bg-slate-50 disabled:text-slate-600"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1">
                      Ponderación (% de la nota)
                    </label>
                    <div className="relative">
                      <input
                        type="number"
                        min="1"
                        max="100"
                        disabled={isReadOnly}
                        value={currentCriterion.weightPercent}
                        onChange={(e) => handleUpdateCurrentField('weightPercent', Number(e.target.value) || 0)}
                        className="w-full text-xs p-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-[#007b99] pr-8 font-bold disabled:bg-slate-50 disabled:text-slate-600"
                      />
                      <span className="absolute right-3 top-2.5 text-xs text-slate-400 font-bold">%</span>
                    </div>
                  </div>

                  <div className="sm:col-span-3">
                    <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1">
                      Descripción Completa del Criterio
                    </label>
                    <input
                      type="text"
                      disabled={isReadOnly}
                      value={currentCriterion.name}
                      onChange={(e) => handleUpdateCurrentField('name', e.target.value)}
                      className="w-full text-xs p-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-[#007b99] disabled:bg-slate-50 disabled:text-slate-600"
                    />
                  </div>
                </div>

                {/* Descriptors by Performance Level */}
                <div className="space-y-3 pt-2">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800 flex items-center gap-1.5">
                      <Sparkles className="w-4 h-4 text-[#007b99]" />
                      <span>Descriptores Cualitativos por Nivel de Desempeño</span>
                    </h3>
                    <span className="text-[11px] text-[#848585]">
                      {isReadOnly ? 'Solo lectura' : 'Edite la redacción oficial que se remitirá al estudiante'}
                    </span>
                  </div>

                  <div className="space-y-3">
                    {currentScaleLevels.map((lvl) => {
                      const descText = currentCriterion.descriptors[lvl.id] || '';
                      return (
                        <div
                          key={lvl.id}
                          className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/50 hover:bg-slate-50 transition-colors space-y-1.5"
                        >
                          <div className="flex items-center justify-between gap-2 flex-wrap">
                            <div className="flex items-center gap-2">
                              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${lvl.bgColor} ${lvl.color}`}>
                                {lvl.label}
                              </span>
                              <span className="text-xs font-bold text-slate-800">
                                Rango: {lvl.scoreRange} ({lvl.points} pts)
                              </span>
                            </div>
                            <span className="text-[11px] text-[#848585] font-semibold">
                              Nota nominal: {lvl.nominalScore.toFixed(1)}
                            </span>
                          </div>

                          <textarea
                            disabled={isReadOnly}
                            rows={2}
                            value={descText}
                            onChange={(e) => handleUpdateDescriptor(lvl.id, e.target.value)}
                            placeholder={`Especifique el descriptor cualitativo para el nivel ${lvl.label}...`}
                            className="w-full text-xs p-2.5 rounded-lg border border-slate-200 bg-white focus:ring-2 focus:ring-[#007b99] leading-relaxed text-slate-800 disabled:bg-slate-100 disabled:text-slate-600"
                          />
                        </div>
                      );
                    })}
                  </div>
                </div>
              </>
            ) : (
              <div className="text-center py-12 text-slate-400 text-xs">
                Seleccione un criterio de la lista izquierda para editarlo.
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: ESCALA DE VALORACIÓN Y NIVELES DE DESEMPEÑO */}
      {editorSubTab === 'SCALE' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-5">
          <div className="border-b border-slate-200 pb-4">
            <h2 className="text-sm sm:text-base font-bold text-slate-900 flex items-center gap-2">
              <Scale className="w-5 h-5 text-[#007b99]" />
              <span>Ajuste de la Escala de Valoración y Niveles de Desempeño</span>
            </h2>
            <p className="text-xs text-[#848585] mt-0.5">
              El Coordinador de Prácticas puede configurar las etiquetas, rangos de notas y puntos correspondientes a cada nivel de desempeño institucional para la rúbrica seleccionada.
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead className="bg-slate-50 text-slate-700 border-b border-slate-200">
                <tr>
                  <th className="p-3 font-bold">Nivel de Desempeño</th>
                  <th className="p-3 font-bold">Etiqueta Oficial</th>
                  <th className="p-3 font-bold text-center">Rango de Calificación</th>
                  <th className="p-3 font-bold text-center">Nota Nominal (0.0 - 5.0)</th>
                  <th className="p-3 font-bold text-center">Puntos Asignados</th>
                  <th className="p-3 font-bold">Etiqueta Breve</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {currentScaleLevels.map((lvl) => (
                  <tr key={lvl.id} className="hover:bg-slate-50/60 transition-colors">
                    <td className="p-3">
                      <span className={`text-[11px] font-bold px-2.5 py-1 rounded-full border ${lvl.bgColor} ${lvl.color}`}>
                        {lvl.shortLabel}
                      </span>
                    </td>

                    <td className="p-3">
                      <input
                        type="text"
                        disabled={isReadOnly}
                        value={lvl.label}
                        onChange={(e) => handleUpdateScaleLevel(lvl.id, 'label', e.target.value)}
                        className="w-full text-xs p-1.5 rounded-lg border border-slate-200 focus:ring-2 focus:ring-[#007b99] font-semibold disabled:bg-slate-100"
                      />
                    </td>

                    <td className="p-3 text-center">
                      <input
                        type="text"
                        disabled={isReadOnly}
                        value={lvl.scoreRange}
                        onChange={(e) => handleUpdateScaleLevel(lvl.id, 'scoreRange', e.target.value)}
                        className="w-24 text-xs p-1.5 rounded-lg border border-slate-200 focus:ring-2 focus:ring-[#007b99] text-center font-bold disabled:bg-slate-100"
                      />
                    </td>

                    <td className="p-3 text-center">
                      <input
                        type="number"
                        step="0.1"
                        min="0"
                        max="5"
                        disabled={isReadOnly}
                        value={lvl.nominalScore}
                        onChange={(e) => handleUpdateScaleLevel(lvl.id, 'nominalScore', Number(e.target.value) || 0)}
                        className="w-20 text-xs p-1.5 rounded-lg border border-slate-200 focus:ring-2 focus:ring-[#007b99] text-center font-bold text-[#007b99] disabled:bg-slate-100"
                      />
                    </td>

                    <td className="p-3 text-center">
                      <input
                        type="number"
                        min="0"
                        max="100"
                        disabled={isReadOnly}
                        value={lvl.points}
                        onChange={(e) => handleUpdateScaleLevel(lvl.id, 'points', Number(e.target.value) || 0)}
                        className="w-20 text-xs p-1.5 rounded-lg border border-slate-200 focus:ring-2 focus:ring-[#007b99] text-center font-bold disabled:bg-slate-100"
                      />
                    </td>

                    <td className="p-3">
                      <input
                        type="text"
                        disabled={isReadOnly}
                        value={lvl.shortLabel}
                        onChange={(e) => handleUpdateScaleLevel(lvl.id, 'shortLabel', e.target.value)}
                        className="w-full text-xs p-1.5 rounded-lg border border-slate-200 focus:ring-2 focus:ring-[#007b99] disabled:bg-slate-100"
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {!isReadOnly && (
            <div className="flex justify-end pt-3">
              <button
                onClick={handleSaveAll}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#007b99] hover:bg-[#006077] text-white text-xs font-bold shadow-xs transition-colors cursor-pointer"
              >
                <Save className="w-4 h-4" />
                <span>Guardar Ajustes de Escala y Niveles</span>
              </button>
            </div>
          )}
        </div>
      )}

      {/* MODAL: CREAR NUEVA RÚBRICA DE PRODUCTO DE PRÁCTICA */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-lg w-full p-6 space-y-4 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-[#007b99] text-white flex items-center justify-center">
                  <FilePlus className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">Crear Nueva Rúbrica de Práctica</h3>
                  <p className="text-[11px] text-[#848585]">Rúbrica de prácticas • Configuración</p>
                </div>
              </div>
              <button
                onClick={() => setShowCreateModal(false)}
                className="p-1 rounded-lg text-slate-400 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Nombre de la Rúbrica *
                </label>
                <input
                  type="text"
                  value={newRubricForm.name}
                  onChange={(e) => setNewRubricForm({ ...newRubricForm, name: e.target.value })}
                  placeholder="Ej. Rúbrica: Informe de Avance Metodológico"
                  className="w-full p-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-[#007b99] font-medium"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Producto de Prácticas Evaluado *
                </label>
                <input
                  type="text"
                  value={newRubricForm.productName}
                  onChange={(e) => setNewRubricForm({ ...newRubricForm, productName: e.target.value })}
                  placeholder="Ej. Informe de Avance II / Propuesta de Intervención"
                  className="w-full p-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-[#007b99] font-medium"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Código Institucional
                  </label>
                  <input
                    type="text"
                    value={newRubricForm.code}
                    onChange={(e) => setNewRubricForm({ ...newRubricForm, code: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-[#007b99] uppercase font-bold text-[#007b99]"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Período / Semestre
                  </label>
                  <input
                    type="text"
                    value={newRubricForm.semester}
                    onChange={(e) => setNewRubricForm({ ...newRubricForm, semester: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-[#007b99] font-medium"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Descripción o Propósito Evaluativo
                </label>
                <textarea
                  rows={2}
                  value={newRubricForm.description}
                  onChange={(e) => setNewRubricForm({ ...newRubricForm, description: e.target.value })}
                  placeholder="Describa el alcance de este producto en el proceso formativo del practicante..."
                  className="w-full p-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-[#007b99]"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Estructura Inicial de Criterios
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <label className="flex items-center gap-2 p-2.5 rounded-xl border border-slate-200 bg-slate-50 cursor-pointer text-slate-800">
                    <input
                      type="radio"
                      name="templateMode"
                      checked={newRubricForm.templateMode === 'CLONE_CURRENT'}
                      onChange={() => setNewRubricForm({ ...newRubricForm, templateMode: 'CLONE_CURRENT' })}
                      className="text-[#007b99] focus:ring-[#007b99]"
                    />
                    <span className="font-semibold text-[11px]">Duplicar criterios de rúbrica activa</span>
                  </label>

                  <label className="flex items-center gap-2 p-2.5 rounded-xl border border-slate-200 bg-slate-50 cursor-pointer text-slate-800">
                    <input
                      type="radio"
                      name="templateMode"
                      checked={newRubricForm.templateMode === 'BLANK'}
                      onChange={() => setNewRubricForm({ ...newRubricForm, templateMode: 'BLANK' })}
                      className="text-[#007b99] focus:ring-[#007b99]"
                    />
                    <span className="font-semibold text-[11px]">Plantilla estándar (3 criterios)</span>
                  </label>
                </div>
              </div>

              <div className="p-3 bg-[#e6f4f7]/40 border border-[#007b99]/30 rounded-xl flex items-center justify-between">
                <div>
                  <span className="text-xs font-bold text-slate-900 block">
                    ¿Prefiere crear la rúbrica desde un documento existente?
                  </span>
                  <span className="text-[11px] text-slate-500">
                    Puede cargar directamente un archivo Excel, Word o PDF.
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setShowCreateModal(false);
                    setShowImportModal(true);
                  }}
                  className="px-3 py-1.5 rounded-lg bg-[#007b99] text-white text-xs font-bold hover:bg-[#006077] transition-colors cursor-pointer shrink-0"
                >
                  Subir Archivo
                </button>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-200">
              <button
                onClick={() => setShowCreateModal(false)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 cursor-pointer"
              >
                Cancelar
              </button>
              <button
                onClick={handleCreateNewRubric}
                className="px-4 py-2 rounded-xl bg-[#007b99] hover:bg-[#006077] text-white text-xs font-bold shadow-xs cursor-pointer"
              >
                Crear Rúbrica y Comenzar Edición
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal to Import Rubric from Excel, Word or PDF */}
      <RubricFileImportModal
        isOpen={showImportModal}
        onClose={() => setShowImportModal(false)}
        onImportRubric={handleImportRubric}
        activeSemester={activeSemester}
        availableSemesters={availableSemesters}
      />
    </div>
  );
};
