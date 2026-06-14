import logger from '../../utils/logger.js';

const MOCK_QUESTIONS = {
  frontend: [
    { question: "Explain the Virtual DOM and how React uses it for performance.", category: "React", difficulty: "medium", expectedKeywords: ["Virtual DOM", "reconciliation", "diffing", "fiber", "re-render"], estimatedAnswerTime: "2 minutes" },
    { question: "What is the difference between useEffect and useLayoutEffect?", category: "React", difficulty: "medium", expectedKeywords: ["painting", "render cycle", "DOM mutations", "asynchronous"], estimatedAnswerTime: "2 minutes" },
    { question: "How do you prevent unnecessary re-renders in React?", category: "Performance", difficulty: "hard", expectedKeywords: ["memo", "useCallback", "useMemo", "shouldComponentUpdate"], estimatedAnswerTime: "3 minutes" },
    { question: "Explain CSS Specificity and how the cascade works.", category: "CSS", difficulty: "easy", expectedKeywords: ["specificity weight", "important", "inline styles", "ids", "classes", "elements"], estimatedAnswerTime: "2 minutes" },
    { question: "What are closures in JavaScript and what is a practical use case for them?", category: "JavaScript", difficulty: "medium", expectedKeywords: ["lexical scope", "encapsulation", "state preservation", "private variables"], estimatedAnswerTime: "2 minutes" },
    { question: "How does the 'this' keyword work in JavaScript in different scopes?", category: "JavaScript", difficulty: "medium", expectedKeywords: ["execution context", "bind", "call", "apply", "arrow functions", "global scope"], estimatedAnswerTime: "3 minutes" },
    { question: "What is the Event Loop in JavaScript and how does it handle asynchronous code?", category: "JavaScript", difficulty: "hard", expectedKeywords: ["call stack", "callback queue", "microtasks", "macrotasks", "non-blocking"], estimatedAnswerTime: "3 minutes" },
    { question: "Explain the difference between client-side rendering (CSR) and server-side rendering (SSR).", category: "Architecture", difficulty: "medium", expectedKeywords: ["SEO", "initial load time", "hydration", "Vite", "Next.js"], estimatedAnswerTime: "2 minutes" },
    { question: "How would you optimize a slow React application?", category: "Performance", difficulty: "hard", expectedKeywords: ["code splitting", "lazy loading", "image optimization", "virtualization", "bundle analysis"], estimatedAnswerTime: "3 minutes" },
    { question: "What are Web Workers and when should you use them?", category: "Performance", difficulty: "hard", expectedKeywords: ["multi-threading", "background task", "main thread", "blocking UI", "postMessage"], estimatedAnswerTime: "3 minutes" },
    { question: "What is a Promise and what are its different states?", category: "JavaScript", difficulty: "easy", expectedKeywords: ["pending", "fulfilled", "rejected", "resolve", "reject", "async/await"], estimatedAnswerTime: "2 minutes" },
    { question: "Describe state management choices in React. When would you choose Zustand over Redux?", category: "React", difficulty: "medium", expectedKeywords: ["Zustand", "Redux Toolkit", "Context API", "global state", "boilerplate"], estimatedAnswerTime: "3 minutes" },
    { question: "How do you handle accessibility (a11y) in web development?", category: "Best Practices", difficulty: "easy", expectedKeywords: ["semantic HTML", "ARIA roles", "screen readers", "keyboard navigation", "alt attributes"], estimatedAnswerTime: "2 minutes" },
    { question: "Explain CORS and how to resolve CORS issues during development.", category: "Security", difficulty: "medium", expectedKeywords: ["Cross-Origin Resource Sharing", "Access-Control-Allow-Origin", "headers", "proxy", "middleware"], estimatedAnswerTime: "2 minutes" },
    { question: "What is the difference between state and props in React?", category: "React", difficulty: "easy", expectedKeywords: ["mutable", "immutable", "component level", "unidirectional data flow"], estimatedAnswerTime: "2 minutes" }
  ],
  backend: [
    { question: "Explain RESTful API design principles and common HTTP methods.", category: "API Design", difficulty: "easy", expectedKeywords: ["stateless", "resources", "GET", "POST", "PUT", "DELETE", "endpoints"], estimatedAnswerTime: "2 minutes" },
    { question: "What is the difference between SQL and NoSQL databases? When do you choose which?", category: "Database", difficulty: "medium", expectedKeywords: ["relational", "schema", "scaling", "ACID compliance", "flexibility"], estimatedAnswerTime: "3 minutes" },
    { question: "How does connection pooling work in database clients?", category: "Performance", difficulty: "medium", expectedKeywords: ["reusable connections", "overhead", "handshake", "max connections", "pg-pool"], estimatedAnswerTime: "2 minutes" },
    { question: "Explain the concept of database indexing. What are the downsides?", category: "Database", difficulty: "medium", expectedKeywords: ["B-Trees", "search performance", "write overhead", "storage", "primary key"], estimatedAnswerTime: "3 minutes" },
    { question: "What are transactions? Explain ACID properties.", category: "Database", difficulty: "hard", expectedKeywords: ["Atomicity", "Consistency", "Isolation", "Durability", "rollback", "commit"], estimatedAnswerTime: "3 minutes" },
    { question: "How do microservices communicate with each other? Compare synchronous vs asynchronous.", category: "Architecture", difficulty: "hard", expectedKeywords: ["gRPC", "HTTP/REST", "Message broker", "RabbitMQ", "Kafka", "loose coupling"], estimatedAnswerTime: "3 minutes" },
    { question: "Explain how JSON Web Tokens (JWT) are structured and verified.", category: "Security", difficulty: "medium", expectedKeywords: ["Header", "Payload", "Signature", "symmetric encryption", "stateless session"], estimatedAnswerTime: "2 minutes" },
    { question: "How do you protect database passwords in storage?", category: "Security", difficulty: "easy", expectedKeywords: ["bcrypt", "hashing", "salt", "rainbow tables", "one-way function"], estimatedAnswerTime: "2 minutes" },
    { question: "What is horizontal scaling versus vertical scaling?", category: "Infrastructure", difficulty: "easy", expectedKeywords: ["adding nodes", "increasing specs", "load balancer", "sharding"], estimatedAnswerTime: "2 minutes" },
    { question: "Explain caching strategies. What is cache invalidation and write-through?", category: "Performance", difficulty: "hard", expectedKeywords: ["Redis", "TTL", "cache hit/miss", "eviction policy", "LRU"], estimatedAnswerTime: "3 minutes" },
    { question: "How do you handle large file uploads in Node.js server?", category: "Streams", difficulty: "medium", expectedKeywords: ["streams", "buffer", "busboy", "multer", "chunks", "memory leak"], estimatedAnswerTime: "3 minutes" },
    { question: "Explain the difference between process and thread in Node.js.", category: "Runtime", difficulty: "hard", expectedKeywords: ["event loop", "single-threaded", "worker threads", "cluster module", "libuv"], estimatedAnswerTime: "3 minutes" },
    { question: "What is rate limiting and how do you implement it in a distributed system?", category: "Security", difficulty: "medium", expectedKeywords: ["token bucket", "sliding window", "Redis", "429 Too Many Requests"], estimatedAnswerTime: "2 minutes" },
    { question: "Explain the purpose of API Gateways in microservices architecture.", category: "Architecture", difficulty: "hard", expectedKeywords: ["routing", "authentication", "rate limiting", "load balancing", "reverse proxy"], estimatedAnswerTime: "3 minutes" },
    { question: "How do you write efficient SQL queries for pagination?", category: "Database", difficulty: "medium", expectedKeywords: ["LIMIT", "OFFSET", "keyset pagination", "cursor-based pagination", "performance"], estimatedAnswerTime: "3 minutes" }
  ],
  fullstack: [
    { question: "Explain the full flow of an HTTP request from browser entry to database retrieval and back.", category: "Architecture", difficulty: "medium", expectedKeywords: ["DNS lookup", "TCP handshake", "reverse proxy", "routing", "controller", "query execution"], estimatedAnswerTime: "3 minutes" },
    { question: "What is Server-Side Rendering (SSR) and how does it compare to Static Site Generation (SSG) in Next.js?", category: "React/Next.js", difficulty: "medium", expectedKeywords: ["getServerSideProps", "getStaticProps", "SEO", "build time", "runtime rendering"], estimatedAnswerTime: "3 minutes" },
    { question: "How do you structure database relations for a simple e-commerce system (users, orders, items)?", category: "Database", difficulty: "medium", expectedKeywords: ["one-to-many", "many-to-many", "foreign key", "join tables", "indexing"], estimatedAnswerTime: "3 minutes" },
    { question: "Explain how WebSockets differ from HTTP. When would you use WebSockets?", category: "Protocols", difficulty: "medium", expectedKeywords: ["persistent connection", "bidirectional", "handshake", "real-time", "socket.io"], estimatedAnswerTime: "2 minutes" },
    { question: "How do you secure a full-stack web application against OWASP Top 10 vulnerabilities like XSS and SQLi?", category: "Security", difficulty: "hard", expectedKeywords: ["input validation", "parameterized queries", "CSP headers", "escaping HTML", "helmet"], estimatedAnswerTime: "3 minutes" },
    { question: "Describe how Redux, Zustand, or Context API syncs state with a backend API database.", category: "State Management", difficulty: "medium", expectedKeywords: ["optimistic updates", "async thunks", "local cache", "React Query"], estimatedAnswerTime: "3 minutes" },
    { question: "How do you design an authentication system that supports both cookies (sessions) and tokens (JWT)?", category: "Security", difficulty: "hard", expectedKeywords: ["HttpOnly cookies", "SameSite", "local storage", "refresh tokens", "CSRF protection"], estimatedAnswerTime: "3 minutes" },
    { question: "What is containerization and why would you use Docker in development and production?", category: "DevOps", difficulty: "medium", expectedKeywords: ["environment parity", "images", "containers", "Dockerfiles", "port mapping"], estimatedAnswerTime: "2 minutes" },
    { question: "How do you optimize static asset loading in a modern web app?", category: "Performance", difficulty: "easy", expectedKeywords: ["CDN", "caching headers", "compression (gzip/brotli)", "lazy loading", "srcset"], estimatedAnswerTime: "2 minutes" },
    { question: "Explain how MVC (Model-View-Controller) architecture works in Express.", category: "Architecture", difficulty: "easy", expectedKeywords: ["separation of concerns", "router", "controller logic", "ORM/Model", "templates/views"], estimatedAnswerTime: "2 minutes" },
    { question: "Explain the CAP theorem and its significance in building distributed databases.", category: "Architecture", difficulty: "hard", expectedKeywords: ["Consistency", "Availability", "Partition Tolerance", "tradeoffs", "distributed system"], estimatedAnswerTime: "3 minutes" },
    { question: "How do you monitor and debug memory leaks in a full-stack node application?", category: "Diagnostics", difficulty: "hard", expectedKeywords: ["heap dump", "Chrome DevTools", "garbage collection", "memory profiler", "closures"], estimatedAnswerTime: "3 minutes" },
    { question: "What is database normalization and when should you intentionally denormalize?", category: "Database", difficulty: "medium", expectedKeywords: ["1NF/2NF/3NF", "redundancy", "read performance", "write updates", "document store"], estimatedAnswerTime: "3 minutes" },
    { question: "How do you manage environment variables safely across different stages (Dev, Staging, Prod)?", category: "DevOps", difficulty: "easy", expectedKeywords: ["dotenv", "secrets manager", "vault", ".env.local", "CI/CD pipeline"], estimatedAnswerTime: "2 minutes" },
    { question: "Explain GraphQL and how it compares to REST. What are the pros and cons?", category: "API Design", difficulty: "medium", expectedKeywords: ["single endpoint", "over-fetching", "schema", "queries/mutations", "caching difficulties"], estimatedAnswerTime: "3 minutes" }
  ]
};

