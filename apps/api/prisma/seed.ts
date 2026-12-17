import { createHash } from 'crypto';
import {
  ContentType,
  DifficultyLevel,
  PrismaClient,
  QuestionFormat,
  VerificationStatus,
} from '@prisma/client';
import { seedCompanyPreparation } from './seed-companies';
import { seedCodeExecution } from './seed-code-execution';
import { seedLeaderboardConfig } from './seed-leaderboard';
import { seedWalletConfig } from './seed-wallet';

const prisma = new PrismaClient();

function sha256(text: string): string {
  return createHash('sha256')
    .update(text.trim().toLowerCase().replace(/\s+/g, ' '))
    .digest('hex');
}

async function main() {
  const settings = [
    {
      key: 'gamification.coin_rewards',
      value: {
        dailyLogin: 5,
        dailyChallenge: 10,
        beginnerProblem: 5,
        intermediateProblem: 10,
        advancedProblem: 20,
        mockTestComplete: 15,
        weeklyGoalComplete: 30,
      },
      description: 'Configurable server-side coin award schedule',
    },
    {
      key: 'gamification.streak_recovery_enabled',
      value: { enabled: true, maxFreezesPerMonth: 2 },
      description: 'Admin toggle for streak recovery / freeze capability',
    },
  ];

  for (const item of settings) {
    await prisma.systemSetting.upsert({
      where: { key: item.key },
      update: {},
      create: item,
    });
  }

  const companies = [
    {
      slug: 'tcs',
      name: 'TCS',
      category: 'Indian IT & Consulting',
      tagline: 'NQT, Ninja, Digital & Prime tracks',
      brandColor: '#2563EB',
      displayOrder: 1,
      overview: 'Tata Consultancy Services hiring tracks covering NQT Foundation, Numerical, Verbal, Reasoning, and Advanced Coding.',
      sourceUrl: 'https://www.tcs.com/careers',
      contentType: ContentType.OFFICIAL,
      verificationStatus: VerificationStatus.VERIFIED,
    },
    {
      slug: 'infosys',
      name: 'Infosys',
      category: 'Indian IT & Consulting',
      tagline: 'System Engineer, DSE & SP tracks',
      brandColor: '#0284C7',
      displayOrder: 2,
      overview: 'Infosys campus and Specialist Programmer preparation covering Logical Reasoning, Pseudocode, Puzzle Solving, and DSA.',
      sourceUrl: 'https://www.infosys.com/careers/',
      contentType: ContentType.OFFICIAL,
      verificationStatus: VerificationStatus.VERIFIED,
    },
    {
      slug: 'wipro',
      name: 'Wipro',
      category: 'Indian IT & Consulting',
      tagline: 'NLTH & Elite assessment prep',
      brandColor: '#7C3AED',
      displayOrder: 3,
      overview: 'Wipro NLTH aptitude, essay communication, and foundational programming assessments.',
      sourceUrl: 'https://careers.wipro.com/',
      contentType: ContentType.OFFICIAL,
      verificationStatus: VerificationStatus.VERIFIED,
    },
    {
      slug: 'hcltech',
      name: 'HCLTech',
      category: 'Indian IT & Consulting',
      tagline: 'GET & Software Engineer assessments',
      brandColor: '#1D4ED8',
      displayOrder: 4,
      overview: 'HCLTech technical fundamentals, quantitative aptitude, and coding round preparation.',
      sourceUrl: 'https://www.hcltech.com/careers',
      contentType: ContentType.OFFICIAL,
      verificationStatus: VerificationStatus.VERIFIED,
    },
    {
      slug: 'google',
      name: 'Google',
      category: 'Global Technology',
      tagline: 'Algorithms, System Design & SWE',
      brandColor: '#EA4335',
      displayOrder: 5,
      overview: 'Google Software Engineering interviews emphasizing graphs, dynamic programming, complexity analysis, and scalable system design.',
      sourceUrl: 'https://careers.google.com/',
      contentType: ContentType.OFFICIAL,
      verificationStatus: VerificationStatus.VERIFIED,
    },
    {
      slug: 'microsoft',
      name: 'Microsoft',
      category: 'Global Technology',
      tagline: 'SDE Coding, OOD & System Design',
      brandColor: '#0EA5E9',
      displayOrder: 6,
      overview: 'Microsoft SDE online coding assessments, object-oriented design, trees/arrays mastery, and architectural interviews.',
      sourceUrl: 'https://careers.microsoft.com/',
      contentType: ContentType.OFFICIAL,
      verificationStatus: VerificationStatus.VERIFIED,
    },
    {
      slug: 'amazon',
      name: 'Amazon',
      category: 'Global Technology',
      tagline: 'SDE OA, DSA & Leadership Principles',
      brandColor: '#D97706',
      displayOrder: 7,
      overview: 'Amazon SDE Online Assessment coding challenges, debugging patterns, system design, and behavioral Leadership Principles.',
      sourceUrl: 'https://www.amazon.jobs/',
      contentType: ContentType.OFFICIAL,
      verificationStatus: VerificationStatus.VERIFIED,
    },
    {
      slug: 'accenture',
      name: 'Accenture',
      category: 'Indian IT & Consulting',
      tagline: 'Cognitive, Technical & Coding rounds',
      brandColor: '#9333EA',
      displayOrder: 8,
      overview: 'Accenture cognitive ability, MS Office/cloud basics, pseudocode, and coding assessment practice.',
      sourceUrl: 'https://www.accenture.com/in-en/careers',
      contentType: ContentType.OFFICIAL,
      verificationStatus: VerificationStatus.VERIFIED,
    },
    {
      slug: 'cognizant',
      name: 'Cognizant',
      category: 'Indian IT & Consulting',
      tagline: 'GenC, GenC Elevate & Pro tracks',
      brandColor: '#2563EB',
      displayOrder: 9,
      overview: 'Cognizant GenC aptitude, SQL, Java/Python programming, and communication prep.',
      sourceUrl: 'https://careers.cognizant.com/',
      contentType: ContentType.OFFICIAL,
      verificationStatus: VerificationStatus.VERIFIED,
    },
    {
      slug: 'capgemini',
      name: 'Capgemini',
      category: 'Indian IT & Consulting',
      tagline: 'Exceller pseudocode & game-based',
      brandColor: '#0EA5E9',
      displayOrder: 10,
      overview: 'Capgemini Exceller technical pseudocode, English comprehension, and game-based cognitive drills.',
      sourceUrl: 'https://www.capgemini.com/careers/',
      contentType: ContentType.OFFICIAL,
      verificationStatus: VerificationStatus.VERIFIED,
    },
  ];

  for (const company of companies) {
    await prisma.company.upsert({
      where: { slug: company.slug },
      update: company,
      create: { ...company, lastVerifiedAt: new Date() },
    });
  }

  const roles = [
    {
      slug: 'full-stack-developer',
      title: 'Full Stack Developer',
      track: 'Development',
      overview: 'End-to-end web engineering with TypeScript, React, Next.js, NestJS, PostgreSQL, and Redis.',
      skillTags: ['TypeScript', 'React', 'Next.js', 'NestJS', 'PostgreSQL'],
      iconName: 'Layers',
      accentColor: '#2563EB',
      displayOrder: 1,
    },
    {
      slug: 'frontend-developer',
      title: 'Frontend Developer',
      track: 'Development',
      overview: 'Modern UI engineering, accessibility, Core Web Vitals optimization, and React state architecture.',
      skillTags: ['HTML/CSS', 'TypeScript', 'React', 'Next.js', 'Performance'],
      iconName: 'Monitor',
      accentColor: '#7C3AED',
      displayOrder: 2,
    },
    {
      slug: 'backend-developer',
      title: 'Backend Developer',
      track: 'Development',
      overview: 'Distributed APIs, SQL optimization, caching, queues, authentication security, and microservices.',
      skillTags: ['Node.js', 'NestJS', 'PostgreSQL', 'Redis', 'System Design'],
      iconName: 'Server',
      accentColor: '#059669',
      displayOrder: 3,
    },
    {
      slug: 'data-scientist',
      title: 'Data Scientist',
      track: 'Data & AI',
      overview: 'Statistical modeling, experimentation, feature engineering, Python data stack, and ML evaluation.',
      skillTags: ['Python', 'Statistics', 'SQL', 'Scikit-Learn', 'ML'],
      iconName: 'BarChart3',
      accentColor: '#D97706',
      displayOrder: 4,
    },
    {
      slug: 'data-engineer',
      title: 'Data Engineer',
      track: 'Data & AI',
      overview: 'ETL pipelines, data modeling, distributed batch/streaming processing, and warehouse optimization.',
      skillTags: ['SQL', 'Python', 'Spark', 'Kafka', 'Warehousing'],
      iconName: 'Database',
      accentColor: '#0284C7',
      displayOrder: 5,
    },
    {
      slug: 'game-developer',
      title: 'Game Developer',
      track: 'Other',
      overview: 'Real-time rendering math, C++/C# memory management, physics loops, and multiplayer networking.',
      skillTags: ['C++', 'C#', 'Linear Algebra', 'Physics', 'Optimization'],
      iconName: 'Gamepad2',
      accentColor: '#16A34A',
      displayOrder: 6,
    },
    {
      slug: 'ai-ml-engineer',
      title: 'AI/ML Engineer',
      track: 'Data & AI',
      overview: 'Deep learning architectures, LLM evaluation, RAG pipelines, and scalable inference deployment.',
      skillTags: ['PyTorch', 'FastAPI', 'Embeddings', 'LLMs', 'MLOps'],
      iconName: 'BrainCircuit',
      accentColor: '#DC2626',
      displayOrder: 7,
    },
    {
      slug: 'devops-engineer',
      title: 'DevOps Engineer',
      track: 'Infrastructure',
      overview: 'Docker, Kubernetes, CI/CD automation, observability, and cloud infrastructure-as-code.',
      skillTags: ['Docker', 'Kubernetes', 'AWS', 'CI/CD', 'Prometheus'],
      iconName: 'Infinity',
      accentColor: '#EA580C',
      displayOrder: 8,
    },
    {
      slug: 'cloud-engineer',
      title: 'Cloud Engineer',
      track: 'Infrastructure',
      overview: 'Cloud networking, IAM least privilege, serverless architectures, and high-availability design.',
      skillTags: ['AWS', 'Networking', 'IAM', 'Terraform', 'CDN'],
      iconName: 'Cloud',
      accentColor: '#0EA5E9',
      displayOrder: 9,
    },
    {
      slug: 'cybersecurity-engineer',
      title: 'Cybersecurity Engineer',
      track: 'Infrastructure',
      overview: 'OWASP Top 10 defense, cryptography, threat modeling, network security, and secure SDLC.',
      skillTags: ['OWASP', 'Auth', 'AppSec', 'TLS', 'WAF'],
      iconName: 'ShieldCheck',
      accentColor: '#10B981',
      displayOrder: 10,
    },
  ];

  for (const role of roles) {
    await prisma.jobRole.upsert({
      where: { slug: role.slug },
      update: role,
      create: role,
    });
  }

  const topics = [
    { slug: 'arrays', name: 'Arrays', category: 'DSA' },
    { slug: 'strings', name: 'Strings', category: 'DSA' },
    { slug: 'linked-lists', name: 'Linked Lists', category: 'DSA' },
    { slug: 'stack-queue', name: 'Stack & Queue', category: 'DSA' },
    { slug: 'trees', name: 'Trees', category: 'DSA' },
    { slug: 'graphs', name: 'Graphs', category: 'DSA' },
    { slug: 'dynamic-programming', name: 'Dynamic Programming', category: 'DSA' },
    { slug: 'searching-sorting', name: 'Searching & Sorting', category: 'DSA' },
    { slug: 'recursion', name: 'Recursion', category: 'DSA' },
    { slug: 'oop', name: 'OOP', category: 'CS Fundamentals' },
    { slug: 'dbms', name: 'DBMS', category: 'CS Fundamentals' },
    { slug: 'operating-systems', name: 'Operating Systems', category: 'CS Fundamentals' },
    { slug: 'computer-networks', name: 'Computer Networks', category: 'CS Fundamentals' },
    { slug: 'coding', name: 'Programming', category: 'Programming' },
    { slug: 'aptitude', name: 'Quantitative Ability', category: 'Aptitude' },
    { slug: 'reasoning', name: 'Logical Reasoning', category: 'Logical Reasoning' },
    { slug: 'verbal', name: 'Verbal Ability', category: 'Verbal Ability' },
    { slug: 'system-design', name: 'System Design', category: 'System Design' },
  ];

  const topicMap: Record<string, string> = {};
  for (const topic of topics) {
    const saved = await prisma.topic.upsert({
      where: { slug: topic.slug },
      update: topic,
      create: topic,
    });
    topicMap[topic.slug] = saved.id;
  }

  const originalSource = await prisma.questionSource.upsert({
    where: { id: '00000000-0000-0000-0000-000000000001' },
    update: {},
    create: {
      id: '00000000-0000-0000-0000-000000000001',
      name: 'Hyrkode Editorial Team',
      baseUrl: 'https://hyrkode.local/editorial',
      licenseType: 'Original Editorial Content',
      attribution: 'Authored by Hyrkode Curriculum Team',
      isPermitted: true,
    },
  });

  const questions = [
    {
      slug: 'two-sum-indices',
      title: 'Two Sum',
      statement:
        'Given an array of integers `nums` and an integer `target`, return indices of the two numbers such that they add up to `target`.\n\nAssume each input has exactly one solution, and you may not use the same element twice.\n\n**Example:**\nInput: `nums = [2, 7, 11, 15], target = 9`\nOutput: `[0, 1]`',
      shortPreview: 'Find two distinct array indices whose values sum to the target using a hash map.',
      format: QuestionFormat.CODING,
      difficulty: DifficultyLevel.BEGINNER,
      categorySlug: 'dsa',
      topicId: topicMap['arrays']!,
      companySlugs: ['google', 'amazon', 'microsoft', 'tcs'],
      tags: ['Arrays', 'Hash Map'],
      starterCode: {
        javascript: 'function twoSum(nums, target) {\n  // Write your code here\n  \n}',
        python: 'def two_sum(nums: list[int], target: int) -> list[int]:\n    # Write your code here\n    pass',
      },
      sampleCases: [
        { input: 'nums = [2,7,11,15], target = 9', output: '[0, 1]' },
        { input: 'nums = [3,2,4], target = 6', output: '[1, 2]' },
      ],
      explanation: 'Store each visited number and its index in a hash map. For each element `x`, check if `target - x` already exists in O(1) average time, yielding O(n) total time and O(n) space.',
      isDailyChallenge: true,
      timeEstimateSec: 900,
    },
    {
      slug: 'reverse-a-string',
      title: 'Reverse a String',
      statement:
        'Write a function that reverses a character array `s` in-place using O(1) extra memory.\n\n**Example:**\nInput: `s = ["h","e","l","l","o"]`\nOutput: `["o","l","l","e","h"]`',
      shortPreview: 'Reverse a character array in-place using two opposite-direction pointers.',
      format: QuestionFormat.CODING,
      difficulty: DifficultyLevel.BEGINNER,
      categorySlug: 'dsa',
      topicId: topicMap['strings']!,
      companySlugs: ['tcs', 'infosys', 'wipro', 'accenture'],
      tags: ['Strings', 'Two Pointers'],
      starterCode: {
        javascript: 'function reverseString(s) {\n  // Write your code here\n  \n}',
        python: 'def reverse_string(s: list[str]) -> list[str]:\n    # Write your code here\n    pass',
      },
      sampleCases: [{ input: '["h","e","l","l","o"]', output: '["o","l","l","e","h"]' }],
      explanation: 'Use two pointers at the start and end of the array, swapping characters and moving inward until the pointers meet in O(n) time and O(1) space.',
      isDailyChallenge: false,
      timeEstimateSec: 600,
    },
    {
      slug: 'find-the-missing-number',
      title: 'Find the Missing Number',
      statement:
        'Given an array `nums` containing `n` distinct numbers in the range `[0, n]`, return the only number in the range that is missing from the array.\n\n**Example:**\nInput: `nums = [3, 0, 1]`\nOutput: `2`',
      shortPreview: 'Find the single missing integer in [0, n] in O(n) time and O(1) space.',
      format: QuestionFormat.CODING,
      difficulty: DifficultyLevel.INTERMEDIATE,
      categorySlug: 'dsa',
      topicId: topicMap['arrays']!,
      companySlugs: ['amazon', 'microsoft', 'cognizant', 'hcltech'],
      tags: ['Arrays', 'Bit Manipulation', 'Math'],
      starterCode: {
        javascript: 'function missingNumber(nums) {\n  // Write your code here\n  \n}',
        python: 'def missing_number(nums: list[int]) -> int:\n    # Write your code here\n    pass',
      },
      sampleCases: [{ input: '[3, 0, 1]', output: '2' }],
      explanation: 'XOR all indices `0..n` with all values in `nums`. Matching pairs cancel out, leaving the missing integer without risk of integer overflow.',
      isDailyChallenge: false,
      timeEstimateSec: 900,
    },
    {
      slug: 'sql-second-highest-salary',
      title: 'SQL Query to Find Second Highest Salary',
      statement:
        'Given an `Employees` table with columns `(id INT, name VARCHAR, salary INT)`, write a SQL query to return the second highest distinct salary. Return `NULL` if there is no second highest salary.',
      shortPreview: 'Write an ANSI SQL query to retrieve the second highest distinct salary.',
      format: QuestionFormat.SQL_QUERY,
      difficulty: DifficultyLevel.INTERMEDIATE,
      categorySlug: 'database-sql',
      topicId: topicMap['dbms']!,
      companySlugs: ['tcs', 'infosys', 'cognizant', 'amazon'],
      tags: ['SQL', 'Database', 'Subquery'],
      starterCode: {
        sql: '-- Write your SQL query below\nSELECT \nFROM Employees;',
      },
      sampleCases: [{ input: 'Employees: [100, 200, 300]', output: 'SecondHighestSalary: 200' }],
      explanation: 'Finding `MAX(salary)` strictly less than the global `MAX(salary)` naturally handles duplicate top salaries and returns `NULL` when fewer than two distinct salaries exist.',
      isDailyChallenge: false,
      timeEstimateSec: 720,
    },
    {
      slug: 'maximum-subarray-sum',
      title: 'Maximum Subarray Sum',
      statement:
        'Given an integer array `nums`, find the contiguous subarray (containing at least one number) which has the largest sum and return its sum.\n\n**Example:**\nInput: `nums = [-2,1,-3,4,-1,2,1,-5,4]`\nOutput: `6` (`[4,-1,2,1]`)',
      shortPreview: "Compute the maximum contiguous subarray sum using Kadane's algorithm.",
      format: QuestionFormat.CODING,
      difficulty: DifficultyLevel.INTERMEDIATE,
      categorySlug: 'dsa',
      topicId: topicMap['dynamic-programming']!,
      companySlugs: ['google', 'microsoft', 'amazon', 'accenture'],
      tags: ['Dynamic Programming', 'Kadane'],
      starterCode: {
        javascript: 'function maxSubArray(nums) {\n  // Write your code here\n  \n}',
        python: 'def max_sub_array(nums: list[int]) -> int:\n    # Write your code here\n    pass',
      },
      sampleCases: [{ input: '[-2,1,-3,4,-1,2,1,-5,4]', output: '6' }],
      explanation: "Kadane's algorithm maintains the best subarray ending at the current index: either extend the previous subarray or start fresh at `nums[i]`.",
      isDailyChallenge: false,
      timeEstimateSec: 1200,
    },
    {
      slug: 'predict-output-java-program',
      title: 'Predict the Output of a Java Program',
      statement:
        'What is the output of the following Java snippet?\n\n```java\nString a = "Hyr";\nString b = a;\na = a.concat("kode");\nSystem.out.println(a + " | " + b);\n```',
      shortPreview: 'Evaluate Java String immutability and reference reassignment behavior.',
      format: QuestionFormat.OUTPUT_PREDICTION,
      difficulty: DifficultyLevel.BEGINNER,
      categorySlug: 'programming',
      topicId: topicMap['oop']!,
      companySlugs: ['tcs', 'infosys', 'wipro', 'hcltech'],
      tags: ['Java', 'Strings', 'Programming'],
      options: [
        { id: 'A', text: 'Hyrkode | Hyrkode' },
        { id: 'B', text: 'Hyrkode | Hyr' },
        { id: 'C', text: 'Hyr | Hyr' },
        { id: 'D', text: 'Compilation Error' },
      ],
      correctAnswer: 'B',
      explanation: '`String` in Java is immutable. `a.concat("kode")` returns a new String object `"Hyrkode"` assigned to `a`, while `b` still references the original `"Hyr"` object.',
      isDailyChallenge: false,
      timeEstimateSec: 120,
    },
    {
      slug: 'time-and-work-efficiency',
      title: 'Time and Work',
      statement:
        'A can finish a software module in 12 days and B can finish the same module in 18 days. They work together for 4 days, after which A leaves. In how many more days will B complete the remaining work?',
      shortPreview: 'Solve a two-worker partial collaboration time-and-work placement problem.',
      format: QuestionFormat.MCQ,
      difficulty: DifficultyLevel.INTERMEDIATE,
      categorySlug: 'aptitude',
      topicId: topicMap['aptitude']!,
      companySlugs: ['tcs', 'wipro', 'accenture', 'cognizant'],
      tags: ['Aptitude', 'Time & Work'],
      options: [
        { id: 'A', text: '6 days' },
        { id: 'B', text: '8 days' },
        { id: 'C', text: '9 days' },
        { id: 'D', text: '10 days' },
      ],
      correctAnswer: 'B',
      explanation: 'Let total work = LCM(12, 18) = 36 units. A does 3 units/day, B does 2 units/day. Together in 4 days they complete 4 × (3 + 2) = 20 units. Remaining = 16 units; B alone takes 16 / 2 = 8 days.',
      isDailyChallenge: false,
      timeEstimateSec: 150,
    },
    {
      slug: 'detect-cycle-linked-list',
      title: 'Detect Cycle in a Linked List',
      statement: 'Given `head` of a singly linked list, determine whether the linked list contains a cycle using O(1) memory.',
      shortPreview: "Detect a linked list cycle using Floyd's slow and fast pointers.",
      format: QuestionFormat.CODING,
      difficulty: DifficultyLevel.BEGINNER,
      categorySlug: 'dsa',
      topicId: topicMap['linked-lists']!,
      companySlugs: ['amazon', 'microsoft', 'infosys'],
      tags: ['Linked Lists', 'Two Pointers'],
      starterCode: {
        javascript: 'function hasCycle(head) {\n  // Write your code here\n  \n}',
        python: 'def has_cycle(head) -> bool:\n    # Write your code here\n    pass',
      },
      explanation: 'Fast moves 2 steps while slow moves 1 step. If a cycle exists, fast eventually laps slow inside the cycle.',
      isDailyChallenge: false,
      timeEstimateSec: 900,
    },
    {
      slug: 'valid-parentheses-stack',
      title: 'Valid Parentheses',
      statement: 'Given a string containing `()[]{}`, determine whether every opening bracket is closed in the correct order.',
      shortPreview: 'Validate nested bracket matching using a LIFO stack.',
      format: QuestionFormat.CODING,
      difficulty: DifficultyLevel.BEGINNER,
      categorySlug: 'dsa',
      topicId: topicMap['stack-queue']!,
      companySlugs: ['google', 'amazon', 'tcs'],
      tags: ['Stack & Queue', 'Strings'],
      starterCode: {
        javascript: 'function isValid(s) {\n  // Write your code here\n  \n}',
        python: 'def is_valid(s: str) -> bool:\n    # Write your code here\n    pass',
      },
      explanation: 'Push opening brackets onto a stack; on each closing bracket, check that the top of the stack matches.',
      isDailyChallenge: false,
      timeEstimateSec: 720,
    },
    {
      slug: 'lowest-common-ancestor-bst',
      title: 'Lowest Common Ancestor in a BST',
      statement: 'Given a Binary Search Tree and two nodes `p` and `q`, find their lowest common ancestor node.',
      shortPreview: 'Exploit BST ordering to locate the split node in O(h) time.',
      format: QuestionFormat.CODING,
      difficulty: DifficultyLevel.INTERMEDIATE,
      categorySlug: 'dsa',
      topicId: topicMap['trees']!,
      companySlugs: ['google', 'microsoft', 'amazon'],
      tags: ['Trees', 'BST'],
      starterCode: {
        javascript: 'function lowestCommonAncestor(root, p, q) {\n  // Write your code here\n  \n}',
        python: 'def lowest_common_ancestor(root, p, q):\n    # Write your code here\n    pass',
      },
      explanation: 'Move left if both targets are smaller than current, right if both are larger; the first node where paths diverge is the LCA.',
      isDailyChallenge: false,
      timeEstimateSec: 1080,
    },
    {
      slug: 'dijkstra-shortest-path',
      title: 'Shortest Path in Weighted Graph',
      statement: 'Given a weighted directed graph with non-negative edge weights, compute shortest distances from a source vertex `src` to all vertices.',
      shortPreview: "Implement Dijkstra's priority-queue shortest path traversal.",
      format: QuestionFormat.CODING,
      difficulty: DifficultyLevel.ADVANCED,
      categorySlug: 'dsa',
      topicId: topicMap['graphs']!,
      companySlugs: ['google', 'amazon', 'microsoft'],
      tags: ['Graphs', 'Shortest Path', 'Heap'],
      starterCode: {
        javascript: 'function dijkstra(n, adj, src) {\n  // Write your code here\n  \n}',
        python: 'def dijkstra(n: int, adj: list, src: int) -> list[int]:\n    # Write your code here\n    pass',
      },
      explanation: 'Use a min-heap keyed by tentative distance; skip stale heap entries when `d > dist[u]`. Runs in O((V + E) log V).',
      isDailyChallenge: false,
      timeEstimateSec: 1800,
    },
    {
      slug: 'binary-search-rotated-array',
      title: 'Search in Rotated Sorted Array',
      statement: 'Search for `target` in an ascending sorted array rotated at an unknown pivot in O(log n) time.',
      shortPreview: 'Identify the sorted half during each binary search step.',
      format: QuestionFormat.CODING,
      difficulty: DifficultyLevel.INTERMEDIATE,
      categorySlug: 'dsa',
      topicId: topicMap['searching-sorting']!,
      companySlugs: ['microsoft', 'amazon', 'hcltech'],
      tags: ['Searching & Sorting', 'Binary Search'],
      starterCode: {
        javascript: 'function search(nums, target) {\n  // Write your code here\n  \n}',
        python: 'def search(nums: list[int], target: int) -> int:\n    # Write your code here\n    pass',
      },
      explanation: 'At least one half `[l..mid]` or `[mid..r]` is always strictly sorted. Check if `target` falls within that sorted range to discard half the search space.',
      isDailyChallenge: false,
      timeEstimateSec: 1200,
    },
    {
      slug: 'debug-recursive-factorial',
      title: 'Fix Infinite Recursion Bug in Power Function',
      statement:
        'The function below causes a stack overflow when computing `fastPow(2, -3)`:\n\n```js\nfunction fastPow(x, n) {\n  if (n === 0) return 1;\n  return x * fastPow(x, n - 1);\n}\n```\n\nWhich fix handles negative exponents in O(log |n|) time?',
      shortPreview: 'Diagnose missing negative exponent base case and binary exponentiation optimization.',
      format: QuestionFormat.DEBUGGING,
      difficulty: DifficultyLevel.BEGINNER,
      categorySlug: 'programming',
      topicId: topicMap['recursion']!,
      companySlugs: ['accenture', 'cognizant', 'infosys'],
      tags: ['Recursion', 'Debugging'],
      options: [
        { id: 'A', text: 'If n < 0, invert x = 1/x and negate n, then square half = fastPow(x, Math.floor(n/2))' },
        { id: 'B', text: 'Change base case to if (n <= 1) return x' },
        { id: 'C', text: 'Use Math.abs(n) without inverting x' },
        { id: 'D', text: 'Replace multiplication with addition' },
      ],
      correctAnswer: 'A',
      explanation: 'Negative exponents never reach `n === 0` when decrementing `n - 1`. Converting `x = 1/x` and `n = -n` fixes termination, and squaring halves recursion depth to O(log |n|).',
      isDailyChallenge: false,
      timeEstimateSec: 240,
    },
    {
      slug: 'circular-seating-arrangement',
      title: 'Circular Seating Logic Puzzle',
      statement: 'Six engineers (P, Q, R, S, T, U) sit around a circular table facing the center. P sits opposite R. T sits immediately left of R. Q sits between P and U. Who sits immediately right of P?',
      shortPreview: 'Deduce exact positions around a circular table from three adjacency clues.',
      format: QuestionFormat.MCQ,
      difficulty: DifficultyLevel.INTERMEDIATE,
      categorySlug: 'logical-reasoning',
      topicId: topicMap['reasoning']!,
      companySlugs: ['infosys', 'tcs', 'wipro'],
      tags: ['Logical Reasoning', 'Puzzles'],
      options: [
        { id: 'A', text: 'T' },
        { id: 'B', text: 'Q' },
        { id: 'C', text: 'S' },
        { id: 'D', text: 'U' },
      ],
      correctAnswer: 'C',
      explanation: 'Fix R at seat 1 -> P is opposite at seat 4. Left of R (clockwise) is seat 2 = T. Q is between P(4) and U -> seat 5 = Q, seat 6 = U. Remaining seat 3 (immediately right of P facing center) is S.',
      isDailyChallenge: false,
      timeEstimateSec: 180,
    },
    {
      slug: 'subject-verb-agreement-drill',
      title: 'Subject-Verb Agreement Precision',
      statement: 'Choose the grammatically accurate sentence:',
      shortPreview: 'Identify proper agreement with collective phrases and "neither/nor" subjects.',
      format: QuestionFormat.MCQ,
      difficulty: DifficultyLevel.BEGINNER,
      categorySlug: 'verbal-ability',
      topicId: topicMap['verbal']!,
      companySlugs: ['wipro', 'tcs', 'accenture'],
      tags: ['Verbal Ability', 'Grammar'],
      options: [
        { id: 'A', text: 'Neither the API logs nor the database metric were updated.' },
        { id: 'B', text: 'Neither the API logs nor the database metric was updated.' },
        { id: 'C', text: 'A cluster of microservices are restarting now.' },
        { id: 'D', text: 'Each of the test cases have passed.' },
      ],
      correctAnswer: 'B',
      explanation: 'With "neither ... nor ...", the verb agrees with the closer subject ("the database metric" -> singular `was`).',
      isDailyChallenge: false,
      timeEstimateSec: 90,
    },
    {
      slug: 'os-deadlock-coffman-conditions',
      title: 'OS Deadlock Necessary Conditions',
      statement: 'Which of the following is NOT one of the four Coffman necessary conditions for a deadlock in an Operating System?',
      shortPreview: 'Identify the four necessary conditions required for resource deadlock.',
      format: QuestionFormat.MCQ,
      difficulty: DifficultyLevel.BEGINNER,
      categorySlug: 'cs-fundamentals',
      topicId: topicMap['operating-systems']!,
      companySlugs: ['tcs', 'hcltech', 'microsoft', 'amazon'],
      tags: ['Operating Systems', 'Concurrency'],
      options: [
        { id: 'A', text: 'Mutual Exclusion' },
        { id: 'B', text: 'Hold and Wait' },
        { id: 'C', text: 'Preemptive Scheduling' },
        { id: 'D', text: 'Circular Wait' },
      ],
      correctAnswer: 'C',
      explanation: 'The four Coffman conditions are Mutual Exclusion, Hold and Wait, No Preemption (not Preemptive Scheduling), and Circular Wait.',
      isDailyChallenge: false,
      timeEstimateSec: 120,
    },
    {
      slug: 'cn-tcp-three-way-handshake',
      title: 'TCP Three-Way Handshake Sequence',
      statement: 'In a standard TCP connection establishment, what is the exact sequence of flags exchanged between Client and Server?',
      shortPreview: 'Verify TCP connection setup packet flags and state transitions.',
      format: QuestionFormat.MCQ,
      difficulty: DifficultyLevel.BEGINNER,
      categorySlug: 'cs-fundamentals',
      topicId: topicMap['computer-networks']!,
      companySlugs: ['cognizant', 'hcltech', 'amazon'],
      tags: ['Computer Networks', 'TCP'],
      options: [
        { id: 'A', text: 'SYN -> SYN-ACK -> ACK' },
        { id: 'B', text: 'ACK -> SYN -> FIN' },
        { id: 'C', text: 'SYN -> ACK -> SYN-ACK' },
        { id: 'D', text: 'FIN -> ACK -> SYN' },
      ],
      correctAnswer: 'A',
      explanation: 'Client sends SYN, Server responds with SYN-ACK, and Client confirms with ACK before data transfer begins.',
      isDailyChallenge: false,
      timeEstimateSec: 90,
    },
    {
      slug: 'design-url-shortener-scale',
      title: 'Design a Scalable URL Shortener',
      statement:
        'Walk through the architecture of a URL shortener supporting 100M daily redirects, low-latency reads (<20ms p95), custom aliases, and analytics.\n\nCover: API contracts, Base62 ID generation vs hash collision handling, PostgreSQL vs NoSQL partitioning, Redis read-through caching, and rate limiting.',
      shortPreview: 'Architect high-read URL shortening, Base62 encoding, caching, and partitioning.',
      format: QuestionFormat.SYSTEM_DESIGN,
      difficulty: DifficultyLevel.ADVANCED,
      categorySlug: 'system-design',
      topicId: topicMap['system-design']!,
      companySlugs: ['google', 'amazon', 'microsoft'],
      tags: ['System Design', 'Caching', 'Scaling'],
      explanation: 'Key rubric: (1) Read-heavy ratio (100:1) justifies Redis LRU cache in front of DB; (2) Unique 64-bit ID generator (Snowflake/range allocator) encoded to Base62 avoids hash collisions; (3) HTTP 302 vs 301 trade-off for click analytics; (4) Async queue for analytics writes.',
      isDailyChallenge: false,
      timeEstimateSec: 2100,
    },
    {
      slug: 'tell-me-about-conflict-resolution',
      title: 'Handling Technical Disagreements in a Team',
      statement:
        'Describe a situation where you disagreed with a teammate or mentor on an architectural or implementation choice. How did you evaluate trade-offs and align on a decision?',
      shortPreview: 'Structure a data-driven technical interview response using the STAR method.',
      format: QuestionFormat.INTERVIEW,
      difficulty: DifficultyLevel.INTERMEDIATE,
      categorySlug: 'technical-interview',
      topicId: topicMap['oop']!,
      companySlugs: ['amazon', 'google', 'accenture', 'tcs'],
      tags: ['Technical Interview', 'STAR Method'],
      explanation: 'Strong answers use STAR: state the concrete technical options, compare measurable metrics (latency, complexity, deadline risk), show willingness to prototype or compromise, and highlight the team outcome without blaming.',
      isDailyChallenge: false,
      timeEstimateSec: 600,
    },
  ];

  for (const q of questions) {
    const payload = {
      ...q,
      sourceId: originalSource.id,
      contentType: ContentType.PRACTICE_ORIGINAL,
      verificationStatus: VerificationStatus.VERIFIED,
      normalizedHash: sha256(q.slug),
    };
    await prisma.question.upsert({
      where: { slug: q.slug },
      update: payload,
      create: payload,
    });
  }

  const tcs = await prisma.company.findUnique({ where: { slug: 'tcs' } });
  const google = await prisma.company.findUnique({ where: { slug: 'google' } });

  const mockTests = [
    {
      slug: 'tcs-nqt-mock-test',
      title: 'TCS NQT Mock Test',
      description: 'Simulated Foundation & Advanced sectional mock test aligned to TCS NQT placement pattern.',
      companyId: tcs?.id ?? null,
      durationMinutes: 90,
      totalQuestions: 60,
      totalMarks: 100,
      difficulty: DifficultyLevel.INTERMEDIATE,
      isPublished: true,
    },
    {
      slug: 'google-sde-coding-assessment',
      title: 'Google SDE Coding Assessment',
      description: 'Timed algorithmic problem-solving assessment focused on optimal time & space complexity.',
      companyId: google?.id ?? null,
      durationMinutes: 90,
      totalQuestions: 3,
      totalMarks: 100,
      difficulty: DifficultyLevel.ADVANCED,
      isPublished: true,
    },
  ];

  for (const test of mockTests) {
    await prisma.mockTest.upsert({
      where: { slug: test.slug },
      update: test,
      create: test,
    });
  }

  await seedCompanyPreparation(prisma);
  await seedLeaderboardConfig(prisma);
  await seedCodeExecution(prisma);
  await seedWalletConfig(prisma);
}

main()
  .catch((error) => {
    console.error('Seed failed:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
