import { useCallback } from 'react';
import { useInterviewStore } from '../store/interviewStore.js';
import { useUserStore } from '../store/userStore.js';
import { interviewService } from '../services/interviewService.js';
import { useStorage } from './useStorage.js';

export function useInterview() {
  const store = useInterviewStore();
  const { resumeData, profile, addSessionToHistory } = useUserStore();
  const { save, remove, saveDetailedSession } = useStorage();

  // 1. cacheActiveSession
  const cacheActiveSession = useCallback((updatedStoreState = {}) => {
    const currentState = useInterviewStore.getState();
    const sessionToCache = {
      sessionId: currentState.sessionId,
      isActive: currentState.isActive,
      isPaused: currentState.isPaused,
      status: currentState.status,
      role: currentState.role,
      interviewType: currentState.interviewType,
      difficulty: currentState.difficulty,
      personalityMode: currentState.personalityMode,
      questionCount: currentState.questionCount,
      messages: currentState.messages,
      questions: currentState.questions,
      answers: currentState.answers,
      evaluations: currentState.evaluations,
      currentQuestion: currentState.currentQuestion,
      currentQuestionIndex: currentState.currentQuestionIndex,
      ...updatedStoreState
    };
    save('ip_active_session', sessionToCache);
  }, [save]);

  // 2. fetchQuestion
  const fetchQuestion = useCallback(async (qNum, targetRole, type, diff, personality) => {
    const currentState = useInterviewStore.getState();
    store.setThinking(true);
    store.setStatus('fetching');
    cacheActiveSession({ status: 'fetching' });

    try {
      const payload = {
        profile,
        resumeData,
        role: targetRole || currentState.role,
        interviewType: type || currentState.interviewType,
        difficulty: diff || currentState.difficulty,
        personalityMode: personality || currentState.personalityMode,
        previousQuestions: currentState.questions,
        previousAnswers: currentState.answers,
        questionNumber: qNum,
        sessionGoal: profile.goals || 'Improve communication and coding explanation.'
      };

      const data = await interviewService.getQuestion(payload);
      
      store.setCurrentQuestion(data);
      store.addQuestion(data.question);
      store.addMessage({
        role: 'ai',
        content: data.question,
        category: data.category,
        difficulty: data.difficulty,
        reason: data.reason,
        expectedKeywords: data.expectedKeywords,
        hints: data.hints
      });

      const settings = useUserStore.getState().settings;
      const nextStatus = settings.aiVoiceEnabled ? 'speaking' : 'waiting';
      
      store.setStatus(nextStatus);
      store.setThinking(false);
      cacheActiveSession({
        status: nextStatus,
        currentQuestion: data,
        currentQuestionIndex: qNum
      });
    } catch (err) {
      console.error('Error fetching question:', err);
      store.setStatus('error');
      store.setThinking(false);
      cacheActiveSession({ status: 'error' });
    }
  }, [profile, resumeData, store, cacheActiveSession]);

  // 3. startSession
  const startSession = useCallback(async (config) => {
    store.startSession(config);
    cacheActiveSession({
      sessionId: store.sessionId,
      isActive: true,
      status: 'fetching'
    });

    await fetchQuestion(1, config.role, config.interviewType, config.difficulty, config.personalityMode);
  }, [store, cacheActiveSession, fetchQuestion]);

  // 4. generateFinalReport
  const generateFinalReport = useCallback(async () => {
    const currentState = useInterviewStore.getState();
    store.setStatus('report');
    store.setThinking(true);
    cacheActiveSession({ status: 'report' });

    try {
      const sessionData = {
        sessionId: currentState.sessionId,
        role: currentState.role,
        interviewType: currentState.interviewType,
        difficulty: currentState.difficulty,
        questionCount: currentState.questionCount,
        questions: currentState.questions,
        answers: currentState.answers,
        evaluations: currentState.evaluations,
        timestamp: new Date().toISOString()
      };

      const reportData = await interviewService.generateReport({ sessionData });
      
      const detailedPayload = {
        ...sessionData,
        analysis: reportData
      };
      saveDetailedSession(currentState.sessionId, detailedPayload);

      const averageScore = Math.round(
        currentState.evaluations
          .filter(e => !e.skipped)
          .reduce((sum, e) => sum + (e.score || 0), 0) / 
          Math.max(1, currentState.evaluations.filter(e => !e.skipped).length)
      );

      const summary = {
        sessionId: currentState.sessionId,
        role: currentState.role,
        interviewType: currentState.interviewType,
        difficulty: currentState.difficulty,
        score: averageScore,
        date: new Date().toISOString(),
        durationMin: Math.max(1, Math.round((Date.now() - new Date(sessionData.timestamp).getTime()) / 60000))
      };
      addSessionToHistory(summary);

      store.setStatus('complete');
      store.setThinking(false);
      remove('ip_active_session');
    } catch (err) {
      console.error('Error compiling report:', err);
      store.setStatus('error');
      store.setThinking(false);
      cacheActiveSession({ status: 'error' });
    }
  }, [saveDetailedSession, addSessionToHistory, remove, store, cacheActiveSession]);

  // 5. proceedToNext
  const proceedToNext = useCallback(async () => {
    const currentState = useInterviewStore.getState();
    const nextIndex = currentState.currentQuestionIndex + 1;

    if (currentState.currentQuestionIndex >= currentState.questionCount) {
      await generateFinalReport();
    } else {
      await fetchQuestion(nextIndex);
    }
  }, [generateFinalReport, fetchQuestion]);

  // 6. skipQuestion
  const skipQuestion = useCallback(async () => {
    const currentState = useInterviewStore.getState();
    store.addAnswer('(Question Skipped)');
    store.addQuestion(currentState.currentQuestion?.question || 'Skipped question');
    
    const skippedEval = {
      score: 0,
      skipped: true,
      breakdown: { relevance: 0, clarity: 0, technicalAccuracy: 0, confidence: 0, structure: 0, keywordUsage: 0 },
      goodPoints: [],
      weakPoints: ["Question was skipped."],
      mistakes: ["No answer provided."],
      betterAnswer: "Provide a direct response or attempt to structure a partial answer next time.",
      encouragement: "Don't worry, keep going. You can try this topic again later."
    };

    store.addEvaluation(skippedEval);
    store.setStatus('feedback');
    cacheActiveSession({ status: 'feedback' });
  }, [store, cacheActiveSession]);

  // 7. submitAnswer
  const submitAnswer = useCallback(async (userAnswer) => {
    const currentState = useInterviewStore.getState();
    if (!currentState.currentQuestion) return;

    store.setStatus('evaluating');
    store.setEvaluating(true);
    store.addAnswer(userAnswer);
    store.addMessage({
      role: 'user',
      content: userAnswer
    });
    cacheActiveSession();

    try {
      const payload = {
        question: currentState.currentQuestion.question,
        userAnswer,
        role: currentState.role,
        resumeData,
        difficulty: currentState.difficulty,
        previousAnswers: currentState.answers,
        personalityMode: currentState.personalityMode
      };

      const evaluation = await interviewService.evaluateAnswer(payload);
      
      store.addEvaluation(evaluation);
      store.setStatus('feedback');
      store.setEvaluating(false);
      
      cacheActiveSession({
        status: 'feedback'
      });
    } catch (err) {
      console.error('Error evaluating answer:', err);
      store.setStatus('error');
      store.setEvaluating(false);
      cacheActiveSession({ status: 'error' });
    }
  }, [store, resumeData, cacheActiveSession]);

  // 8. endSession
  const endSession = useCallback(async () => {
    await generateFinalReport();
  }, [generateFinalReport]);

  // 9. retryLastQuestion
  const retryLastQuestion = useCallback(async () => {
    const currentState = useInterviewStore.getState();
    await fetchQuestion(currentState.currentQuestionIndex);
  }, [fetchQuestion]);

  // 10. restoreSession
  const restoreSession = useCallback((cachedState) => {
    store.restoreSessionState(cachedState);
  }, [store]);

  // 11. discardSession
  const discardSession = useCallback(() => {
    remove('ip_active_session');
    store.reset();
  }, [remove, store]);

  return {
    startSession,
    submitAnswer,
    proceedToNext,
    skipQuestion,
    retryLastQuestion,
    endSession,
    restoreSession,
    discardSession
  };
}
