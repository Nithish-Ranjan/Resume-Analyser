import type {
  CareerRecommendation,
  RoadmapStep,
  SkillGapItem,
} from '../types/analysis';

export type RoadmapDuration = 7 | 15 | 30;

export interface AIToolRecommendation {
  name: string;
  category: string;
  helpText: string;
  url: string;
}

export interface YouTubeResource {
  channelName: string;
  topicTitle: string;
  url: string;
}

export interface DayTask {
  id: string;
  text: string;
}

export interface DayPlan {
  dayNumber: number;
  phase: 'Beginner' | 'Intermediate' | 'Advanced';
  phaseTitle: string;
  topic: string;
  dailyGoal: string;
  skillsCovered: string[];
  tasks: DayTask[];
  aiTools: AIToolRecommendation[];
  youtubeResources: YouTubeResource[];
}

// Curated verified educational channels
const YT_CHANNELS: Record<string, { name: string; handle: string }> = {
  freeCodeCamp: { name: 'freeCodeCamp.org', handle: '@freecodecamp' },
  techWithTim: { name: 'Tech With Tim', handle: '@TechWithTim' },
  programmingWithMosh: { name: 'Programming with Mosh', handle: '@programmingwithmosh' },
  coreySchafer: { name: 'Corey Schafer', handle: '@coreyms' },
  fireship: { name: 'Fireship', handle: '@Fireship' },
  traversyMedia: { name: 'Traversy Media', handle: '@traversymedia' },
  webDevSimplified: { name: 'Web Dev Simplified', handle: '@WebDevSimplified' },
  statQuest: { name: 'StatQuest with Josh Starmer', handle: '@statquest' },
  alexTheAnalyst: { name: 'Alex The Analyst', handle: '@AlexTheAnalyst' },
  krishNaik: { name: 'Krish Naik', handle: '@krishnaik06' },
  networkChuck: { name: 'NetworkChuck', handle: '@NetworkChuck' },
  husseinNasser: { name: 'Hussein Nasser', handle: '@hnasr' },
};

function getYouTubeSearchUrl(channelHandle: string, query: string): string {
  // Directly targets YouTube's official channel search for verified tutorials
  return `https://www.youtube.com/${channelHandle}/search?query=${encodeURIComponent(query)}`;
}

// Curated AI tools with verified URLs and practical student guidance
const AI_TOOLS: Record<string, AIToolRecommendation> = {
  copilot: {
    name: 'GitHub Copilot',
    category: 'Code Completion',
    helpText: 'Autocomplete functions, generate docstrings, and write unit tests in your IDE.',
    url: 'https://github.com/features/copilot',
  },
  chatgpt: {
    name: 'ChatGPT',
    category: 'Concept & Debugging',
    helpText: 'Ask for step-by-step logic breakdowns, code explanations, and edge-case testing.',
    url: 'https://chatgpt.com',
  },
  cursor: {
    name: 'Cursor AI',
    category: 'AI Code Editor',
    helpText: 'Refactor complex code, search across repos, and edit files using conversational AI.',
    url: 'https://cursor.com',
  },
  colab: {
    name: 'Google Colab',
    category: 'Cloud Notebooks',
    helpText: 'Run Python drills and machine learning pipelines in free cloud GPUs with Gemini assistance.',
    url: 'https://colab.research.google.com',
  },
  postman: {
    name: 'Postman AI (Postbot)',
    category: 'API Testing',
    helpText: 'Auto-generate mock endpoints, test suites, and API documentation with one prompt.',
    url: 'https://www.postman.com',
  },
  v0: {
    name: 'v0 by Vercel',
    category: 'UI Generation',
    helpText: 'Generate modern React and Tailwind CSS components instantly from descriptions.',
    url: 'https://v0.dev',
  },
  huggingface: {
    name: 'Hugging Face',
    category: 'Models & Datasets',
    helpText: 'Explore pre-trained transformers, test pipelines in browser, and deploy demo spaces.',
    url: 'https://huggingface.co',
  },
  phind: {
    name: 'Phind Developer AI',
    category: 'Technical Search',
    helpText: 'Search documentation, solve library incompatibilities, and inspect code examples.',
    url: 'https://www.phind.com',
  },
  dockerHub: {
    name: 'Docker Scout',
    category: 'Container Security',
    helpText: 'Analyze Docker images for vulnerabilities and optimize multi-stage build layers.',
    url: 'https://hub.docker.com',
  },
};

