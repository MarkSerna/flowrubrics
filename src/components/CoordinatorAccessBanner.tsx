import React from 'react';
import { Shield, Eye, ArrowLeft, GraduationCap, Users, UserCheck } from 'lucide-react';
import { TeacherUser, UserRole, Student } from '../types';

interface CoordinatorAccessBannerProps {
  currentTeacher?: TeacherUser;
  currentViewingRole?: UserRole;
  currentViewingName?: string;
  onResetToCoordinator?: () => void;
  onReturnToCoordinator?: () => void;
  onSwitchToUser?: (teacher: TeacherUser) => void;
  onSelectTeacher?: (teacher: TeacherUser) => void;
  allTeachers?: TeacherUser[];
  teachers?: TeacherUser[];
  allStudents?: Student[];
}

export const CoordinatorAccessBanner: React.FC<CoordinatorAccessBannerProps> = ({
  currentTeacher,
  currentViewingRole,
  currentViewingName,
  onResetToCoordinator,
  onReturnToCoordinator,
  onSwitchToUser,
  onSelectTeacher,
  allTeachers = [],
  teachers = []
}) => {
  const role = currentViewingRole || currentTeacher?.role || 'DOCENTE_EVALUADOR';
  const name = currentViewingName || currentTeacher?.name || 'Usuario';
  const returnHandler = onResetToCoordinator || onReturnToCoordinator;
  const switchHandler = onSwitchToUser || onSelectTeacher;
  const teacherList = allTeachers.length > 0 ? allTeachers : teachers;

  if (role === 'COORDINADOR') {
    return null;
  }

  const roleLabel = role === 'ESTUDIANTE' ? 'Estudiante / Practicante' : 'Docente Evaluador';

  return (
    <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-[#007b99] text-white px-4 py-2 text-xs shadow-md border-b border-slate-700">
      <div className="w-full mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-md bg-[#f39200] text-white flex items-center justify-center font-bold text-xs shadow-xs">
            👑
          </div>
          <div>
            <span className="font-bold tracking-wide text-amber-300">
              Sesión Maestra del Coordinador General:
            </span>{' '}
            <span className="text-slate-300">
              Supervisando vista activa como <strong className="text-white font-semibold">{name}</strong> ({roleLabel})
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {teacherList.length > 0 && switchHandler && (
            <select
              value={name}
              onChange={(e) => {
                const target = teacherList.find((t) => t.name === e.target.value);
                if (target) switchHandler(target);
              }}
              className="bg-slate-800 text-white text-[11px] rounded-md px-2 py-1 border border-slate-600 focus:outline-hidden"
              title="Cambiar a otro docente o perfil supervisado"
            >
              <option value="" disabled>Cambiar de perfil...</option>
              {teacherList.map((t) => (
                <option key={t.id} value={t.name}>
                  {t.name} ({t.role === 'COORDINADOR' ? 'Coordinador' : t.role === 'ESTUDIANTE' ? 'Estudiante' : 'Docente'})
                </option>
              ))}
            </select>
          )}

          {returnHandler && (
            <button
              onClick={returnHandler}
              className="flex items-center gap-1.5 px-3 py-1 rounded-lg bg-white/20 hover:bg-white/30 text-white font-bold transition-colors cursor-pointer text-xs"
              title="Regresar inmediatamente al panel principal de la Coordinación de Prácticas"
            >
              <GraduationCap className="w-3.5 h-3.5" />
              <span>Volver a Coordinación</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
