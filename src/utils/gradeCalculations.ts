import { 
  RubricCriterion, 
  ScaleLevel, 
  ScaleLevelId, 
  Student, 
  StudentGrade,
  PracticeRubric,
  FinalSemesterRubricConfig
} from '../types';
import { SCALE_LEVELS } from '../data/rubricData';

export interface FinalSemesterProductResult {
  rubricId: string;
  productName: string;
  score: number; // 0.0 - 5.0
  weightPercent: number; // e.g. 20 (meaning 20%)
  weightedScore: number; // (score * weightPercent) / 100
  gradedCriteriaCount: number;
  totalCriteriaCount: number;
  isComplete: boolean;
  performanceLevel: ScaleLevel;
}

export interface FinalSemesterTransversalResult {
  criterionId: string;
  criterionName: string;
  shortName: string;
  component: string;
  weightPercent: number; // e.g. 25 (% of transversal block)
  overallWeightPercent: number; // (weightPercent * transversalWeightTotal) / 100
  levelId: ScaleLevelId;
  levelLabel: string;
  score: number; // nominalScore 0.0 - 5.0
  weightedScore: number; // (score * overallWeightPercent) / 100
  descriptorText: string;
  isGraded: boolean;
}

export interface CalculatedFinalSemesterResult {
  student: Student;
  products: FinalSemesterProductResult[];
  transversals: FinalSemesterTransversalResult[];
  productsWeightedSum: number; // sum of product weighted scores
  transversalWeightedSum: number; // sum of transversal weighted scores
  finalScore: number; // 0.0 - 5.0
  isApproved: boolean;
  performanceLevel: ScaleLevel;
  totalProductsCount: number;
  completedProductsCount: number;
  totalTransversalsCount: number;
  completedTransversalsCount: number;
  isComplete: boolean;
  comments: string;
}

export interface CalculatedStudentResult {
  student: Student;
  finalScore: number; // 0.0 - 5.0
  gradedCount: number;
  totalCriteria: number;
  isComplete: boolean;
  performanceLevel: ScaleLevel;
  criterionScores: {
    criterionId: string;
    criterionName: string;
    weight: number;
    levelId: ScaleLevelId;
    levelLabel: string;
    score: number;
    weightedScore: number;
  }[];
}

export function getScaleLevelById(levelId: ScaleLevelId | undefined): ScaleLevel {
  if (!levelId || levelId === 'UNGRADED') {
    return {
      id: 'UNGRADED',
      label: 'SIN CALIFICAR',
      shortLabel: 'Sin Calificar',
      scoreRange: '0.0',
      nominalScore: 0,
      points: 0,
      color: 'text-slate-500',
      bgColor: 'bg-slate-100 border-slate-200'
    };
  }
  return (
    SCALE_LEVELS.find((lvl) => lvl.id === levelId) || {
      id: 'UNGRADED',
      label: 'SIN CALIFICAR',
      shortLabel: 'Sin Calificar',
      scoreRange: '0.0',
      nominalScore: 0,
      points: 0,
      color: 'text-slate-500',
      bgColor: 'bg-slate-100 border-slate-200'
    }
  );
}

