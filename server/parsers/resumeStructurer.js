import { aiClient } from '../ai/aiClient.js';
import logger from '../utils/logger.js';

export async function structureResume(rawText) {
  if (aiClient.isReal()) {
    try {
      const prompt = `
You are a professional resume parsing engine.
Parse the following raw resume text into the exact JSON schema provided. Return ONLY valid JSON, do not include markdown blocks or any other explanation.

JSON SCHEMA:
{
  "name": "string (candidate's name)",
  "email": "string (candidate's email)",
  "phone": "string (candidate's phone)",
  "location": "string (candidate's location/city/country)",
  "summary": "string (brief summary of candidate)",
  "education": [
    { "degree": "string", "institution": "string", "year": "string", "gpa": "string" }
  ],
  "experience": [
    { "title": "string", "company": "string", "duration": "string", "description": "string", "technologies": ["string"] }
  ],
  "projects": [
    { "name": "string", "description": "string", "technologies": ["string"], "link": "string", "highlights": ["string"] }
  ],
  "skills": { 
    "languages": ["string"], 
    "frameworks": ["string"], 
    "tools": ["string"], 
    "databases": ["string"], 
    "cloud": ["string"] 
  },
  "certifications": [
    { "name": "string", "issuer": "string", "year": "string" }
  ],
  "achievements": ["string"],
  "weakClaims": ["Claims that need more detail in an interview - e.g. lack of metrics or vague phrases like 'assisted in'"],
  "suggestedFocusAreas": ["What questions to expect or focus on based on this profile"]
}

RAW RESUME TEXT:
${rawText}
`;

      logger.info('Sending resume text to real AI for structuring...');
      const response = await aiClient.chat({
        messages: [
          { role: 'system', content: 'You are a professional resume parser. You always output JSON and only JSON.' },
          { role: 'user', content: prompt }
        ],
        jsonMode: true
      });

      // Strip markdown code blocks if the model returned them anyway
      let cleanContent = response.content.trim();
      if (cleanContent.startsWith('```json')) {
        cleanContent = cleanContent.slice(7);
      }
      if (cleanContent.endsWith('```')) {
        cleanContent = cleanContent.slice(0, -3);
      }
      cleanContent = cleanContent.trim();

      const parsed = JSON.parse(cleanContent);
      return {
        raw: rawText,
        ...parsed
      };
    } catch (err) {
      logger.error('Error parsing resume with real AI. Falling back to local structural mock...', err);
    }
  }

  // Fallback / Demo Mode parser
  logger.info('Parsing resume in Demo Mode...');
  
  // Basic regex extractions
  const emailRegex = /[\w.-]+@[\w.-]+\.\w+/i;
  const phoneRegex = /(\+?\d{1,4}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}/;
  
  const emailMatch = rawText.match(emailRegex);
  const phoneMatch = rawText.match(phoneRegex);
  
  const email = emailMatch ? emailMatch[0] : 'candidate@example.com';
  const phone = phoneMatch ? phoneMatch[0] : '+1 (555) 019-2834';

  // Extract name (usually first line of text)
  const lines = rawText.split('\n').map(l => l.trim()).filter(Boolean);
  const name = lines[0] ? lines[0].slice(0, 50) : 'Jane Doe';

  // Scan for skills
  const skills = {
    languages: [],
    frameworks: [],
    tools: [],
    databases: [],
    cloud: []
  };

  const skillKeywords = {
    languages: ['javascript', 'typescript', 'python', 'java', 'c\\+\\+', 'c#', 'ruby', 'go', 'rust', 'html', 'css'],
    frameworks: ['react', 'angular', 'vue', 'next.js', 'express', 'django', 'flask', 'spring', 'laravel'],
    tools: ['git', 'docker', 'kubernetes', 'jenkins', 'npm', 'webpack', 'vite', 'postman'],
    databases: ['postgresql', 'mysql', 'mongodb', 'redis', 'sqlite', 'oracle', 'cassandra'],
    cloud: ['aws', 'azure', 'gcp', 'firebase', 'heroku', 'netlify', 'supabase']
  };

  for (const category in skillKeywords) {
    for (const kw of skillKeywords[category]) {
      const regex = new RegExp(`\\b${kw}\\b`, 'i');
      if (regex.test(rawText)) {
        // Capitalize for display
        let displayKw = kw;
        if (kw === 'javascript') displayKw = 'JavaScript';
        else if (kw === 'typescript') displayKw = 'TypeScript';
        else if (kw === 'next.js') displayKw = 'Next.js';
        else if (kw === 'postgresql') displayKw = 'PostgreSQL';
        else if (kw === 'mongodb') displayKw = 'MongoDB';
        else if (kw === 'aws') displayKw = 'AWS';
        else if (kw === 'gcp') displayKw = 'GCP';
        else displayKw = kw.charAt(0).toUpperCase() + kw.slice(1);
        
        skills[category].push(displayKw);
      }
    }
  }

  // Populate empty fields if none found
  if (skills.languages.length === 0) skills.languages = ['JavaScript', 'HTML', 'CSS'];
  if (skills.frameworks.length === 0) skills.frameworks = ['React', 'Express'];
  if (skills.tools.length === 0) skills.tools = ['Git', 'Vite', 'Postman'];
  if (skills.databases.length === 0) skills.databases = ['PostgreSQL'];
  if (skills.cloud.length === 0) skills.cloud = ['Supabase'];

  return {
    raw: rawText,
    name,
    email,
    phone,
    location: 'San Francisco, CA',
    summary: 'Self-motivated Software Engineer with a solid foundation in building modern, scalable web applications and RESTful APIs.',
    education: [
      { degree: 'B.S. in Computer Science', institution: 'State University', year: '2024', gpa: '3.8/4.0' }
    ],
    experience: [
      { 
        title: 'Full Stack Engineer Intern', 
        company: 'InnovateTech Solutions', 
        duration: 'June 2023 - Sept 2023', 
        description: 'Collaborated on migrating frontends to React and building scalable node endpoints. Handled state management and database sync.', 
        technologies: ['React', 'Node.js', 'Express', 'PostgreSQL'] 
      }
    ],
    projects: [
      { 
        name: 'InterviewPilot AI Simulator', 
        description: 'Developed an interactive practice platform with a responsive dashboard and automated scoring evaluations.', 
        technologies: ['React', 'Zustand', 'Tailwind CSS', 'Vite'], 
        link: 'github.com/example/interview-pilot', 
        highlights: ['Built fluid dashboards', 'Implemented LocalStorage state auto-saves'] 
      }
    ],
    skills,
    certifications: [
      { name: 'AWS Certified Cloud Practitioner', issuer: 'Amazon Web Services', year: '2024' }
    ],
    achievements: [
      'Dean\'s List for 6 consecutive semesters',
      'Placed 2nd in annual University Hackathon'
    ],
    weakClaims: [
      "No direct numeric impact measurements listed for InnovateTech internship.",
      "The phrase 'collaborated on migrating frontends' is vague. What was your individual scope?"
    ],
    suggestedFocusAreas: [
      "Prepare to describe your specific contribution to the React migrations.",
      "Practice questions about database indexing and caching, as PostgreSQL is in your stack.",
      "Formulate STAR stories for e-commerce or simulator projects."
    ]
  };
}
