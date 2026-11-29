import {
  PracticeLevel,
  PracticeRubric,
  RubricCriterion,
  ScaleLevel,
  ScaleLevelId,
  Student,
  StudentGrade
} from '../types';
import { SCALE_LEVELS } from '../data/rubricData';
import {
  calculateProductScore,
  getPerformanceLevelByScore,
  getScaleLevelById
} from './gradeCalculations';

export interface LearningOutcomesFilters {
  semester: string;
  practiceLevel: 'ALL' | PracticeLevel;
  agency: string;
  teacherId: string;
}

export type OutcomeComponentType = 'PROYECTO' | 'INFORME_FINAL';

export type OutcomeComplianceStatus =
  | 'FORTALEZA'
  | 'CUMPLIMIENTO'
  | 'ALERTA'
  | 'BRECHA'
  | 'SIN_DATOS';

export interface CriterionOutcomeMetric {
  criterionId: string;
  criterionName: string;
  shortName: string;
  component: string;
  rubricType: OutcomeComponentType;
  rubricName: string;
  weightPercent: number;
  averageScore: number;
  gradedCount: number;
  complianceRate: number; // % >= 3.0
  excellenceRate: number; // % >= 4.0
  status: OutcomeComplianceStatus;
  levelCounts: Record<ScaleLevelId, number>;
}

export interface ScaleDistributionItem {
  level: ScaleLevel;
  projectCount: number;
  finalReportCount: number;
  totalCount: number;
  projectPercent: number;
  finalReportPercent: number;
}

export interface LearningOutcomesAnalytics {
  filters: LearningOutcomesFilters;
  projectRubric: PracticeRubric | null;
  finalReportRubric: PracticeRubric | null;
  totalFilteredStudents: number;
  totalEvaluatedStudents: number;
  evaluatedProjectCount: number;
  evaluatedFinalCount: number;
  projectAverage: number;
  finalReportAverage: number;
  combinedAverage: number;
  approvalRate: number;
  approvedStudentsCount: number;
  projectCriteriaMetrics: CriterionOutcomeMetric[];
  finalReportCriteriaMetrics: CriterionOutcomeMetric[];
  allCriteriaMetrics: CriterionOutcomeMetric[];
  topStrengths: CriterionOutcomeMetric[];
  topGaps: CriterionOutcomeMetric[];
  scaleDistribution: ScaleDistributionItem[];
}

function findRubricForComponent(
  rubrics: PracticeRubric[],
  type: OutcomeComponentType,
  semester: string
): PracticeRubric | null {
  if (!rubrics || rubrics.length === 0) return null;

  const matchesType = (r: PracticeRubric) => {
    const id = (r?.id || '').toLowerCase();
    const code = (r?.code || '').toLowerCase();
    const name = `${r?.name || ''} ${r?.productName || ''}`.toLowerCase();

    if (type === 'PROYECTO') {
      return id === 'rub-1' || code.includes('proy') || name.includes('proyecto');
    }
    return (
      id === 'rub-4' ||
      code.includes('final') ||
      name.includes('informe final') ||
      name.includes('sustentación')
    );
  };

  if (semester && semester !== 'ALL') {
    const semesterMatch = rubrics.find(
      (r) => matchesType(r) && (r?.semester || '2026-2') === semester
    );
    if (semesterMatch) return semesterMatch;
  }

  const anyMatch = rubrics.find((r) => matchesType(r));
  if (anyMatch) return anyMatch;

  return type === 'PROYECTO' ? rubrics[0] || null : null;
}

function getCriterionStatus(avg: number, gradedCount: number): OutcomeComplianceStatus {
  if (gradedCount === 0) return 'SIN_DATOS';
  if (avg >= 4.2) return 'FORTALEZA';
  if (avg >= 3.5) return 'CUMPLIMIENTO';
  if (avg >= 3.0) return 'ALERTA';
  return 'BRECHA';
}

