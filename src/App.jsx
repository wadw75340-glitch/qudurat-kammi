import { useState, useEffect, useMemo, useRef } from 'react';
import { MessageCircle, Phone } from 'lucide-react';
import { authService } from './services/authService';
import { questionService } from './services/questionService';
import { createEmptyProgress } from './services/storageRepository';
import { computeSectionStats } from './utils/scoring';
import { toArabicDigits } from './utils/arabic';
import { TopAttributionBar } from './components/TopAttributionBar';
import { BottomNav } from './components/BottomNav';
import { PlatformLogoMark } from './components/BrandIcons';
import { HomeView } from './components/HomeView';
import { ExploreView } from './components/ExploreView';
import { TrainingView } from './components/TrainingView';
import { MockExamView } from './components/MockExamView';
import { ExamResultsView } from './components/ExamResultsView';
import { LegendsView } from './components/LegendsView';
import { ProfileView } from './components/ProfileView';
import { MoreView } from './components/MoreView';
import { AuthModal } from './components/AuthModal';
import { GuideModal } from './components/GuideModal';
import { QuestionManagerModal } from './components/QuestionManagerModal';

export default function App() {
  const [activeView, setActiveView] = useState('home'); // 'home'|'explore'|'training'|'exam'|'results'|'legends'|'profile'|'more'
  const [user, setUser] = useState(() => authService.getCurrentUser());
  const [progress, setProgress] = useState(() => {
    const current = authService.getCurrentUser();
    return current ? authService.getProgress(current.id) : createEmptyProgress();
  });
  const [questions, setQuestions] = useState(() => questionService.getAllQuestions());
  const [trainingFilter, setTrainingFilter] = useState({ sectionId: 'all', difficulty: 'all', mode: 'all' });
  const [isGuestQuickDrill, setIsGuestQuickDrill] = useState(false);
  const [lastExamAttempt, setLastExamAttempt] = useState(null);
  const [lastExamQuestions, setLastExamQuestions] = useState([]);

  const [authModalMode, setAuthModalMode] = useState(null); // 'login' | 'signup' | null
  const [showGuide, setShowGuide] = useState(false);
  const [showQuestionManager, setShowQuestionManager] = useState(false);
  const [toast, setToast] = useState('');
  const toastTimerRef = useRef(null);

  const [visitsCount] = useState(() => questionService.getAndIncrementVisits());
  const [onlineCount, setOnlineCount] = useState(142);

  useEffect(() => {
    const id = window.setInterval(() => {
      setOnlineCount((prev) => {
        const delta = Math.random() > 0.5 ? 1 : -1;
        return Math.max(118, Math.min(189, prev + delta));
      });
    }, 12000);
    return () => window.clearInterval(id);
  }, []);

  const showToast = (message) => {
    setToast(message);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(''), 3200);
  };

  const navigate = (view) => {
    setActiveView(view);
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
    document.documentElement.scrollTop = 0;
  };

  const updateProgress = (updater) => {
    setProgress((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      const activeId = user?.id || 'guest';
      authService.saveProgress(activeId, next);
      return next;
    });
  };

  const handleRecordAnswer = (question, isCorrect) => {
    updateProgress((prev) => {
      const secStats = { ...(prev.sectionStats || {}) };
      const curSec = secStats[question.sectionId] || { attempted: 0, correct: 0 };
      secStats[question.sectionId] = {
        attempted: curSec.attempted + 1,
        correct: curSec.correct + (isCorrect ? 1 : 0),
      };

      const nextStreak = isCorrect ? (prev.streak || 0) + 1 : 0;
      const nextBestStreak = Math.max(prev.bestStreak || 0, nextStreak);
      const wrongSet = new Set(prev.wrongIds || []);
      if (isCorrect) {
        wrongSet.delete(question.id);
      } else {
        wrongSet.add(question.id);
      }

      return {
        ...prev,
        totalAttempted: (prev.totalAttempted || 0) + 1,
        totalCorrect: (prev.totalCorrect || 0) + (isCorrect ? 1 : 0),
        streak: nextStreak,
        bestStreak: nextBestStreak,
        points: (prev.points || 0) + (isCorrect ? 15 : 3),
        sectionStats: secStats,
        wrongIds: Array.from(wrongSet),
      };
    });
  };

  const handleToggleBookmark = (questionId) => {
    updateProgress((prev) => {
      const list = new Set(prev.bookmarks || []);
      if (list.has(questionId)) {
        list.delete(questionId);
        showToast('تمت إزالة السؤال من المحفوظات');
      } else {
        list.add(questionId);
        showToast('تم حفظ السؤال في المفضلة للمراجعة');
      }
      return { ...prev, bookmarks: Array.from(list) };
    });
  };

  const handleFinishExam = (attempt, usedQuestions) => {
    setLastExamAttempt(attempt);
    setLastExamQuestions(usedQuestions);

    updateProgress((prev) => {
      const secStats = { ...(prev.sectionStats || {}) };
      const wrongSet = new Set(prev.wrongIds || []);

      attempt.details.forEach((d) => {
        if (!d.isAnswered) return;
        const cur = secStats[d.sectionId] || { attempted: 0, correct: 0 };
        secStats[d.sectionId] = {
          attempted: cur.attempted + 1,
          correct: cur.correct + (d.isCorrect ? 1 : 0),
        };
        if (d.isCorrect) wrongSet.delete(d.questionId);
        else wrongSet.add(d.questionId);
      });

      const history = [attempt, ...(prev.examHistory || [])].slice(0, 15);
      const earnedPoints = attempt.correct * 20 + (attempt.accuracy >= 80 ? 50 : 10);

      return {
        ...prev,
        totalAttempted: (prev.totalAttempted || 0) + attempt.correct + attempt.wrong,
        totalCorrect: (prev.totalCorrect || 0) + attempt.correct,
        points: (prev.points || 0) + earnedPoints,
        sectionStats: secStats,
        wrongIds: Array.from(wrongSet),
        examHistory: history,
      };
    });

    navigate('results');
    showToast(`اكتمل الاختبار! حصلت على ${toArabicDigits(attempt.correct)} من ${toArabicDigits(attempt.total)}`);
  };

  const handleAuthSuccess = (signedInUser, message) => {
    setUser(signedInUser);
    setProgress(authService.getProgress(signedInUser.id));
    setAuthModalMode(null);
    showToast(message);
  };

  const handleGuestMode = ({ launchQuickDrill = false } = {}) => {
    const guest = authService.enterGuestMode();
    setUser(guest);
    setProgress(authService.getProgress(guest.id));
    setAuthModalMode(null);
    if (launchQuickDrill) {
      setIsGuestQuickDrill(true);
      setTrainingFilter({ sectionId: 'all', difficulty: 'all', mode: 'all' });
      navigate('training');
      showToast('مرحباً بك كزائر! ابدأ التدريب التجريبي السريع');
    } else {
      showToast('تم تفعيل وضع الزائر بنجاح');
    }
  };

  const handleLogout = () => {
    authService.logout();
    setUser(null);
    setProgress(createEmptyProgress());
    navigate('home');
    showToast('تم تسجيل الخروج بنجاح');
  };

  const startTraining = (filter = {}) => {
    setIsGuestQuickDrill(false);
    setTrainingFilter({
      sectionId: filter.sectionId || 'all',
      difficulty: filter.difficulty || 'all',
      mode: filter.mode || 'all',
    });
    navigate('training');
  };

  const handleAccountNavClick = () => {
    if (user) {
      navigate('profile');
    } else {
      setAuthModalMode('login');
    }
  };

  const sectionStats = useMemo(() => computeSectionStats(progress), [progress]);

  return (
    <div className="app-shell">
      {/* Persistent Top Attribution Strip */}
      <TopAttributionBar />

      {/* Clean Header Brand Slot */}
      <header className="site-header">
        <button
          type="button"
          className="brand-group"
          onClick={() => navigate('home')}
          aria-label="العودة إلى الرئيسية — القدرات الكمي"
        >
          <div className="brand-mark">
            <PlatformLogoMark size={26} />
          </div>
          <div>
            <div className="brand-title">القدرات الكمي</div>
            <div className="brand-subtitle">منصة أ. أحمد العسيلي التفاعلية</div>
          </div>
        </button>

        <div className="header-pills">
          <button
            id="header-account-btn"
            type="button"
            className="user-pill-btn"
            onClick={handleAccountNavClick}
          >
            <span className="avatar-dot">{user ? user.name[0] : 'د'}</span>
            <span>{user ? user.name.split(' ')[0] : 'دخول'}</span>
          </button>
        </div>
      </header>

      {/* Main Dynamic View */}
      <main className="main-content">
        {activeView === 'home' && (
          <HomeView
            visitsCount={visitsCount}
            onlineCount={onlineCount}
            user={user}
            progress={progress}
            sectionStats={sectionStats}
            questionCount={questions.length}
            onOpenAuth={() => setAuthModalMode('login')}
            onGuestDrill={() => handleGuestMode({ launchQuickDrill: true })}
            onOpenGuide={() => setShowGuide(true)}
            onStartExamHub={() => navigate('exam')}
            onOpenLegends={() => navigate('legends')}
            onTrainSection={(secId) => startTraining({ sectionId: secId })}
            onExplore={() => navigate('explore')}
          />
        )}

        {activeView === 'explore' && (
          <ExploreView
            questions={questions}
            sectionStats={sectionStats}
            bookmarksCount={progress.bookmarks?.length || 0}
            wrongIdsCount={progress.wrongIds?.length || 0}
            onStartTraining={startTraining}
            onOpenExam={() => navigate('exam')}
          />
        )}

        {activeView === 'training' && (
          <TrainingView
            questions={questions}
            initialFilter={trainingFilter}
            progress={progress}
            isGuestQuickDrill={isGuestQuickDrill}
            onRecordAnswer={handleRecordAnswer}
            onToggleBookmark={handleToggleBookmark}
            onBack={() => navigate('explore')}
          />
        )}

        {activeView === 'exam' && (
          <MockExamView
            questions={questions}
            onFinishExam={handleFinishExam}
            onBack={() => navigate('home')}
          />
        )}

        {activeView === 'results' && lastExamAttempt && (
          <ExamResultsView
            attempt={lastExamAttempt}
            questions={lastExamQuestions.length ? lastExamQuestions : questions}
            studentName={user?.name}
            onRetake={() => navigate('exam')}
            onTrainSection={(secId) => startTraining({ sectionId: secId })}
          />
        )}

        {activeView === 'legends' && (
          <LegendsView
            user={user}
            progress={progress}
            onStartTraining={() => startTraining({ sectionId: 'all' })}
          />
        )}

        {activeView === 'profile' && (
          <ProfileView
            user={user}
            progress={progress}
            sectionStats={sectionStats}
            onLogout={handleLogout}
            onOpenAuth={(mode) => setAuthModalMode(mode || 'signup')}
            onTrainSection={(secId) => startTraining({ sectionId: secId })}
            onViewExamAttempt={(attempt) => {
              setLastExamAttempt(attempt);
              setLastExamQuestions(questions);
              navigate('results');
            }}
          />
        )}

        {activeView === 'more' && (
          <MoreView
            questionsCount={questions.length}
            bookmarksCount={progress.bookmarks?.length || 0}
            wrongCount={progress.wrongIds?.length || 0}
            onOpenExam={() => navigate('exam')}
            onOpenGuide={() => setShowGuide(true)}
            onOpenQuestionManager={() => setShowQuestionManager(true)}
            onOpenBookmarks={() => startTraining({ mode: 'bookmarks' })}
            onOpenWeakAreas={() => startTraining({ mode: 'weak' })}
            onOpenAccount={handleAccountNavClick}
          />
        )}
      </main>

      {/* Required Footer Attribution */}
      <footer className="app-footer">
        <div className="footer-inner">
          <div>إعداد وتدريب: أحمد العسيلي - مدرب القدرات | 0552803890</div>
          <div className="row-wrap" style={{ gap: 10 }}>
            <a
              href="https://wa.me/966552803890"
              target="_blank"
              rel="noopener noreferrer"
              className="chip chip-success"
              style={{ padding: '5px 12px' }}
            >
              <MessageCircle size={14} /> واتساب
            </a>
            <a href="tel:0552803890" className="chip chip-teal" style={{ padding: '5px 12px' }}>
              <Phone size={13} /> اتصال مباشر
            </a>
          </div>
        </div>
      </footer>

      {/* Floating Bottom Navigation Dock */}
      <BottomNav
        activeView={activeView}
        user={user}
        onNavigate={navigate}
        onAccountClick={handleAccountNavClick}
      />

      {/* Modals */}
      {authModalMode && (
        <AuthModal
          initialMode={authModalMode}
          onClose={() => setAuthModalMode(null)}
          onAuthSuccess={handleAuthSuccess}
          onGuestMode={() => handleGuestMode({ launchQuickDrill: true })}
        />
      )}

      {showGuide && (
        <GuideModal
          onClose={() => setShowGuide(false)}
          onStartTraining={() => startTraining({ sectionId: 'all' })}
        />
      )}

      {showQuestionManager && (
        <QuestionManagerModal
          questions={questions}
          onQuestionsChange={(nextList) => setQuestions(nextList)}
          onClose={() => setShowQuestionManager(false)}
        />
      )}

      {toast && (
        <div className="toast" role="status" aria-live="polite">
          {toast}
        </div>
      )}
    </div>
  );
}
