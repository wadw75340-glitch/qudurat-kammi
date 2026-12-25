import { SECTIONS } from '../data/sections';
import { formatPercentArabic, toArabicDigits, formatDateArabic } from './arabic';

/**
 * Evaluates a completed exam attempt against the provided questions.
 */
export function evaluateExamAttempt({ questions, answers, durationSeconds, timeLimitSeconds, modeLabel }) {
  const sectionMap = {};
  SECTIONS.forEach((s) => {
    sectionMap[s.id] = {
      sectionId: s.id,
      title: s.title,
      shortTitle: s.shortTitle,
      total: 0,
      correct: 0,
      wrong: 0,
      unanswered: 0,
    };
  });

  let correct = 0;
  let wrong = 0;
  let unanswered = 0;

  const details = questions.map((q) => {
    const chosen = answers[q.id];
    const isAnswered = chosen !== undefined && chosen !== null;
    const isCorrect = isAnswered && Number(chosen) === Number(q.correctIndex);

    if (!sectionMap[q.sectionId]) {
      sectionMap[q.sectionId] = {
        sectionId: q.sectionId,
        title: q.sectionId,
        shortTitle: q.sectionId,
        total: 0,
        correct: 0,
        wrong: 0,
        unanswered: 0,
      };
    }

    sectionMap[q.sectionId].total += 1;

    if (!isAnswered) {
      unanswered += 1;
      sectionMap[q.sectionId].unanswered += 1;
    } else if (isCorrect) {
      correct += 1;
      sectionMap[q.sectionId].correct += 1;
    } else {
      wrong += 1;
      sectionMap[q.sectionId].wrong += 1;
    }

    return {
      questionId: q.id,
      sectionId: q.sectionId,
      difficulty: q.difficulty,
      chosenIndex: isAnswered ? Number(chosen) : null,
      correctIndex: Number(q.correctIndex),
      isCorrect,
      isAnswered,
    };
  });

  const total = questions.length;
  const accuracy = total > 0 ? Math.round((correct / total) * 100) : 0;
  const safeDuration = Math.max(1, Math.min(durationSeconds || 1, timeLimitSeconds || durationSeconds || 1));
  const avgSecondsPerQuestion = total > 0 ? Math.round(safeDuration / total) : 0;

  const sectionBreakdown = Object.values(sectionMap)
    .filter((entry) => entry.total > 0)
    .map((entry) => ({
      ...entry,
      accuracy: Math.round((entry.correct / entry.total) * 100),
    }))
    .sort((a, b) => a.accuracy - b.accuracy);

  const recommendedSections = sectionBreakdown.filter((s) => s.accuracy < 75).map((s) => s.sectionId);

  return {
    id: `exam_${Date.now()}`,
    completedAt: new Date().toISOString(),
    modeLabel: modeLabel || 'اختبار محاكي',
    total,
    correct,
    wrong,
    unanswered,
    accuracy,
    durationSeconds: safeDuration,
    avgSecondsPerQuestion,
    sectionBreakdown,
    recommendedSections,
    details,
  };
}

/**
 * Computes overall progress metrics and weak sections from a user's progress record.
 */
export function computeSectionStats(progress) {
  const bySection = progress?.sectionStats || {};
  return SECTIONS.map((section) => {
    const record = bySection[section.id] || { attempted: 0, correct: 0 };
    const accuracy = record.attempted > 0 ? Math.round((record.correct / record.attempted) * 100) : 0;
    const isWeak = record.attempted >= 2 && accuracy < 70;
    return {
      ...section,
      attempted: record.attempted,
      correct: record.correct,
      accuracy,
      isWeak,
    };
  });
}

/**
 * Evaluates which badges (أوسمة قاعة الأساطير) are unlocked.
 */