function computeCriteriaMetrics(
  rubric: PracticeRubric | null,
  rubricType: OutcomeComponentType,
  students: Student[],
  grades: Record<string, StudentGrade>
): CriterionOutcomeMetric[] {
  if (!rubric || !Array.isArray(rubric.criteria)) return [];

  const rubricLabel =
    rubricType === 'PROYECTO' ? 'Proyecto de Práctica' : 'Informe Final';

  return rubric.criteria.map((crit: RubricCriterion) => {
    let sum = 0;
    let gradedCount = 0;
    let approvedCount = 0;
    let excellentCount = 0;

    const levelCounts: Record<ScaleLevelId, number> = {
      UNGRADED: 0,
      EXCELLENT: 0,
      OUTSTANDING: 0,
      GOOD: 0,
      ACCEPTABLE: 0,
      INSUFFICIENT: 0,
      DEFICIENT: 0,
      VERY_DEFICIENT: 0,
      FAIL: 0
    };

    students.forEach((student) => {
      const levelId = grades?.[student.id]?.evaluations?.[crit.id];
      if (levelId && levelId !== 'UNGRADED') {
        const scale = getScaleLevelById(levelId);
        gradedCount += 1;
        sum += scale.nominalScore;
        levelCounts[levelId] = (levelCounts[levelId] || 0) + 1;
        if (scale.nominalScore >= 3.0) approvedCount += 1;
        if (scale.nominalScore >= 4.0) excellentCount += 1;
      } else {
        levelCounts.UNGRADED += 1;
      }
    });

    const averageScore =
      gradedCount > 0 ? Number((sum / gradedCount).toFixed(2)) : 0;
    const complianceRate =
      gradedCount > 0 ? Math.round((approvedCount / gradedCount) * 100) : 0;
    const excellenceRate =
      gradedCount > 0 ? Math.round((excellentCount / gradedCount) * 100) : 0;

    return {
      criterionId: crit.id,
      criterionName: crit.name,
      shortName: crit.shortName || crit.name,
      component: crit.component || rubricLabel,
      rubricType,
      rubricName: rubric.productName || rubric.name || rubricLabel,
      weightPercent: crit.weightPercent || 0,
      averageScore,
      gradedCount,
      complianceRate,
      excellenceRate,
      status: getCriterionStatus(averageScore, gradedCount),
      levelCounts
    };
  });
}