interface SkillTopicProfile {
  title: string;
  goal: string;
  tasks: string[];
  tools: AIToolRecommendation[];
  ytChannelKey: string;
  ytQuery: string;
}

// Maps common skill keywords to curated day templates
const TOPIC_KNOWLEDGE_BASE: Record<string, SkillTopicProfile> = {
  fastapi: {
    title: 'FastAPI REST Architecture & Validation',
    goal: 'Build asynchronous REST endpoints with Pydantic schema validation and dependency injection.',
    tasks: [
      'Define Pydantic request and response models with custom field validators.',
      'Implement async route handlers with query, path, and body parameters.',
      'Test endpoints using interactive Swagger docs (/docs) and pytest.',
    ],
    tools: [AI_TOOLS.postman, AI_TOOLS.copilot],
    ytChannelKey: 'freeCodeCamp',
    ytQuery: 'FastAPI full course Python',
  },
  docker: {
    title: 'Docker Containerization & Multi-stage Builds',
    goal: 'Containerize backend applications and isolate environments with multi-stage Dockerfiles.',
    tasks: [
      'Write an optimized multi-stage Dockerfile minimizing final image size.',
      'Configure .dockerignore to exclude virtual environments and cache directories.',
      'Run and inspect containers locally with port mapping and environment variables.',
    ],
    tools: [AI_TOOLS.dockerHub, AI_TOOLS.phind],
    ytChannelKey: 'networkChuck',
    ytQuery: 'Docker containerization tutorial',
  },
  kubernetes: {
    title: 'Kubernetes Pods, Deployments & Services',
    goal: 'Understand container orchestration, create Deployment manifests, and expose services.',
    tasks: [
      'Write YAML manifests for a Deployment with resource limits and replicas.',
      'Define a ClusterIP/NodePort Service to route traffic to active pods.',
      'Deploy and verify pods using minikube or kind on your local machine.',
    ],
    tools: [AI_TOOLS.chatgpt, AI_TOOLS.phind],
    ytChannelKey: 'techWithTim',
    ytQuery: 'Kubernetes for beginners tutorial',
  },
  postgresql: {
    title: 'PostgreSQL Relational Design & Indexing',
    goal: 'Design normalized relational schemas, write complex joins, and optimize query plans.',
    tasks: [
      'Design a normalized relational schema with primary and foreign key constraints.',
      'Write multi-table JOINs and window functions for analytics aggregation.',
      'Analyze query execution plans using EXPLAIN ANALYZE and add B-tree indexes.',
    ],
    tools: [AI_TOOLS.phind, AI_TOOLS.chatgpt],
    ytChannelKey: 'husseinNasser',
    ytQuery: 'PostgreSQL database design indexing',
  },
  sql: {
    title: 'Advanced SQL Querying & Data Modeling',
    goal: 'Master aggregation, CTEs, subqueries, and window functions for business logic.',
    tasks: [
      'Write Common Table Expressions (WITH clauses) for complex data pipelines.',
      'Use ROW_NUMBER, RANK, and PARTITION BY to solve ranking problems.',
      'Optimize slow-running subqueries with proper indexing strategies.',
    ],
    tools: [AI_TOOLS.chatgpt, AI_TOOLS.copilot],
    ytChannelKey: 'alexTheAnalyst',
    ytQuery: 'SQL tutorial for data analysis',
  },
  redis: {
    title: 'Redis In-Memory Caching & Session Storage',
    goal: 'Implement low-latency caching and rate limiting with key-value data structures.',
    tasks: [
      'Connect an application cache layer with key expiration (TTL) strategies.',
      'Use Redis Hashes, Sets, and Sorted Sets for real-time leaderboards.',
      'Implement an API rate-limiter using Redis atomic increment operations.',
    ],
    tools: [AI_TOOLS.phind, AI_TOOLS.copilot],
    ytChannelKey: 'fireship',
    ytQuery: 'Redis in 100 seconds caching',
  },
  react: {
    title: 'React Component Architecture & Hooks',
    goal: 'Build modular UI components with useState, useEffect, and custom hooks.',
    tasks: [
      'Deconstruct a complex page into reusable, typed functional components.',
      'Manage asynchronous server data and loading states using custom hooks.',
      'Optimize re-renders with React.memo and useCallback where appropriate.',
    ],
    tools: [AI_TOOLS.v0, AI_TOOLS.cursor],
    ytChannelKey: 'webDevSimplified',
    ytQuery: 'React tutorial for beginners',
  },
  typescript: {
    title: 'TypeScript Type Safety & Generics',
    goal: 'Eliminate runtime bugs using strict TypeScript interfaces, unions, and generic functions.',
    tasks: [
      'Define strict interfaces for API contracts, domain entities, and component props.',
      'Implement generic utility functions with type constraints (extends).',
      'Configure tsconfig.json with strict type-checking flags.',
    ],
    tools: [AI_TOOLS.cursor, AI_TOOLS.copilot],
    ytChannelKey: 'programmingWithMosh',
    ytQuery: 'TypeScript tutorial for beginners',
  },
  git: {
    title: 'Git Version Control & Branching Workflows',
    goal: 'Master feature branching, interactive rebase, pull requests, and merge conflict resolution.',
    tasks: [
      'Set up a repository with branch protection rules and clean commit conventions.',
      'Practice resolving three-way merge conflicts using git merge and git rebase.',
      'Write structured Pull Requests with clear motivation and test evidence.',
    ],
    tools: [AI_TOOLS.chatgpt, AI_TOOLS.copilot],
    ytChannelKey: 'coreySchafer',
    ytQuery: 'Git tutorial GitHub for beginners',
  },
  machinelearning: {
    title: 'Machine Learning Pipelines & Evaluation',
    goal: 'Train, validate, and evaluate predictive models with scikit-learn and cross-validation.',
    tasks: [
      'Perform exploratory data analysis and handle missing values/scaling.',
      'Train baseline classifiers and tune hyperparameters with GridSearchCV.',
      'Evaluate model performance using Confusion Matrix, ROC-AUC, and F1-score.',
    ],
    tools: [AI_TOOLS.colab, AI_TOOLS.chatgpt],
    ytChannelKey: 'statQuest',
    ytQuery: 'Machine learning fundamentals StatQuest',
  },
  deeplearning: {
    title: 'Deep Learning & Neural Network Architectures',
    goal: 'Build and train neural network models with PyTorch or TensorFlow.',
    tasks: [
      'Construct a feedforward network with custom activation and dropout layers.',
      'Implement a clean training loop with backpropagation, loss, and optimizer.',
      'Monitor training loss and prevent overfitting using early stopping.',
    ],
    tools: [AI_TOOLS.colab, AI_TOOLS.huggingface],
    ytChannelKey: 'krishNaik',
    ytQuery: 'Deep learning PyTorch tutorial',
  },
  nlp: {
    title: 'Natural Language Processing & LLM Integration',
    goal: 'Process text corpora and build generative AI applications with LLMs and embeddings.',
    tasks: [
      'Tokenize and embed text using pre-trained sentence transformer models.',
      'Implement semantic search or RAG (Retrieval-Augmented Generation) with vector storage.',
      'Prompt-engineer LLM calls with structured JSON output enforcement.',
    ],
    tools: [AI_TOOLS.huggingface, AI_TOOLS.chatgpt],
    ytChannelKey: 'krishNaik',
    ytQuery: 'LangChain RAG LLM tutorial',
  },
  testing: {
    title: 'Automated Testing, PyTest & Mocking',
    goal: 'Write thorough unit and integration tests with pytest, fixtures, and mock assertions.',
    tasks: [
      'Write parameterized unit tests covering boundary conditions and edge cases.',
      'Use pytest fixtures for database setup, teardown, and test clients.',
      'Mock external third-party HTTP requests using pytest-mock.',
    ],
    tools: [AI_TOOLS.copilot, AI_TOOLS.phind],
    ytChannelKey: 'coreySchafer',
    ytQuery: 'Python pytest unit testing tutorial',
  },
  ci_cd: {
    title: 'CI/CD Pipelines with GitHub Actions',
    goal: 'Automate linting, testing, and container deployment upon every commit.',
    tasks: [
      'Create a GitHub Actions workflow YAML that triggers on push and pull requests.',
      'Set up matrix builds to run unit tests across multiple runtime versions.',
      'Store sensitive credentials securely using GitHub Repository Secrets.',
    ],
    tools: [AI_TOOLS.copilot, AI_TOOLS.phind],
    ytChannelKey: 'techWithTim',
    ytQuery: 'GitHub Actions CI CD tutorial',
  },
};