export function calculateStudentResult(
  student: Student,
  gradeEntry: StudentGrade | undefined,
  criteria: RubricCriterion[]
): CalculatedStudentResult {
  const evaluations = gradeEntry?.evaluations || {};
  let weightedSum = 0;
  let totalWeight = 0;
  let gradedCount = 0;

  const criterionScores = criteria.map((crit) => {
    const levelId = evaluations[crit.id] || 'UNGRADED';
    const scaleLevel = getScaleLevelById(levelId);
    const hasGrade = levelId !== 'UNGRADED';

    if (hasGrade) {
      gradedCount++;
      weightedSum += (scaleLevel.nominalScore * crit.weightPercent) / 100;
    }
    totalWeight += crit.weightPercent;

    return {
      criterionId: crit.id,
      criterionName: crit.name,
      weight: crit.weightPercent,
      levelId,
      levelLabel: scaleLevel.label,
      score: scaleLevel.nominalScore,
      weightedScore: (scaleLevel.nominalScore * crit.weightPercent) / 100
    };
  });

  const finalScore = Number(weightedSum.toFixed(2));
  const isComplete = gradedCount === criteria.length && criteria.length > 0;

  // Determine overall performance level based on score
  let performanceLevel: ScaleLevel = SCALE_LEVELS[SCALE_LEVELS.length - 1]; // Fallback Fail
  if (gradedCount === 0) {
    performanceLevel = getScaleLevelById('UNGRADED');
  } else if (finalScore >= 4.6) {
    performanceLevel = SCALE_LEVELS[0]; // EXCELLENT
  } else if (finalScore >= 4.0) {
    performanceLevel = SCALE_LEVELS[1]; // OUTSTANDING
  } else if (finalScore >= 3.5) {
    performanceLevel = SCALE_LEVELS[2]; // GOOD
  } else if (finalScore >= 3.0) {
    performanceLevel = SCALE_LEVELS[3]; // ACCEPTABLE
  } else if (finalScore >= 2.5) {
    performanceLevel = SCALE_LEVELS[4]; // INSUFFICIENT
  } else if (finalScore >= 2.0) {
    performanceLevel = SCALE_LEVELS[5]; // DEFICIENT
  } else if (finalScore >= 1.0) {
    performanceLevel = SCALE_LEVELS[6]; // VERY_DEFICIENT
  } else {
    performanceLevel = SCALE_LEVELS[7]; // FAIL
  }

  return {
    student,
    finalScore,
    gradedCount,
    totalCriteria: criteria.length,
    isComplete,
    performanceLevel,
    criterionScores
  };
}

export interface GroupStats {
  totalStudents: number;
  fullyEvaluatedCount: number;
  pendingCount: number;
  classAverage: number;
  highestGrade: number;
  lowestGrade: number;
  approvedCount: number; // >= 3.0
  reprovedCount: number; // < 3.0
  // Matrix matching the "RESULTADO GRUPAL" in the Excel sheet:
  // For each ScaleLevel (row), how many students got that level in each Criterion (column)
  matrixRows: {
    scaleLevel: ScaleLevel;
    countsByCriterion: Record<string, number>;
    totalInLevel: number;
  }[];
  criterionAverages: Record<string, number>;
}

export function computeGroupStats(
  students: Student[],
  grades: Record<string, StudentGrade>,
  criteria: RubricCriterion[]
): GroupStats {
  const studentResults = students.map((s) => calculateStudentResult(s, grades[s.id], criteria));

  const totalStudents = students.length;
  const fullyEvaluated = studentResults.filter((r) => r.isComplete);
  const gradedAny = studentResults.filter((r) => r.gradedCount > 0);

  const scores = gradedAny.map((r) => r.finalScore);
  const classAverage = scores.length > 0 ? Number((scores.reduce((a, b) => a + b, 0) / scores.length).toFixed(2)) : 0;
  const highestGrade = scores.length > 0 ? Math.max(...scores) : 0;
  const lowestGrade = scores.length > 0 ? Math.min(...scores) : 0;
  const approvedCount = studentResults.filter((r) => r.finalScore >= 3.0 && r.gradedCount > 0).length;
  const reprovedCount = studentResults.filter((r) => r.finalScore < 3.0 && r.gradedCount > 0).length;

  // Build the RESULTADO GRUPAL matrix matching Excel:
  // Rows: SIN CALIFICAR + 8 scale levels
  const allLevelsWithUngraded: ScaleLevel[] = [
    getScaleLevelById('UNGRADED'),
    ...SCALE_LEVELS
  ];

  const matrixRows = allLevelsWithUngraded.map((level) => {
    const countsByCriterion: Record<string, number> = {};
    let totalInLevel = 0;

    criteria.forEach((crit) => {
      let count = 0;
      students.forEach((s) => {
        const studentEval = grades[s.id]?.evaluations?.[crit.id] || 'UNGRADED';
        if (studentEval === level.id) {
          count++;
        }
      });
      countsByCriterion[crit.id] = count;
      totalInLevel += count;
    });

    return {
      scaleLevel: level,
      countsByCriterion,
      totalInLevel
    };
  });

  // Calculate average for each criterion
  const criterionAverages: Record<string, number> = {};
  criteria.forEach((crit) => {
    let sum = 0;
    let count = 0;
    students.forEach((s) => {
      const levelId = grades[s.id]?.evaluations?.[crit.id];
      if (levelId && levelId !== 'UNGRADED') {
        const lvl = getScaleLevelById(levelId);
        sum += lvl.nominalScore;
        count++;
      }
    });
    criterionAverages[crit.id] = count > 0 ? Number((sum / count).toFixed(2)) : 0;
  });

  return {
    totalStudents,
    fullyEvaluatedCount: fullyEvaluated.length,
    pendingCount: totalStudents - fullyEvaluated.length,
    classAverage,
    highestGrade,
    lowestGrade,
    approvedCount,
    reprovedCount,
    matrixRows,
    criterionAverages
  };
}