// Default fallback list for roles not fully specified above
const DEFAULT_FALLBACK_QUESTIONS = [
  { question: "Tell me about a challenging technical problem you solved recently and how you approached it.", category: "Behavioral", difficulty: "medium", expectedKeywords: ["STAR method", "challenges", "resolution", "impact"], estimatedAnswerTime: "2 minutes" },
  { question: "How do you handle conflicting opinions in a engineering team?", category: "Behavioral", difficulty: "easy", expectedKeywords: ["empathy", "communication", "compromise", "collaboration"], estimatedAnswerTime: "2 minutes" },
  { question: "How do you keep your technical skills up to date?", category: "General", difficulty: "easy", expectedKeywords: ["learning", "documentation", "side projects", "articles"], estimatedAnswerTime: "2 minutes" },
  { question: "What is your process for testing code before pushing it to production?", category: "Best Practices", difficulty: "medium", expectedKeywords: ["unit tests", "integration tests", "CI/CD", "local QA"], estimatedAnswerTime: "2 minutes" },
  { question: "Explain the importance of version control. Describe your git branching strategy.", category: "Tools", difficulty: "easy", expectedKeywords: ["Git", "pull request", "rebase", "gitflow", "merge conflict"], estimatedAnswerTime: "2 minutes" },
  { question: "Describe a project you are most proud of. What was your role in it?", category: "Project", difficulty: "medium", expectedKeywords: ["ownership", "architecture", "individual contribution", "outcome"], estimatedAnswerTime: "3 minutes" },
  { question: "What is clean code to you, and how do you enforce it?", category: "Best Practices", difficulty: "easy", expectedKeywords: ["readability", "SOLID principles", "linting", "code reviews"], estimatedAnswerTime: "2 minutes" },
  { question: "Explain how you optimize query execution speed in database designs.", category: "Database", difficulty: "medium", expectedKeywords: ["explain plan", "indexes", "query optimization", "normalization"], estimatedAnswerTime: "3 minutes" },
  { question: "Describe a situation where a production system failed. How did you react and fix it?", category: "Behavioral", difficulty: "hard", expectedKeywords: ["post-mortem", "hotfix", "communication", "rollback", "root cause"], estimatedAnswerTime: "3 minutes" },
  { question: "What is the difference between authentication and authorization?", category: "Security", difficulty: "easy", expectedKeywords: ["identity", "permissions", "OAuth", "JWT", "roles"], estimatedAnswerTime: "2 minutes" },
  { question: "How do you handle tight deadlines and scope creeps?", category: "Behavioral", difficulty: "medium", expectedKeywords: ["prioritization", "communication", "MVP", "agile", "sprint planning"], estimatedAnswerTime: "2 minutes" },
  { question: "Explain MVC architecture pattern in 60 seconds.", category: "Architecture", difficulty: "easy", expectedKeywords: ["Model", "View", "Controller", "separation of concerns"], estimatedAnswerTime: "2 minutes" },
  { question: "What is a load balancer and how does it distribute traffic?", category: "Infrastructure", difficulty: "medium", expectedKeywords: ["round robin", "least connections", "redundancy", "IP hashing"], estimatedAnswerTime: "2 minutes" },
  { question: "Explain SOLID principles in short.", category: "Architecture", difficulty: "hard", expectedKeywords: ["Single Responsibility", "Open-Closed", "Liskov Substitution", "Interface Segregation", "Dependency Inversion"], estimatedAnswerTime: "3 minutes" },
  { question: "What do you understand by continuous integration and continuous deployment (CI/CD)?", category: "DevOps", difficulty: "easy", expectedKeywords: ["automated pipelines", "GitHub Actions", "testing", "deployment", "canary release"], estimatedAnswerTime: "2 minutes" }
];

