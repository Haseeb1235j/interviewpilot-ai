import express from 'express';
import { aiClient } from '../ai/aiClient.js';
import { mockProvider } from '../ai/providers/mockProvider.js';
import { BASE_SYSTEM_PROMPT, getPersonalityPrompt } from '../ai/systemPrompts.js';
import { ethicsGuard } from '../middleware/ethicsGuard.js';
import logger from '../utils/logger.js';

const router = express.Router();

router.use(ethicsGuard);

// 1. POST /api/ai/interview-question
router.post('/interview-question', async (req, res, next) => {
  try {
    const {
      profile,
      resumeData,
      role,
      interviewType,
      difficulty,
      personalityMode,
      previousQuestions = [],
      previousAnswers = [],
      questionNumber = 1,
      sessionGoal
    } = req.body;

    if (!aiClient.isReal()) {
      return res.json(mockProvider.getJSON({ endpoint: 'interview-question', role, questionNumber }));
    }

    const systemPrompt = `
${BASE_SYSTEM_PROMPT}
${getPersonalityPrompt(personalityMode)}
Difficulty context: ${difficulty || 'medium'}.
Interview Type: ${interviewType || 'mixed'}.
Question Number: ${questionNumber}.
Goal: ${sessionGoal || 'General practice'}.

Your task is to generate the next interview question for the candidate.
Based on the candidate's resume (if provided), previous questions/answers, and role.
Do not repeat any previous questions: ${JSON.stringify(previousQuestions)}.

You MUST return your response in the following JSON format:
{
  "question": "The question text",
  "reason": "Brief explanation of why this question was chosen",
  "category": "Technical | Behavioral | Situational | Project | System Design",
  "difficulty": "easy | medium | hard",
  "expectedKeywords": ["keyword1", "keyword2"],
  "followUpPossible": true,
  "estimatedAnswerTime": "2 minutes",
  "hints": ["Optional hints for beginner mode"]
}
`;

    const messages = [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: `Profile: ${JSON.stringify(profile)}. Resume Skills: ${JSON.stringify(resumeData?.skills)}. Role: ${role}. Generate the question.` }
    ];

    logger.info(`Generating question ${questionNumber} via real AI...`);
    const response = await aiClient.chat({ messages, jsonMode: true });
    
    let cleanContent = response.content.trim();
    if (cleanContent.startsWith('```json')) cleanContent = cleanContent.slice(7);
    if (cleanContent.endsWith('```')) cleanContent = cleanContent.slice(0, -3);
    
    const parsed = JSON.parse(cleanContent.trim());
    return res.json(parsed);
  } catch (err) {
    next(err);
  }
});

// 2. POST /api/ai/evaluate-answer
router.post('/evaluate-answer', async (req, res, next) => {
  try {
    const {
      question,
      userAnswer,
      role,
      resumeData,
      difficulty,
      previousAnswers = [],
      personalityMode
    } = req.body;

    if (!aiClient.isReal()) {
      return res.json(mockProvider.getJSON({ endpoint: 'evaluate-answer', question, userAnswer }));
    }

    const systemPrompt = `
${BASE_SYSTEM_PROMPT}
Evaluate the user's answer to the given question. Provide honest, constructive feedback and scoring.

You MUST return your response in the following JSON format:
{
  "score": 78,
  "breakdown": {
    "relevance": 85,
    "clarity": 75,
    "technicalAccuracy": 80,
    "confidence": 70,
    "structure": 75,
    "keywordUsage": 65
  },
  "readinessLevel": "Almost Ready | Strong Candidate | Basic Prep",
  "goodPoints": ["Point 1", "Point 2"],
  "weakPoints": ["Point 1", "Point 2"],
  "mistakes": ["specific mistake descriptions"],
  "betterAnswer": "Improved version of what the user said",
  "shortAnswer": "30-second version of a great answer",
  "professionalAnswer": "Full professional-level answer with STAR format where applicable",
  "keywordsToRemember": ["keyword1", "keyword2"],
  "missingKeywords": ["keywords the user forgot"],
  "nextFollowUpQuestion": "A natural follow-up question based on this topic",
  "teachingNote": "What concept the user needs to study to improve this",
  "encouragement": "Personalized motivational note"
}
`;

    const messages = [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: `Question: ${question}\nUser's Answer: ${userAnswer}\nRole: ${role}\nDifficulty: ${difficulty}` }
    ];

    logger.info('Evaluating answer via real AI...');
    const response = await aiClient.chat({ messages, jsonMode: true });

    let cleanContent = response.content.trim();
    if (cleanContent.startsWith('```json')) cleanContent = cleanContent.slice(7);
    if (cleanContent.endsWith('```')) cleanContent = cleanContent.slice(0, -3);

    const parsed = JSON.parse(cleanContent.trim());
    return res.json(parsed);
  } catch (err) {
    next(err);
  }
});

