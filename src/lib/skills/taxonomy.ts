/**
 * Deterministic skill taxonomy: normalisation, categorisation and role requirements.
 * This layer contains NO AI. It is used both on its own (when no AI provider is
 * configured) and to sanitise anything an AI model proposes.
 */

export const SKILL_CATEGORIES = [
  "Programming",
  "Database",
  "Web Development",
  "Data Analytics",
  "AI / Machine Learning",
  "Cloud",
  "Cybersecurity",
  "Blockchain",
  "Soft Skills",
  "Other",
] as const;

export type SkillCategory = (typeof SKILL_CATEGORIES)[number];

/** Canonical name -> aliases (lowercased, punctuation-insensitive). */
const CANONICAL: Record<string, { category: SkillCategory; aliases: string[] }> = {
  JavaScript: { category: "Programming", aliases: ["js", "java script", "ecmascript", "es6"] },
  TypeScript: { category: "Programming", aliases: ["ts"] },
  Python: { category: "Programming", aliases: ["python3", "py"] },
  Java: { category: "Programming", aliases: ["core java", "java se"] },
  "C++": { category: "Programming", aliases: ["cpp", "c plus plus"] },
  "C#": { category: "Programming", aliases: ["csharp", "c sharp", "dotnet", ".net"] },
  C: { category: "Programming", aliases: ["c language", "c programming"] },
  Go: { category: "Programming", aliases: ["golang"] },
  Rust: { category: "Programming", aliases: [] },
  PHP: { category: "Programming", aliases: [] },
  Ruby: { category: "Programming", aliases: [] },
  Kotlin: { category: "Programming", aliases: [] },
  Swift: { category: "Programming", aliases: [] },
  R: { category: "Data Analytics", aliases: ["r language", "r programming"] },
  MATLAB: { category: "Programming", aliases: ["matlab"] },

  SQL: { category: "Database", aliases: ["structured query language"] },
  MySQL: { category: "Database", aliases: ["my sql", "my-sql"] },
  PostgreSQL: { category: "Database", aliases: ["postgres", "postgre sql", "psql"] },
  MongoDB: { category: "Database", aliases: ["mongo", "mongo db"] },
  Oracle: { category: "Database", aliases: ["oracle db", "pl sql", "plsql"] },
  Redis: { category: "Database", aliases: [] },
  SQLite: { category: "Database", aliases: ["sq lite"] },
  Supabase: { category: "Database", aliases: [] },
  Firebase: { category: "Database", aliases: ["fire base"] },

  React: { category: "Web Development", aliases: ["react js", "reactjs", "react.js"] },
  "Next.js": { category: "Web Development", aliases: ["next js", "nextjs"] },
  Angular: { category: "Web Development", aliases: ["angular js", "angularjs"] },
  "Vue.js": { category: "Web Development", aliases: ["vue", "vuejs", "vue js"] },
  "Node.js": { category: "Web Development", aliases: ["node", "nodejs", "node js"] },
  Express: { category: "Web Development", aliases: ["express js", "expressjs"] },
  HTML: { category: "Web Development", aliases: ["html5"] },
  CSS: { category: "Web Development", aliases: ["css3"] },
  "Tailwind CSS": { category: "Web Development", aliases: ["tailwind", "tailwindcss"] },
  Bootstrap: { category: "Web Development", aliases: [] },
  "REST APIs": { category: "Web Development", aliases: ["rest", "restful api", "rest api", "api development"] },
  GraphQL: { category: "Web Development", aliases: ["graph ql"] },
  Django: { category: "Web Development", aliases: [] },
  Flask: { category: "Web Development", aliases: [] },
  "Spring Boot": { category: "Web Development", aliases: ["springboot", "spring"] },

  Excel: { category: "Data Analytics", aliases: ["ms excel", "microsoft excel", "advanced excel"] },
  "Power BI": { category: "Data Analytics", aliases: ["powerbi", "power-bi", "microsoft power bi"] },
  Tableau: { category: "Data Analytics", aliases: [] },
  Statistics: { category: "Data Analytics", aliases: ["statistical analysis", "stats"] },
  "Data Visualization": { category: "Data Analytics", aliases: ["data visualisation", "dataviz", "visualization"] },
  "Data Analysis": { category: "Data Analytics", aliases: ["data analytics", "analytics"] },
  Pandas: { category: "Data Analytics", aliases: [] },
  NumPy: { category: "Data Analytics", aliases: ["numpy"] },
  "Google Sheets": { category: "Data Analytics", aliases: ["spreadsheets"] },
  "Business Analysis": { category: "Data Analytics", aliases: ["requirement gathering", "business analytics"] },

  "Machine Learning": { category: "AI / Machine Learning", aliases: ["ml"] },
  "Deep Learning": { category: "AI / Machine Learning", aliases: ["dl", "neural networks"] },
  TensorFlow: { category: "AI / Machine Learning", aliases: ["tensor flow"] },
  PyTorch: { category: "AI / Machine Learning", aliases: ["torch", "py torch"] },
  "Scikit-learn": { category: "AI / Machine Learning", aliases: ["sklearn", "scikit learn"] },
  NLP: { category: "AI / Machine Learning", aliases: ["natural language processing"] },
  "Computer Vision": { category: "AI / Machine Learning", aliases: ["opencv", "cv"] },

  AWS: { category: "Cloud", aliases: ["amazon web services"] },
  Azure: { category: "Cloud", aliases: ["microsoft azure"] },
  "Google Cloud": { category: "Cloud", aliases: ["gcp", "google cloud platform"] },
  Docker: { category: "Cloud", aliases: [] },
  Kubernetes: { category: "Cloud", aliases: ["k8s"] },
  "CI/CD": { category: "Cloud", aliases: ["ci cd", "continuous integration", "jenkins"] },
  Linux: { category: "Cloud", aliases: ["unix", "shell scripting", "bash"] },
  Git: { category: "Cloud", aliases: ["github", "gitlab", "version control"] },

  "Network Security": { category: "Cybersecurity", aliases: ["networking security", "network defense"] },
  "Penetration Testing": { category: "Cybersecurity", aliases: ["pentesting", "ethical hacking"] },
  Cryptography: { category: "Cybersecurity", aliases: ["encryption"] },
  SIEM: { category: "Cybersecurity", aliases: ["splunk", "security monitoring"] },
  "Incident Response": { category: "Cybersecurity", aliases: [] },
  "Vulnerability Assessment": { category: "Cybersecurity", aliases: ["vapt"] },

  Solidity: { category: "Blockchain", aliases: [] },
  "Smart Contracts": { category: "Blockchain", aliases: ["smart contract development"] },
  Ethereum: { category: "Blockchain", aliases: ["evm"] },
  "Web3.js": { category: "Blockchain", aliases: ["web3", "ethers.js", "ethers"] },
  Hardhat: { category: "Blockchain", aliases: ["truffle"] },

  Communication: { category: "Soft Skills", aliases: ["verbal communication", "written communication"] },
  Teamwork: { category: "Soft Skills", aliases: ["collaboration", "team work"] },
  Leadership: { category: "Soft Skills", aliases: ["team lead"] },
  "Problem Solving": { category: "Soft Skills", aliases: ["problem-solving", "analytical thinking"] },
  "Project Management": { category: "Soft Skills", aliases: ["agile", "scrum", "jira"] },
  "Time Management": { category: "Soft Skills", aliases: [] },
  Presentation: { category: "Soft Skills", aliases: ["public speaking"] },
};