export function computeLearningOutcomesAnalytics(
  students: Student[],
  practiceRubrics: PracticeRubric[],
  grades: Record<string, StudentGrade>,
  filters: LearningOutcomesFilters
): LearningOutcomesAnalytics {
  const safeStudents = Array.isArray(students) ? students : [];
  const filteredStudents = safeStudents.filter((student) => {
    const studentSemester = student?.semester || '2026-2';
    const studentLevel = student?.practiceLevel || 'Nivel 1';
    const studentAgency = student?.agency || '';
    const studentTeacherId = student?.assignedTeacherId || '';

    if (filters.semester !== 'ALL' && studentSemester !== filters.semester) {
      return false;
    }
    if (
      filters.practiceLevel !== 'ALL' &&
      studentLevel !== filters.practiceLevel
    ) {
      return false;
    }
    if (filters.agency !== 'ALL' && studentAgency !== filters.agency) {
      return false;
    }
    if (filters.teacherId !== 'ALL' && studentTeacherId !== filters.teacherId) {
      return false;
    }
    return true;
  });

  const projectRubric = findRubricForComponent(
    practiceRubrics,
    'PROYECTO',
    filters.semester
  );
  const finalReportRubric = findRubricForComponent(
    practiceRubrics,
    'INFORME_FINAL',
    filters.semester
  );

  let projectSum = 0;
  let evaluatedProjectCount = 0;
  let finalSum = 0;
  let evaluatedFinalCount = 0;
  let totalEvaluatedStudents = 0;
  let approvedStudentsCount = 0;

  const projectScaleMap: Record<string, number> = {};
  const finalScaleMap: Record<string, number> = {};
  SCALE_LEVELS.forEach((lvl) => {
    projectScaleMap[lvl.id] = 0;
    finalScaleMap[lvl.id] = 0;
  });

  filteredStudents.forEach((student) => {
    const gradeEntry = grades?.[student.id];
    const projRes = projectRubric
      ? calculateProductScore(projectRubric, gradeEntry, 100)
      : null;
    const finalRes = finalReportRubric
      ? calculateProductScore(finalReportRubric, gradeEntry, 100)
      : null;

    const hasProj = Boolean(projRes && projRes.gradedCriteriaCount > 0);
    const hasFinal = Boolean(finalRes && finalRes.gradedCriteriaCount > 0);

    if (hasProj && projRes) {
      evaluatedProjectCount += 1;
      projectSum += projRes.score;
      const lvl = getPerformanceLevelByScore(projRes.score);
      projectScaleMap[lvl.id] = (projectScaleMap[lvl.id] || 0) + 1;
    }

    if (hasFinal && finalRes) {
      evaluatedFinalCount += 1;
      finalSum += finalRes.score;
      const lvl = getPerformanceLevelByScore(finalRes.score);
      finalScaleMap[lvl.id] = (finalScaleMap[lvl.id] || 0) + 1;
    }

    if (hasProj || hasFinal) {
      totalEvaluatedStudents += 1;
      const parts: number[] = [];
      if (hasProj && projRes) parts.push(projRes.score);
      if (hasFinal && finalRes) parts.push(finalRes.score);
      const studentAvg = parts.reduce((acc, v) => acc + v, 0) / parts.length;
      if (studentAvg >= 3.0) {
        approvedStudentsCount += 1;
      }
    }
  });

  const projectAverage =
    evaluatedProjectCount > 0
      ? Number((projectSum / evaluatedProjectCount).toFixed(2))
      : 0;
  const finalReportAverage =
    evaluatedFinalCount > 0
      ? Number((finalSum / evaluatedFinalCount).toFixed(2))
      : 0;

  const activeAverages: number[] = [];
  if (evaluatedProjectCount > 0) activeAverages.push(projectAverage);
  if (evaluatedFinalCount > 0) activeAverages.push(finalReportAverage);
  const combinedAverage =
    activeAverages.length > 0
      ? Number(
          (
            activeAverages.reduce((acc, v) => acc + v, 0) / activeAverages.length
          ).toFixed(2)
        )
      : 0;

  const approvalRate =
    totalEvaluatedStudents > 0
      ? Math.round((approvedStudentsCount / totalEvaluatedStudents) * 100)
      : 0;

  const projectCriteriaMetrics = computeCriteriaMetrics(
    projectRubric,
    'PROYECTO',
    filteredStudents,
    grades
  );
  const finalReportCriteriaMetrics = computeCriteriaMetrics(
    finalReportRubric,
    'INFORME_FINAL',
    filteredStudents,
    grades
  );

  const allCriteriaMetrics = [
    ...projectCriteriaMetrics,
    ...finalReportCriteriaMetrics
  ];

  const evaluatedCriteria = allCriteriaMetrics.filter((c) => c.gradedCount > 0);
  const topStrengths = [...evaluatedCriteria]
    .sort((a, b) => b.averageScore - a.averageScore)
    .slice(0, 3);
  const topGaps = [...evaluatedCriteria]
    .sort((a, b) => a.averageScore - b.averageScore)
    .slice(0, 3);

  const scaleDistribution: ScaleDistributionItem[] = SCALE_LEVELS.map(
    (level) => {
      const pCount = projectScaleMap[level.id] || 0;
      const fCount = finalScaleMap[level.id] || 0;
      return {
        level,
        projectCount: pCount,
        finalReportCount: fCount,
        totalCount: pCount + fCount,
        projectPercent:
          evaluatedProjectCount > 0
            ? Math.round((pCount / evaluatedProjectCount) * 100)
            : 0,
        finalReportPercent:
          evaluatedFinalCount > 0
            ? Math.round((fCount / evaluatedFinalCount) * 100)
            : 0
      };
    }
  );

  return {
    filters,
    projectRubric,
    finalReportRubric,
    totalFilteredStudents: filteredStudents.length,
    totalEvaluatedStudents,
    evaluatedProjectCount,
    evaluatedFinalCount,
    projectAverage,
    finalReportAverage,
    combinedAverage,
    approvalRate,
    approvedStudentsCount,
    projectCriteriaMetrics,
    finalReportCriteriaMetrics,
    allCriteriaMetrics,
    topStrengths,
    topGaps,
    scaleDistribution
  };
}