// 3. POST /api/ai/chat (Full conversational chat)
router.post('/chat', async (req, res, next) => {
  try {
    const { messages, stream = true } = req.body;

    if (!messages || !Array.isArray(messages)) {
      return res.status(400).json({ error: "Invalid messages array" });
    }

    const sysMsg = { role: 'system', content: BASE_SYSTEM_PROMPT };
    const fullMessages = [sysMsg, ...messages];

    if (stream) {
      res.setHeader('Content-Type', 'text/event-stream');
      res.setHeader('Cache-Control', 'no-cache');
      res.setHeader('Connection', 'keep-alive');
      res.flushHeaders();

      try {
        for await (const chunk of aiClient.stream({ messages: fullMessages })) {
          res.write(`data: ${JSON.stringify({ chunk })}\n\n`);
        }
        res.write('data: [DONE]\n\n');
      } catch (err) {
        logger.error('Error in SSE chat stream:', err);
        res.write(`data: ${JSON.stringify({ error: err.message })}\n\n`);
      } finally {
        res.end();
      }
    } else {
      logger.info('Sending non-streaming chat request to real AI...');
      const response = await aiClient.chat({ messages: fullMessages });
      return res.json({ message: response.content });
    }
  } catch (err) {
    next(err);
  }
});

// 4. POST /api/ai/generate-study-plan
router.post('/generate-study-plan', async (req, res, next) => {
  try {
    const { weakSkills = [], role, availableDaysPerWeek = 5, hoursPerDay = 2, targetDate, resumeData } = req.body;

    if (!aiClient.isReal()) {
      return res.json(mockProvider.getJSON({ endpoint: 'generate-study-plan', role }));
    }

    const systemPrompt = `
${BASE_SYSTEM_PROMPT}
Generate a highly structured 7-day study plan to improve the user's skills for the target role.

You MUST return your response in the following JSON format:
{
  "plan": {
    "overview": "Summary of target objectives",
    "weeklyGoal": "Overall weekly goal",
    "days": [
      {
        "day": 1,
        "focus": "Topic area",
        "topics": ["topic1", "topic2"],
        "practiceQuestions": ["Question 1", "Question 2"],
        "resources": ["Resource 1", "Resource 2"],
        "estimatedHours": 2,
        "milestone": "Actionable day milestone"
      }
    ]
  },
  "readinessProjection": "Ready in 7 days for fresher roles",
  "prioritySkills": ["Skill 1", "Skill 2"]
}
`;

    const messages = [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: `Role: ${role}\nWeak Skills: ${JSON.stringify(weakSkills)}\nHours/Day: ${hoursPerDay}\nDays/Week: ${availableDaysPerWeek}` }
    ];

    logger.info('Generating study plan via real AI...');
    const response = await aiClient.chat({ messages, jsonMode: true });

    let cleanContent = response.content.trim();
    if (cleanContent.startsWith('```json')) cleanContent = cleanContent.slice(7);
    if (cleanContent.endsWith('```')) cleanContent = cleanContent.slice(0, -3);

    const parsed = JSON.parse(cleanContent.trim());
    return res.json(parsed);
  } catch (err) {
    next(err);
  }
});