export function computeBadges(progress) {
  const totalAttempted = progress?.totalAttempted || 0;
  const totalCorrect = progress?.totalCorrect || 0;
  const streak = progress?.bestStreak || progress?.streak || 0;
  const exams = progress?.examHistory || [];
  const bestExam = exams.reduce((max, e) => Math.max(max, e.accuracy || 0), 0);
  const bySection = progress?.sectionStats || {};
  const bookmarks = progress?.bookmarks?.length || 0;

  const hasSectionMastery = (sectionId) => {
    const s = bySection[sectionId];
    return s && s.attempted >= 3 && s.correct / s.attempted >= 0.75;
  };

  return [
    {
      id: 'first-step',
      title: 'بداية البطل',
      description: 'حل أول ٥ أسئلة في التدريب التفاعلي',
      icon: 'rocket',
      color: '#0d9488',
      unlocked: totalAttempted >= 5,
      progressLabel: `${toArabicDigits(Math.min(totalAttempted, 5))}/${toArabicDigits(5)}`,
    },
    {
      id: 'streak-master',
      title: 'شعلة التركيز',
      description: 'تحقيق سلسلة ٥ إجابات صحيحة متتالية',
      icon: 'flame',
      color: '#f97316',
      unlocked: streak >= 5,
      progressLabel: `${toArabicDigits(Math.min(streak, 5))}/${toArabicDigits(5)}`,
    },
    {
      id: 'geometry-sniper',
      title: 'قناص الهندسة',
      description: 'إتقان قسم الهندسة والقياس بنسبة ٧٥٪ فأكثر (٣ أسئلة+)',
      icon: 'compass',
      color: '#0284c7',
      unlocked: hasSectionMastery('geometry'),
      progressLabel: `${toArabicDigits(Math.min(bySection.geometry?.attempted || 0, 3))}/${toArabicDigits(3)}`,
    },
    {
      id: 'arith-king',
      title: 'سيد الحساب السريع',
      description: 'إتقان قسم الحساب والعمليات بنسبة ٧٥٪ فأكثر (٣ أسئلة+)',
      icon: 'calculator',
      color: '#0f766e',
      unlocked: hasSectionMastery('arithmetic'),
      progressLabel: `${toArabicDigits(Math.min(bySection.arithmetic?.attempted || 0, 3))}/${toArabicDigits(3)}`,
    },
    {
      id: 'mock-champion',
      title: 'بطل الاختبار المحاكي',
      description: 'إتمام اختبار محاكي بدرجة ٨٠٪ فأكثر',
      icon: 'trophy',
      color: '#ca8a04',
      unlocked: bestExam >= 80,
      progressLabel: exams.length ? formatPercentArabic(bestExam) : 'لم يبدأ',
    },
    {
      id: 'solver-25',
      title: 'عقلية الـ ١٠٠٪',
      description: 'حل ٢٥ سؤالاً بإجمالي إجابات صحيحة ١٨ على الأقل',
      icon: 'award',
      color: '#ea580c',
      unlocked: totalAttempted >= 25 && totalCorrect >= 18,
      progressLabel: `${toArabicDigits(Math.min(totalAttempted, 25))}/${toArabicDigits(25)}`,
    },
    {
      id: 'comparison-pro',
      title: 'خبير المقارنات',
      description: 'إتقان المقارنات الكمية بنسبة ٧٥٪ فأكثر (٣ أسئلة+)',
      icon: 'scale',
      color: '#7c3aed',
      unlocked: hasSectionMastery('comparisons'),
      progressLabel: `${toArabicDigits(Math.min(bySection.comparisons?.attempted || 0, 3))}/${toArabicDigits(3)}`,
    },
    {
      id: 'collector',
      title: 'جامع التجميعات',
      description: 'حفظ سؤالين أو أكثر في المفضلة للمراجعة',
      icon: 'bookmark',
      color: '#059669',
      unlocked: bookmarks >= 2,
      progressLabel: `${toArabicDigits(Math.min(bookmarks, 2))}/${toArabicDigits(2)}`,
    },
  ];
}

/**
 * Exports a clean UTF-8 CSV summary report for a completed exam attempt.
 */
export function downloadExamCsvReport(attempt, studentName) {
  const header = ['القسم', 'عدد الأسئلة', 'صحيحة', 'خاطئة', 'غير مجابة', 'الدقة'];
  const rows = attempt.sectionBreakdown.map((sec) => [
    sec.title,
    toArabicDigits(sec.total),
    toArabicDigits(sec.correct),
    toArabicDigits(sec.wrong),
    toArabicDigits(sec.unanswered),
    formatPercentArabic(sec.accuracy),
  ]);

  const meta = [
    ['منصة القدرات الكمي - إعداد وتدريب: أحمد العسيلي | 0552803890'],
    ['اسم الطالب', studentName || 'زائر'],
    ['نوع الاختبار', attempt.modeLabel],
    ['التاريخ', formatDateArabic(attempt.completedAt)],
    ['النسبة النهائية', formatPercentArabic(attempt.accuracy)],
    ['متوسط الزمن للسؤال (ثانية)', toArabicDigits(attempt.avgSecondsPerQuestion)],
    [],
    header,
    ...rows,
  ];

  const csvContent = '\uFEFF' + meta.map((r) => r.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(',')).join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `تقرير-القدرات-الكمي-${attempt.id}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