export function getPerformanceLevelByScore(score: number): ScaleLevel {
  if (score >= 4.6) return SCALE_LEVELS[0]; // EXCELLENT
  if (score >= 4.0) return SCALE_LEVELS[1]; // OUTSTANDING
  if (score >= 3.5) return SCALE_LEVELS[2]; // GOOD
  if (score >= 3.0) return SCALE_LEVELS[3]; // ACCEPTABLE
  if (score >= 2.5) return SCALE_LEVELS[4]; // INSUFFICIENT
  if (score >= 2.0) return SCALE_LEVELS[5]; // DEFICIENT
  if (score >= 1.0) return SCALE_LEVELS[6]; // VERY_DEFICIENT
  if (score > 0) return SCALE_LEVELS[7];    // FAIL
  return getScaleLevelById('UNGRADED');
}

/**
 * Calculates a student's score on an individual product rubric.
 */
export function calculateProductScore(
  rubric: PracticeRubric,
  gradeEntry?: StudentGrade,
  productWeightPercent: number = 20
): FinalSemesterProductResult {
  const evaluations = gradeEntry?.evaluations || {};
  let weightedSum = 0;
  let gradedCount = 0;

  rubric.criteria.forEach((crit) => {
    const levelId = evaluations[crit.id];
    if (levelId && levelId !== 'UNGRADED') {
      const lvl = getScaleLevelById(levelId);
      gradedCount++;
      weightedSum += (lvl.nominalScore * crit.weightPercent) / 100;
    }
  });

  const score = Number(weightedSum.toFixed(2));
  const isComplete = gradedCount === rubric.criteria.length && rubric.criteria.length > 0;
  const weightedScore = Number(((score * productWeightPercent) / 100).toFixed(2));
  const performanceLevel = gradedCount > 0 ? getPerformanceLevelByScore(score) : getScaleLevelById('UNGRADED');

  return {
    rubricId: rubric.id,
    productName: rubric.productName || rubric.name,
    score,
    weightPercent: productWeightPercent,
    weightedScore,
    gradedCriteriaCount: gradedCount,
    totalCriteriaCount: rubric.criteria.length,
    isComplete,
    performanceLevel
  };
}

/**
 * Calculates the consolidated final semester result for a student,
 * connecting the product rubrics and evaluating transversal processes.
 */