function findKnowledgeProfile(skillName: string): SkillTopicProfile | null {
  const lower = skillName.toLowerCase().replace(/[^a-z0-9]/g, '');
  for (const [key, profile] of Object.entries(TOPIC_KNOWLEDGE_BASE)) {
    if (lower.includes(key) || key.includes(lower)) {
      return profile;
    }
  }
  // Check common tech abbreviations
  if (lower.includes('api') || lower.includes('rest')) return TOPIC_KNOWLEDGE_BASE.fastapi;
  if (lower.includes('db') || lower.includes('database')) return TOPIC_KNOWLEDGE_BASE.postgresql;
  if (lower.includes('ai') || lower.includes('llm')) return TOPIC_KNOWLEDGE_BASE.nlp;
  if (lower.includes('cloud') || lower.includes('aws') || lower.includes('devops')) return TOPIC_KNOWLEDGE_BASE.docker;
  if (lower.includes('frontend') || lower.includes('ui')) return TOPIC_KNOWLEDGE_BASE.react;
  return null;
}

/**
 * Generates a tailored Day-by-Day learning plan for the candidate
 * based on their selected career recommendation, actual missing skills, and chosen duration.
 */
export function generatePersonalizedDayPlan(
  role: CareerRecommendation,
  skillGaps: SkillGapItem[],
  existingSkills: string[],
  macroSteps: RoadmapStep[],
  duration: RoadmapDuration
): DayPlan[] {
  // 1. Gather prioritized missing and improvement skills
  const missingSkillsForRole = [...role.missing_skills];
  const missingGaps = skillGaps
    .filter((g) => g.status === 'missing' || g.status === 'needs_improvement')
    .sort((a, b) => {
      const pMap = { high: 0, medium: 1, low: 2 };
      return pMap[a.priority] - pMap[b.priority];
    })
    .map((g) => g.skill);

  // Deduplicate targeted skills
  const targetSkills = Array.from(
    new Set([...missingSkillsForRole, ...missingGaps])
  );
  if (targetSkills.length === 0) {
    targetSkills.push('Modern Software Architecture', 'REST APIs', 'Containerization', 'Automated Testing');
  }

  // 2. Identify suggested project and existing strengths
  const capstoneProject =
    role.suggested_projects[0] ||
    macroSteps[macroSteps.length - 1]?.project_suggestion ||
    `${role.role_title} Full-Stack Production Portfolio`;

  const primaryStrength = existingSkills[0] || 'Core Programming Fundamentals';

  const dayPlans: DayPlan[] = [];

  // 3. Determine phase splits based on duration
  // 7 days: 2 Beginner, 3 Intermediate, 2 Advanced
  // 15 days: 4 Beginner, 7 Intermediate, 4 Advanced
  // 30 days: 8 Beginner, 14 Intermediate, 8 Advanced
  let beginnerDays = 2;
  let advancedDays = 2;
  if (duration === 15) {
    beginnerDays = 4;
    advancedDays = 4;
  } else if (duration === 30) {
    beginnerDays = 8;
    advancedDays = 8;
  }
  const intermediateDays = duration - beginnerDays - advancedDays;

  for (let day = 1; day <= duration; day++) {
    let phase: 'Beginner' | 'Intermediate' | 'Advanced' = 'Beginner';
    let phaseTitle = 'Phase 1: Foundations & Architecture';

    if (day > beginnerDays && day <= beginnerDays + intermediateDays) {
      phase = 'Intermediate';
      phaseTitle = 'Phase 2: Core Missing Skills & Deep Dives';
    } else if (day > beginnerDays + intermediateDays) {
      phase = 'Advanced';
      phaseTitle = 'Phase 3: Production Project, Testing & Capstone';
    }

    // Determine targeted skill for this day
    const skillIndex = (day - 1) % targetSkills.length;
    const currentSkill = targetSkills[skillIndex];
    const kb = findKnowledgeProfile(currentSkill);

    let topic = '';
    let dailyGoal = '';
    let tasks: DayTask[] = [];
    let tools: AIToolRecommendation[] = [];
    let ytResources: YouTubeResource[] = [];
    const skillsCovered: string[] = [currentSkill];

    if (phase === 'Beginner') {
      if (day === 1) {
        topic = `Developer Environment Setup & ${role.role_title} Prerequisites`;
        dailyGoal = `Configure an isolated development workspace, linters, and runtime tools tailored for ${role.role_title}.`;
        tasks = [
          { id: `d${day}-t1`, text: `Set up local environment, package manager, and IDE extensions for ${role.role_title}.` },
          { id: `d${day}-t2`, text: `Review repository structure and establish Git branching conventions.` },
          { id: `d${day}-t3`, text: `Build a clean "Hello World" service linking your existing experience in ${primaryStrength}.` },
        ];
        tools = [AI_TOOLS.cursor, AI_TOOLS.chatgpt];
        ytResources = [
          {
            channelName: YT_CHANNELS.freeCodeCamp.name,
            topicTitle: `${role.role_title} Developer Roadmap & Setup`,
            url: getYouTubeSearchUrl(YT_CHANNELS.freeCodeCamp.handle, `${role.role_title} beginner roadmap setup`),
          },
        ];
      } else {
        topic = kb ? `${kb.title} — Foundations` : `Core Concepts of ${currentSkill}`;
        dailyGoal = `Understand foundational syntax, design patterns, and conventions of ${currentSkill}.`;
        tasks = [
          { id: `d${day}-t1`, text: `Read documentation and implement 3 foundational code snippets for ${currentSkill}.` },
          { id: `d${day}-t2`, text: `Write clean, typed functions and handle input validation.` },
          { id: `d${day}-t3`, text: `Run interactive debugging sessions to trace variable state.` },
        ];
        tools = [AI_TOOLS.copilot, AI_TOOLS.phind];
        ytResources = [
          {
            channelName: kb ? YT_CHANNELS[kb.ytChannelKey]?.name || YT_CHANNELS.freeCodeCamp.name : YT_CHANNELS.freeCodeCamp.name,
            topicTitle: `${currentSkill} Essentials for Beginners`,
            url: getYouTubeSearchUrl(
              kb ? YT_CHANNELS[kb.ytChannelKey]?.handle || YT_CHANNELS.freeCodeCamp.handle : YT_CHANNELS.freeCodeCamp.handle,
              `${currentSkill} tutorial beginner`
            ),
          },
        ];
      }
    } else if (phase === 'Intermediate') {
      topic = kb ? kb.title : `Practical Implementation of ${currentSkill}`;
      dailyGoal = kb ? kb.goal : `Apply ${currentSkill} to solve real-world problems and build working features.`;
      tasks = kb
        ? kb.tasks.map((t, idx) => ({ id: `d${day}-t${idx + 1}`, text: t }))
        : [
            { id: `d${day}-t1`, text: `Design modular components/services utilizing ${currentSkill}.` },
            { id: `d${day}-t2`, text: `Integrate with database or API storage layer with proper error handling.` },
            { id: `d${day}-t3`, text: `Write automated tests verifying typical and error execution paths.` },
          ];
      tools = kb?.tools && kb.tools.length > 0 ? kb.tools : [AI_TOOLS.copilot, AI_TOOLS.chatgpt];
      ytResources = [
        {
          channelName: kb ? YT_CHANNELS[kb.ytChannelKey]?.name || YT_CHANNELS.fireship.name : YT_CHANNELS.programmingWithMosh.name,
          topicTitle: kb ? kb.ytQuery : `${currentSkill} In-Depth Practical Guide`,
          url: getYouTubeSearchUrl(
            kb ? YT_CHANNELS[kb.ytChannelKey]?.handle || YT_CHANNELS.fireship.handle : YT_CHANNELS.programmingWithMosh.handle,
            kb ? kb.ytQuery : `${currentSkill} practical tutorial`
          ),
        },
      ];
    } else {
      // Advanced Phase: Capstone, Testing, Deployment, Performance
      const advancedDayIndex = day - (beginnerDays + intermediateDays);
      if (advancedDayIndex === 1) {
        topic = `Capstone Architecture: ${capstoneProject.split('—')[0].trim()}`;
        dailyGoal = `Scaffold the architecture for the ${role.role_title} capstone project integrating all learned skills.`;
        tasks = [
          { id: `d${day}-t1`, text: `Draft system design diagram and API schema contracts.` },
          { id: `d${day}-t2`, text: `Initialize repository with modular services and database migrations.` },
          { id: `d${day}-t3`, text: `Implement core business logic endpoints.` },
        ];
        tools = [AI_TOOLS.cursor, AI_TOOLS.postman];
        ytResources = [
          {
            channelName: YT_CHANNELS.freeCodeCamp.name,
            topicTitle: `Full Stack ${role.role_title} Capstone Architecture`,
            url: getYouTubeSearchUrl(YT_CHANNELS.freeCodeCamp.handle, `build full stack ${role.role_title} project`),
          },
        ];
      } else if (advancedDayIndex === advancedDays) {
        topic = `Production Deployment, Documentation & Resume Showcase`;
        dailyGoal = `Deploy the capstone project live, write a comprehensive README, and translate achievements into resume bullets.`;
        tasks = [
          { id: `d${day}-t1`, text: `Deploy project to a live hosting platform (e.g. Render, Vercel, or AWS).` },
          { id: `d${day}-t2`, text: `Write a clean README with architecture diagram, setup commands, and demo link.` },
          { id: `d${day}-t3`, text: `Craft 2-3 impactful resume bullet points highlighting your metrics and technologies.` },
        ];
        tools = [AI_TOOLS.chatgpt, AI_TOOLS.phind];
        ytResources = [
          {
            channelName: YT_CHANNELS.fireship.name,
            topicTitle: `How to Deploy & Showcase Projects to Tech Recruiters`,
            url: getYouTubeSearchUrl(YT_CHANNELS.fireship.handle, 'deploy full stack app portfolio project'),
          },
        ];
      } else {
        topic = `Testing, Optimization & CI/CD for ${role.role_title}`;
        dailyGoal = `Add automated test suites, profile bottlenecks, and automate CI/CD pipeline runs.`;
        tasks = [
          { id: `d${day}-t1`, text: `Write unit and integration tests covering at least 80% of core service logic.` },
          { id: `d${day}-t2`, text: `Configure GitHub Actions pipeline to run tests automatically on pull requests.` },
          { id: `d${day}-t3`, text: `Profile database queries and API response times under simulated load.` },
        ];
        tools = [AI_TOOLS.copilot, AI_TOOLS.phind];
        ytResources = [
          {
            channelName: YT_CHANNELS.techWithTim.name,
            topicTitle: `Automated Testing and CI/CD Pipeline Tutorial`,
            url: getYouTubeSearchUrl(YT_CHANNELS.techWithTim.handle, 'automated testing and ci cd pipeline'),
          },
        ];
      }
    }

    dayPlans.push({
      dayNumber: day,
      phase,
      phaseTitle,
      topic,
      dailyGoal,
      skillsCovered,
      tasks,
      aiTools: tools,
      youtubeResources: ytResources,
    });
  }

  return dayPlans;
}