// 5. POST /api/ai/skill-coach
router.post('/skill-coach', async (req, res, next) => {
  try {
    const { skill, resumeData, role, level } = req.body;

    if (!aiClient.isReal()) {
      return res.json(mockProvider.getJSON({ endpoint: 'skill-coach', skill }));
    }

    const systemPrompt = `
${BASE_SYSTEM_PROMPT}
Provide a targeted technical teaching module for a specific skill.

You MUST return your response in the following JSON format:
{
  "skillName": "Skill name",
  "what": "Clear explanation in 3 sentences",
  "why": "Why interviewers ask about it",
  "howYouUsedIt": "Personalized - based on resume/experience",
  "realWorldUsage": "Example of production usage",
  "conceptsToKnow": ["Concept 1", "Concept 2"],
  "interviewQuestions": [
    { "question": "Question text", "answer": "Suggested high-quality answer", "difficulty": "easy | medium | hard" }
  ],
  "practiceTask": "Hands-on task to complete today",
  "confidenceChecklist": ["Self check 1", "Self check 2"]
}
`;

    const messages = [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: `Skill: ${skill}\nTarget Role: ${role}\nCandidate stack: ${JSON.stringify(resumeData?.skills)}` }
    ];

    logger.info(`Coaching skill: ${skill} via real AI...`);
    const response = await aiClient.chat({ messages, jsonMode: true });

    let cleanContent = response.content.trim();
    if (cleanContent.startsWith('```json')) cleanContent = cleanContent.slice(7);
    if (cleanContent.endsWith('```')) cleanContent = cleanContent.slice(0, -3);

    const parsed = JSON.parse(cleanContent.trim());
    return res.json(parsed);
  } catch (err) {
    next(err);
  }
});

// 6. POST /api/ai/project-coach
router.post('/project-coach', async (req, res, next) => {
  try {
    const { projectName, projectDescription, role, resumeData } = req.body;

    if (!aiClient.isReal()) {
      return res.json(mockProvider.getJSON({ endpoint: 'project-coach', projectName }));
    }

    const systemPrompt = `
${BASE_SYSTEM_PROMPT}
Analyze this project and prepare pitches, deep-dives, and potential interviewer trap questions.

You MUST return your response in the following JSON format:
{
  "projectName": "Project Name",
  "thirtySecondPitch": "Brief introductory elevator pitch",
  "sixtySecondExplanation": "Deeper explanation of structure and utility",
  "technicalAnswer": "Technical summary of architecture and patterns used",
  "architectureExplanation": "High level block overview",
  "databaseExplanation": "Database schemas and normalization",
  "apiExplanation": "Endpoints and security setup",
  "challengesFaced": "A major technical obstacle and how you overcame it",
  "improvements": "What you would improve with more time",
  "interviewerTrapQuestions": ["Tricky question 1", "Tricky question 2"],
  "bestAnswer": "Best response to handle the trap questions successfully"
}
`;

    const messages = [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: `Project: ${projectName}\nDescription: ${projectDescription}\nRole: ${role}` }
    ];

    logger.info(`Coaching project: ${projectName} via real AI...`);
    const response = await aiClient.chat({ messages, jsonMode: true });

    let cleanContent = response.content.trim();
    if (cleanContent.startsWith('```json')) cleanContent = cleanContent.slice(7);
    if (cleanContent.endsWith('```')) cleanContent = cleanContent.slice(0, -3);

    const parsed = JSON.parse(cleanContent.trim());
    return res.json(parsed);
  } catch (err) {
    next(err);
  }
});

// 7. POST /api/ai/generate-report
router.post('/generate-report', async (req, res, next) => {
  try {
    const { sessionData } = req.body;

    if (!aiClient.isReal()) {
      return res.json(mockProvider.getJSON({ endpoint: 'generate-report' }));
    }

    const systemPrompt = `
${BASE_SYSTEM_PROMPT}
Analyze the interview session data (questions, answers, scores) and provide an overall hiring readiness analysis.

You MUST return your response in the following JSON format:
{
  "overallScore": 78,
  "readinessLevel": "Almost Ready | Strong Candidate | Basic Prep",
  "hiringReadinessBadge": "Almost Ready | Strong Candidate | Basic Prep",
  "strengths": ["Strength 1", "Strength 2"],
  "weaknesses": ["Weakness 1", "Weakness 2"],
  "repeatedMistakes": ["Mistake 1", "Mistake 2"],
  "improvementPlan": ["Step 1", "Step 2"],
  "studyPlanDays": [
    { "day": 1, "topic": "Focus Topic", "hours": 2 }
  ],
  "questionsToPracticeAgain": ["Question 1", "Question 2"]
}
`;

    const messages = [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: `Session data: ${JSON.stringify(sessionData)}` }
    ];

    logger.info('Generating final report analysis via real AI...');
    const response = await aiClient.chat({ messages, jsonMode: true });

    let cleanContent = response.content.trim();
    if (cleanContent.startsWith('```json')) cleanContent = cleanContent.slice(7);
    if (cleanContent.endsWith('```')) cleanContent = cleanContent.slice(0, -3);

    const parsed = JSON.parse(cleanContent.trim());
    return res.json(parsed);
  } catch (err) {
    next(err);
  }
});

export default router;