function getQuestionsByRole(role) {
  const normRole = (role || '').toLowerCase();
  if (normRole.includes('frontend')) return MOCK_QUESTIONS.frontend;
  if (normRole.includes('backend')) return MOCK_QUESTIONS.backend;
  if (normRole.includes('fullstack') || normRole.includes('full stack')) return MOCK_QUESTIONS.fullstack;
  
  // Return a combination of fallback + customized questions
  return DEFAULT_FALLBACK_QUESTIONS;
}

export const mockProvider = {
  getJSON: (params) => {
    const isQuestionRequest = params.endpoint === 'interview-question';
    const isEvaluationRequest = params.endpoint === 'evaluate-answer';
    const isReportRequest = params.endpoint === 'generate-report';
    const isSkillRequest = params.endpoint === 'skill-coach';
    const isProjectRequest = params.endpoint === 'project-coach';
    const isStudyRequest = params.endpoint === 'generate-study-plan';

    if (isQuestionRequest) {
      const qList = getQuestionsByRole(params.role);
      const qIndex = (params.questionNumber - 1) % qList.length;
      const baseQ = qList[qIndex];
      return {
        question: baseQ.question,
        reason: `Chosen to test the category of ${baseQ.category} for your ${params.role || 'Software Engineer'} target.`,
        category: baseQ.category,
        difficulty: baseQ.difficulty,
        expectedKeywords: baseQ.expectedKeywords,
        followUpPossible: true,
        estimatedAnswerTime: baseQ.estimatedAnswerTime,
        hints: ["Think about why you need this concept in daily code.", "Mention time/space complexity if applicable."],
        isResumeSpecific: false,
        warning: "This is a practice simulation. Do not use in real interviews."
      };
    }

    if (isEvaluationRequest) {
      const userText = params.userAnswer || '';
      // Dynamically compute score based on length of response and basic keywords matched
      let score = 55;
      if (userText.length > 50) score += 10;
      if (userText.length > 200) score += 10;
      if (userText.includes('because') || userText.includes('example')) score += 10;
      score = Math.min(score, 98);

      return {
        score,
        breakdown: {
          relevance: Math.min(score + 5, 100),
          clarity: Math.max(score - 5, 60),
          technicalAccuracy: Math.min(score, 95),
          confidence: 80,
          structure: 75,
          keywordUsage: Math.max(score - 10, 50)
        },
        readinessLevel: score >= 85 ? "Strong Candidate" : score >= 70 ? "Almost Ready" : "Basic Prep",
        goodPoints: ["You structured your response step-by-step.", "You spoke with good vocabulary."],
        weakPoints: ["Could use deeper details or practical scenarios.", "Add more context about dependencies."],
        mistakes: userText.length < 30 ? ["Answer is very short. Aim for structured descriptions."] : [],
        betterAnswer: `Here is a refined version: 'When discussing this, start with a 1-sentence definition, followed by how you applied it in your projects, and finish with the trade-offs.'`,
        shortAnswer: "A summary: focus on definition, examples, and trade-offs.",
        professionalAnswer: `A senior-level answer: 'Using this approach ensures high performance. In my experience, scaling was enabled by caching and indexing, avoiding common bottlenecks.'`,
        keywordsToRemember: ["architecture", "complexity", "scalability"],
        missingKeywords: ["scalability"],
        nextFollowUpQuestion: `Interesting. How would you solve this when scaling to 10,000 concurrent requests?`,
        teachingNote: "Focus on optimization patterns and concurrency.",
        encouragement: "Solid progress. Reflect on structural clarity and try this topic again."
      };
    }

    if (isSkillRequest) {
      return {
        skillName: params.skill || "Skill Practice",
        what: `This refers to core engineering concepts, utilities, or workflows related to ${params.skill || 'development'}.`,
        why: "Interviewers want to see if you have hands-on experience and understand optimal configurations.",
        howYouUsedIt: "Based on your background, you can mention applying this in projects to optimize speed, enhance readability, or secure APIs.",
        realWorldUsage: "Deployed at scale to automate testing, build routes, or index relational data.",
        conceptsToKnow: ["Fundamentals", "Configuration", "Scaling", "Error handling"],
        interviewQuestions: [
          { question: `What is the most common issue you encounter when using ${params.skill || 'this'}?`, answer: "The most common issue is configuration mismatches or race conditions, which is solved by proper monitoring.", difficulty: "easy" },
          { question: `Explain the lifecycle of ${params.skill || 'this'}.`, answer: "It goes through initialization, execution, caching, and cleanup stages.", difficulty: "medium" }
        ],
        practiceTask: `Create a small test playground file using ${params.skill || 'this'} and verify its execution under stress.`,
        confidenceChecklist: [`I can define ${params.skill}`, "I can write basic setups", "I can troubleshoot issues"]
      };
    }

    if (isProjectRequest) {
      return {
        projectName: params.projectName || "E-Commerce System",
        thirtySecondPitch: `I built ${params.projectName || 'this project'} to solve deployment bottlenecks and provide a responsive dashboard. It handles live feeds and syncs data to a cloud database.`,
        sixtySecondExplanation: `This project is a multi-tier system built using React, Node, and SQL. It handles authentication securely, caches responses to reduce latency, and is containerized for easy deployments.`,
        technicalAnswer: `The architecture uses a RESTful controller-service pattern on the backend, with React Hooks and Zustand for the UI. Real-time updates are pushed through WebSockets.`,
        architectureExplanation: `Client requests are load-balanced and proxy-routed. The database stores relational records with specific indexes to keep queries below 50ms.`,
        databaseExplanation: "Features normal relational schemas up to 3NF, using join tables and indexes for fast retrievals.",
        apiExplanation: "Exposes JSON-based endpoints with JWT security validation and rate-limiting middleware protections.",
        challengesFaced: "Synchronizing state across client tabs and handling concurrent updates. We solved this by using Optimistic Updates and WebSocket triggers.",
        improvements: "Adding comprehensive integration tests and moving static resources to a globally cached CDN.",
        interviewerTrapQuestions: [
          "How did you prevent race conditions when updating quantities?",
          "Why did you choose SQL over a NoSQL document database here?"
        ],
        bestAnswer: "We chose SQL due to strict transaction requirements and relational integrity, preventing inconsistent order processing."
      };
    }

    if (isStudyRequest) {
      return {
        plan: {
          overview: `7-day targeted schedule to prepare you for a ${params.role || 'Software Developer'} role.`,
          weeklyGoal: "Master core technical patterns and practice resume-specific questions.",
          days: [
            { day: 1, focus: "Fundamental Concepts & Roles", topics: ["Scope & Closures", "Design Patterns"], practiceQuestions: ["What is the event loop?", "How does 'this' work?"], resources: ["MDN Docs", "Javascript.info"], estimatedHours: 2, milestone: "Solve 5 practice loops" },
            { day: 2, focus: "Framework Internals", topics: ["Rendering cycles", "State Sync"], practiceQuestions: ["Explain reconciliation."], resources: ["Official docs"], estimatedHours: 2, milestone: "Build standard flow components" },
            { day: 3, focus: "Database & API Design", topics: ["Indexes", "REST vs GraphQL"], practiceQuestions: ["Compare SQL and NoSQL."], resources: ["Database design tutorials"], estimatedHours: 2, milestone: "Write optimized schemas" },
            { day: 4, focus: "Security & Performance", topics: ["JWT", "CORS", "Caching"], practiceQuestions: ["How does rate limiting work?"], resources: ["OWASP guides"], estimatedHours: 2, milestone: "Apply security middleware" },
            { day: 5, focus: "Project Pitching", topics: ["STAR format", "Challenges"], practiceQuestions: ["Pitch your core project."], resources: ["STAR framework docs"], estimatedHours: 2, milestone: "Practice trap questions" },
            { day: 6, focus: "Behavioral & HR Prep", topics: ["Conflict resolution", "Career goals"], practiceQuestions: ["How do you handle deadlines?"], resources: ["HR interview prep guides"], estimatedHours: 2, milestone: "Draft 3 STAR stories" },
            { day: 7, focus: "Mock Interviews & Review", topics: ["Review weak claims", "Full mock session"], practiceQuestions: ["Random mock set"], resources: ["InterviewPilot room"], estimatedHours: 3, milestone: "Achieve average score > 75%" }
          ]
        },
        readinessProjection: "Ready in 7 days for intermediate-level interviews",
        prioritySkills: ["API Design", "Optimization", "Behavioral delivery"]
      };
    }

    if (isReportRequest) {
      return {
        overallScore: 78,
        readinessLevel: "Almost Ready",
        hiringReadinessBadge: "Almost Ready",
        strengths: ["Clear structuring of technical terms", "Good vocabulary use", "Consistent pacing"],
        weaknesses: ["Missing specific keyword mappings", "Vague STAR behavioral layouts"],
        repeatedMistakes: ["Failed to mention scalability", "Overlooked database constraints"],
        improvementPlan: [
          "Study caching layers and database indexing patterns.",
          "Restructure behavioral answers using the STAR method (Situation, Task, Action, Result).",
          "Conduct 3 focus reviews on weaker skills."
        ],
        studyPlanDays: [
          { day: 1, topic: "STAR behavioral restructuring", hours: 2 },
          { day: 2, topic: "Caching and Redis systems", hours: 2 },
          { day: 3, topic: "SQL join optimizations", hours: 2 }
        ],
        questionsToPracticeAgain: [
          "Explain the difference between SQL and NoSQL databases.",
          "Describe how you optimized database indexes in your project."
        ]
      };
    }

    return {
      message: "This is a practice simulation. Do not use in real interviews.",
      text: "Understood. Let's proceed. What topic would you like to review next?"
    };
  },

  chat: async (params) => {
    // Simulate API delay
    await new Promise((resolve) => setTimeout(resolve, 900));
    
    // Check if this is a request to evaluate an answer
    if (params.messages && params.messages.length > 0) {
      const lastMsg = params.messages[params.messages.length - 1].content;
      
      // Check for evaluate instruction
      if (lastMsg.includes('evaluate-answer') || lastMsg.includes('score')) {
        return {
          content: JSON.stringify(mockProvider.getJSON({ endpoint: 'evaluate-answer', userAnswer: lastMsg }))
        };
      }
    }
    
    return {
      content: "Hello! I am your AI interviewer. Let's practice. What is your name and the role you are preparing for? This is a practice simulation. Do not use in real interviews."
    };
  },

  stream: async (params, res) => {
    const responseObject = mockProvider.getJSON(params);

    // Stream simulation: Write character-by-character
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');

    const jsonString = JSON.stringify(responseObject);
    const chunkSize = 5; // Send 5 characters at a time
    let index = 0;

    const interval = setInterval(() => {
      if (index >= jsonString.length) {
        res.write('data: [DONE]\n\n');
        clearInterval(interval);
        res.end();
        return;
      }
      
      const chunk = jsonString.slice(index, index + chunkSize);
      index += chunkSize;
      
      res.write(`data: ${JSON.stringify({ chunk })}\n\n`);
    }, 30);

    res.on('close', () => {
      clearInterval(interval);
    });
  }
};