function key(value: string): string {
  return value
    .toLowerCase()
    .replace(/[._\-/\\]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

const LOOKUP = new Map<string, { name: string; category: SkillCategory }>();
for (const [name, meta] of Object.entries(CANONICAL)) {
  LOOKUP.set(key(name), { name, category: meta.category });
  for (const alias of meta.aliases) LOOKUP.set(key(alias), { name, category: meta.category });
}

export type NormalizedSkill = { name: string; category: SkillCategory; known: boolean };

/** "JS" -> JavaScript / Programming. Unknown terms keep a tidied name and "Other". */
export function normalizeSkill(raw: string): NormalizedSkill | null {
  const cleaned = raw.replace(/[^\p{L}\p{N}+#./\- ]/gu, " ").trim();
  if (cleaned.length < 2 || cleaned.length > 60) return null;
  const hit = LOOKUP.get(key(cleaned));
  if (hit) return { ...hit, known: true };
  const tidy = cleaned.replace(/\s+/g, " ");
  return {
    name: tidy.replace(/\b\p{Ll}/gu, (c) => c.toUpperCase()),
    category: "Other",
    known: false,
  };
}

export function categorizeSkill(name: string): SkillCategory {
  return normalizeSkill(name)?.category ?? "Other";
}

/** Same-skill test after normalisation ("React.js" === "react"). */
export function sameSkill(a: string, b: string): boolean {
  const na = normalizeSkill(a);
  const nb = normalizeSkill(b);
  if (!na || !nb) return false;
  return key(na.name) === key(nb.name);
}

/**
 * Deterministic keyword extraction from free text (resume, credential description).
 * Only matches skills that exist in the taxonomy above, so it can never invent a skill.
 */
export function extractSkillsFromText(text: string): NormalizedSkill[] {
  const haystack = ` ${key(text)} `;
  const found = new Map<string, NormalizedSkill>();
  for (const [alias, meta] of LOOKUP.entries()) {
    const escaped = alias.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const pattern = new RegExp(`(^|[^\\p{L}\\p{N}])${escaped}([^\\p{L}\\p{N}]|$)`, "u");
    if (pattern.test(haystack)) found.set(meta.name, { ...meta, known: true });
  }
  return [...found.values()].sort((a, b) => a.name.localeCompare(b.name));
}

/** Curated target roles with their required / preferred skills. */
export const TARGET_ROLES: Record<string, { required: string[]; preferred: string[] }> = {
  "Data Analyst": {
    required: ["SQL", "Excel", "Data Visualization", "Statistics", "Python", "Data Analysis"],
    preferred: ["Power BI", "Tableau", "R", "Communication"],
  },
  "Software Developer": {
    required: ["Java", "Data Structures", "Git", "SQL", "Problem Solving"],
    preferred: ["Docker", "REST APIs", "Linux", "Teamwork"],
  },
  "Full Stack Developer": {
    required: ["JavaScript", "React", "Node.js", "SQL", "HTML", "CSS", "REST APIs"],
    preferred: ["TypeScript", "MongoDB", "Docker", "Git"],
  },
  "Java Developer": {
    required: ["Java", "Spring Boot", "SQL", "REST APIs", "Git"],
    preferred: ["Docker", "MySQL", "Problem Solving"],
  },
  "Python Developer": {
    required: ["Python", "SQL", "Django", "REST APIs", "Git"],
    preferred: ["Flask", "Pandas", "Docker", "Linux"],
  },
  "Business Analyst": {
    required: ["Excel", "SQL", "Business Analysis", "Communication", "Data Visualization"],
    preferred: ["Power BI", "Project Management", "Presentation"],
  },
  "AI/ML Engineer": {
    required: ["Python", "Machine Learning", "Statistics", "Pandas", "NumPy"],
    preferred: ["TensorFlow", "PyTorch", "Deep Learning", "NLP", "AWS"],
  },
  "Cybersecurity Analyst": {
    required: ["Network Security", "Linux", "Cryptography", "Incident Response"],
    preferred: ["Penetration Testing", "SIEM", "Vulnerability Assessment", "Python"],
  },
  "Blockchain Developer": {
    required: ["Solidity", "Smart Contracts", "JavaScript", "Ethereum"],
    preferred: ["Hardhat", "Web3.js", "TypeScript", "Cryptography"],
  },
};

export const TARGET_ROLE_NAMES = Object.keys(TARGET_ROLES);
