import { SEED_QUESTIONS } from '../data/questions';
import { SECTION_BY_ID, DIFFICULTIES } from '../data/sections';
import { storageRepository } from './storageRepository';

const CUSTOM_QUESTIONS_KEY = 'question_bank';
const VISITS_KEY = 'live_visits_count';

function validateQuestion(q) {
  if (!q || typeof q !== 'object') return false;
  if (!q.text || !String(q.text).trim()) return false;
  if (!SECTION_BY_ID[q.sectionId]) return false;
  if (!Array.isArray(q.options) || q.options.length !== 4) return false;
  const idx = Number(q.correctIndex);
  if (Number.isNaN(idx) || idx < 0 || idx > 3) return false;
  return true;
}

export const questionService = {
  getAllQuestions() {
    const saved = storageRepository.get(CUSTOM_QUESTIONS_KEY, null);
    if (Array.isArray(saved) && saved.length > 0) {
      return saved;
    }
    return [...SEED_QUESTIONS];
  },

  saveQuestions(list) {
    storageRepository.set(CUSTOM_QUESTIONS_KEY, list);
  },

  addQuestion(questionInput) {
    const newQuestion = {
      id: `custom_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      sectionId: questionInput.sectionId,
      difficulty: DIFFICULTIES.includes(questionInput.difficulty) ? questionInput.difficulty : 'متوسط',
      text: String(questionInput.text || '').trim(),
      options: questionInput.options.map((o) => String(o || '').trim()),
      correctIndex: Number(questionInput.correctIndex),
      shortcut: String(questionInput.shortcut || '').trim() || 'راجع الخطوات الأساسية للقسم لتسريع الحل الذهني.',
      ...(questionInput.comparison && questionInput.sectionId === 'comparisons'
        ? {
            comparison: {
              first: String(questionInput.comparison.first || '').trim(),
              second: String(questionInput.comparison.second || '').trim(),
            },
          }
        : {}),
      ...(questionInput.diagram ? { diagram: questionInput.diagram } : {}),
      isCustom: true,
    };

    if (!validateQuestion(newQuestion)) {
      return { ok: false, error: 'تأكد من تعبئة نص السؤال والقسم وجميع الخيارات الأربعة بشكل صحيح.' };
    }

    const current = questionService.getAllQuestions();
    const updated = [newQuestion, ...current];
    questionService.saveQuestions(updated);
    return { ok: true, questions: updated, added: newQuestion };
  },

  deleteQuestion(questionId) {
    const current = questionService.getAllQuestions();
    const updated = current.filter((q) => q.id !== questionId);
    questionService.saveQuestions(updated);
    return updated;
  },

  resetToSeed() {
    const fresh = [...SEED_QUESTIONS];
    storageRepository.remove(CUSTOM_QUESTIONS_KEY);
    return fresh;
  },

  exportAsJson() {
    const data = questionService.getAllQuestions();
    const json = JSON.stringify(data, null, 2);
    const blob = new Blob([json], { type: 'application/json;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `بنك-أسئلة-القدرات-الكمي-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  },

  importFromJsonText(jsonText, mode = 'merge') {
    let parsed;
    try {
      parsed = JSON.parse(jsonText);
    } catch {
      return { ok: false, error: 'صيغة ملف JSON غير صالحة. يرجى التحقق من الملف.' };
    }

    const items = Array.isArray(parsed) ? parsed : parsed?.questions;
    if (!Array.isArray(items) || items.length === 0) {
      return { ok: false, error: 'لم يتم العثور على مصفوفة أسئلة داخل الملف.' };
    }

    const validItems = items
      .filter(validateQuestion)
      .map((q, idx) => ({
        ...q,
        id: q.id || `imp_${Date.now()}_${idx}`,
        difficulty: DIFFICULTIES.includes(q.difficulty) ? q.difficulty : 'متوسط',
        shortcut: q.shortcut || 'راجع القانون المرتبط بهذا السؤال.',
      }));

    if (validItems.length === 0) {
      return { ok: false, error: 'لا توجد أسئلة مطابقة للصيغة المطلوبة (نص، قسم صحيح، ٤ خيارات، رقم الإجابة ٠–٣).' };
    }

    if (mode === 'replace') {
      questionService.saveQuestions(validItems);
      return { ok: true, count: validItems.length, questions: validItems };
    }

    const existing = questionService.getAllQuestions();
    const existingIds = new Set(existing.map((q) => q.id));
    const uniqueNew = validItems.filter((q) => !existingIds.has(q.id));
    const merged = [...uniqueNew, ...existing];
    questionService.saveQuestions(merged);
    return { ok: true, count: uniqueNew.length, questions: merged };
  },

  getAndIncrementVisits() {
    const base = storageRepository.get(VISITS_KEY, 14820);
    const next = base + 1;
    storageRepository.set(VISITS_KEY, next);
    return next;
  },
};