export function calculateFinalSemesterResult(
  student: Student,
  finalRubricConfig: FinalSemesterRubricConfig,
  allRubrics: PracticeRubric[],
  gradeEntry?: StudentGrade,
  customTransversalEvaluations?: Record<string, ScaleLevelId>,
  customFinalComments?: string
): CalculatedFinalSemesterResult {
  const evaluations = {
    ...(gradeEntry?.evaluations || {}),
    ...(customTransversalEvaluations || {})
  };

  // 1. Evaluate Connected Products
  let productsWeightedSum = 0;
  let completedProductsCount = 0;

  const products: FinalSemesterProductResult[] = finalRubricConfig.productWeights.map((pw) => {
    const rubric = allRubrics.find((r) => r.id === pw.rubricId);
    if (!rubric) {
      return {
        rubricId: pw.rubricId,
        productName: pw.productName,
        score: 0,
        weightPercent: pw.weightPercent,
        weightedScore: 0,
        gradedCriteriaCount: 0,
        totalCriteriaCount: 0,
        isComplete: false,
        performanceLevel: getScaleLevelById('UNGRADED')
      };
    }

    const prodResult = calculateProductScore(rubric, gradeEntry, pw.weightPercent);
    if (prodResult.isComplete) {
      completedProductsCount++;
    }
    productsWeightedSum += prodResult.weightedScore;
    return prodResult;
  });

  // 2. Evaluate Transversal Processes
  let transversalWeightedSum = 0;
  let completedTransversalsCount = 0;
  const transversalWeightTotal = finalRubricConfig.transversalWeightTotal || 20;

  const transversals: FinalSemesterTransversalResult[] = finalRubricConfig.transversalCriteria.map((crit) => {
    const levelId = (evaluations[crit.id] as ScaleLevelId) || 'UNGRADED';
    const isGraded = levelId !== 'UNGRADED';
    const scaleLvl = getScaleLevelById(levelId);
    const score = scaleLvl.nominalScore;
    
    // Overall weight of this criterion in the 100% final grade
    const overallWeightPercent = Number(((crit.weightPercent * transversalWeightTotal) / 100).toFixed(2));
    const weightedScore = Number(((score * overallWeightPercent) / 100).toFixed(2));

    if (isGraded) {
      completedTransversalsCount++;
      transversalWeightedSum += weightedScore;
    }

    const descriptorText = crit.descriptors?.[levelId] || 'Sin evaluación registrada para este descriptor transversal.';

    return {
      criterionId: crit.id,
      criterionName: crit.name,
      shortName: crit.shortName || crit.name,
      component: crit.component || 'Transversal',
      weightPercent: crit.weightPercent,
      overallWeightPercent,
      levelId,
      levelLabel: scaleLvl.label,
      score,
      weightedScore,
      descriptorText,
      isGraded
    };
  });

  // 3. Final Consolidated Score (0.0 to 5.0)
  const rawFinalScore = productsWeightedSum + transversalWeightedSum;
  const finalScore = Number(Math.min(5.0, Math.max(0.0, rawFinalScore)).toFixed(2));
  const isApproved = finalScore >= 3.0;
  const totalProductsCount = finalRubricConfig.productWeights.length;
  const totalTransversalsCount = finalRubricConfig.transversalCriteria.length;
  const isComplete = completedProductsCount === totalProductsCount && completedTransversalsCount === totalTransversalsCount;
  
  const hasAnyGrade = completedProductsCount > 0 || completedTransversalsCount > 0;
  const performanceLevel = hasAnyGrade ? getPerformanceLevelByScore(finalScore) : getScaleLevelById('UNGRADED');

  const comments = customFinalComments !== undefined 
    ? customFinalComments 
    : (gradeEntry?.teacherComments || '');

  return {
    student,
    products,
    transversals,
    productsWeightedSum: Number(productsWeightedSum.toFixed(2)),
    transversalWeightedSum: Number(transversalWeightedSum.toFixed(2)),
    finalScore,
    isApproved,
    performanceLevel,
    totalProductsCount,
    completedProductsCount,
    totalTransversalsCount,
    completedTransversalsCount,
    isComplete,
    comments
  };
}

