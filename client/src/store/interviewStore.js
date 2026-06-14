import { create } from 'zustand';

// Safe local UUID generator
const generateUUID = () => {
  try {
    return crypto.randomUUID();
  } catch (e) {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
      const r = Math.random() * 16 | 0;
      const v = c === 'x' ? r : (r & 0x3 | 0x8);
      return v.toString(16);
    });
  }
};

export const useInterviewStore = create((set) => ({
  // Session state
  sessionId: null,
  isActive: false,
  isPaused: false,
  status: 'idle', // 'idle' | 'setup' | 'fetching' | 'showing' | 'speaking' | 'waiting' | 'answering' | 'evaluating' | 'feedback' | 'report' | 'complete' | 'error'
  
  // Configuration
  role: '',
  interviewType: 'mixed',
  difficulty: 'medium',
  personalityMode: 'friendly-hr',
  questionCount: 10,
  
  // Messages and responses
  messages: [],        // Array of { id, role: 'ai'|'user', content, timestamp, evaluation? }
  questions: [],       // Array of question strings asked
  answers: [],         // Array of user answer strings
  evaluations: [],     // Array of evaluation objects
  
  // Current step details
  currentQuestion: null,
  currentQuestionIndex: 0,
  isThinking: false,
  isEvaluating: false,

  // Actions
  startSession: (config) => set({
    sessionId: generateUUID(),
    isActive: true,
    isPaused: false,
    status: 'fetching',
    role: config.role || 'Software Engineer',
    interviewType: config.interviewType || 'mixed',
    difficulty: config.difficulty || 'medium',
    personalityMode: config.personalityMode || 'friendly-hr',
    questionCount: config.questionCount || 10,
    messages: [],
    questions: [],
    answers: [],
    evaluations: [],
    currentQuestion: null,
    currentQuestionIndex: 0,
    isThinking: false,
    isEvaluating: false
  }),

  setStatus: (status) => set({ status }),

  pauseSession: (isPaused) => set({ isPaused }),

  endSession: () => set({ isActive: false, status: 'complete' }),

  addMessage: (msg) => set((state) => {
    const updatedMessages = [...state.messages, { id: generateUUID(), timestamp: new Date().toISOString(), ...msg }];
    return { messages: updatedMessages };
  }),

  addQuestion: (question) => set((state) => ({
    questions: [...state.questions, question]
  })),

  addAnswer: (answer) => set((state) => ({
    answers: [...state.answers, answer]
  })),

  addEvaluation: (evalObj) => set((state) => {
    const updatedMessages = [...state.messages];
    const lastUserMsgIndex = updatedMessages.map(m => m.role).lastIndexOf('user');
    if (lastUserMsgIndex !== -1) {
      updatedMessages[lastUserMsgIndex].evaluation = evalObj;
    }
    
    return {
      evaluations: [...state.evaluations, evalObj],
      messages: updatedMessages
    };
  }),

  setCurrentQuestion: (currentQuestion) => set((state) => ({
    currentQuestion,
    currentQuestionIndex: state.currentQuestion ? state.currentQuestionIndex + 1 : 1
  })),

  setThinking: (isThinking) => set({ isThinking }),
  
  setEvaluating: (isEvaluating) => set({ isEvaluating }),

  restoreSessionState: (cachedState) => set({
    sessionId: cachedState.sessionId,
    isActive: cachedState.isActive,
    isPaused: cachedState.isPaused,
    status: cachedState.status || 'waiting',
    role: cachedState.role,
    interviewType: cachedState.interviewType,
    difficulty: cachedState.difficulty,
    personalityMode: cachedState.personalityMode,
    questionCount: cachedState.questionCount,
    messages: cachedState.messages || [],
    questions: cachedState.questions || [],
    answers: cachedState.answers || [],
    evaluations: cachedState.evaluations || [],
    currentQuestion: cachedState.currentQuestion,
    currentQuestionIndex: cachedState.currentQuestionIndex || 0,
    isThinking: false,
    isEvaluating: false
  }),

  reset: () => set({
    sessionId: null,
    isActive: false,
    isPaused: false,
    status: 'idle',
    role: '',
    interviewType: 'mixed',
    difficulty: 'medium',
    personalityMode: 'friendly-hr',
    questionCount: 10,
    messages: [],
    questions: [],
    answers: [],
    evaluations: [],
    currentQuestion: null,
    currentQuestionIndex: 0,
    isThinking: false,
    isEvaluating: false
  })
}));