export interface FinalSemesterGroupStats {
  totalStudents: number;
  completedStudentsCount: number;
  averageFinalScore: number;
  approvalRate: number; // percentage 0 - 100
  approvedCount: number;
  reprovedCount: number;
  highestScore: number;
  lowestScore: number;
  productAverages: Record<string, number>;
  transversalAverages: Record<string, number>;
}

export function computeFinalSemesterGroupStats(
  students: Student[],
  finalRubricConfig: FinalSemesterRubricConfig,
  allRubrics: PracticeRubric[],
  grades: Record<string, StudentGrade>
): FinalSemesterGroupStats {
  if (students.length === 0) {
    return {
      totalStudents: 0,
      completedStudentsCount: 0,
      averageFinalScore: 0,
      approvalRate: 0,
      approvedCount: 0,
      reprovedCount: 0,
      highestScore: 0,
      lowestScore: 0,
      productAverages: {},
      transversalAverages: {}
    };
  }

  let totalScoreSum = 0;
  let evaluatedCount = 0;
  let completedCount = 0;
  let approvedCount = 0;
  let reprovedCount = 0;
  let highestScore = 0;
  let lowestScore = 5.0;

  const productSums: Record<string, { sum: number; count: number }> = {};
  const transversalSums: Record<string, { sum: number; count: number }> = {};

  finalRubricConfig.productWeights.forEach((pw) => {
    productSums[pw.rubricId] = { sum: 0, count: 0 };
  });
  finalRubricConfig.transversalCriteria.forEach((crit) => {
    transversalSums[crit.id] = { sum: 0, count: 0 };
  });

  students.forEach((student) => {
    const res = calculateFinalSemesterResult(
      student,
      finalRubricConfig,
      allRubrics,
      grades[student.id]
    );

    if (res.completedProductsCount > 0 || res.completedTransversalsCount > 0) {
      evaluatedCount++;
      totalScoreSum += res.finalScore;

      if (res.finalScore > highestScore) highestScore = res.finalScore;
      if (res.finalScore < lowestScore) lowestScore = res.finalScore;

      if (res.isApproved) {
        approvedCount++;
      } else {
        reprovedCount++;
      }
    }

    if (res.isComplete) {
      completedCount++;
    }

    res.products.forEach((p) => {
      if (p.gradedCriteriaCount > 0) {
        if (!productSums[p.rubricId]) productSums[p.rubricId] = { sum: 0, count: 0 };
        productSums[p.rubricId].sum += p.score;
        productSums[p.rubricId].count++;
      }
    });

    res.transversals.forEach((t) => {
      if (t.isGraded) {
        if (!transversalSums[t.criterionId]) transversalSums[t.criterionId] = { sum: 0, count: 0 };
        transversalSums[t.criterionId].sum += t.score;
        transversalSums[t.criterionId].count++;
      }
    });
  });

  const averageFinalScore = evaluatedCount > 0 ? Number((totalScoreSum / evaluatedCount).toFixed(2)) : 0;
  const approvalRate = evaluatedCount > 0 ? Number(((approvedCount / evaluatedCount) * 100).toFixed(1)) : 0;

  const productAverages: Record<string, number> = {};
  Object.keys(productSums).forEach((rubId) => {
    const item = productSums[rubId];
    productAverages[rubId] = item.count > 0 ? Number((item.sum / item.count).toFixed(2)) : 0;
  });

  const transversalAverages: Record<string, number> = {};
  Object.keys(transversalSums).forEach((critId) => {
    const item = transversalSums[critId];
    transversalAverages[critId] = item.count > 0 ? Number((item.sum / item.count).toFixed(2)) : 0;
  });

  return {
    totalStudents: students.length,
    completedStudentsCount: completedCount,
    averageFinalScore,
    approvalRate,
    approvedCount,
    reprovedCount,
    highestScore: evaluatedCount > 0 ? highestScore : 0,
    lowestScore: evaluatedCount > 0 ? lowestScore : 0,
    productAverages,
    transversalAverages
  };
}
