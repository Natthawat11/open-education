export type Course = {
  slug: string;
  title: string;
  subject: string;
  level: "Beginner" | "Intermediate";
  duration: string;
  description: string;
  outcomes: string[];
  modules: { title: string; lessons: string[] }[];
};

export const courses: Course[] = [
  {
    slug: "mathematics-foundations",
    title: "Mathematics Foundations",
    subject: "Mathematics",
    level: "Beginner",
    duration: "Self-paced",
    description: "Build a reliable foundation in mathematical language, algebra, functions, and problem-solving.",
    outcomes: ["Use mathematical notation with confidence", "Manipulate algebraic expressions and equations", "Understand functions, graphs, and relationships", "Explain the reasoning behind a solution"],
    modules: [
      { title: "Mathematical language", lessons: ["Numbers, symbols, and notation", "Sets and intervals", "Expressions and equations"] },
      { title: "Algebra essentials", lessons: ["Working with expressions", "Linear equations and inequalities", "Polynomials and factorisation"] },
      { title: "Functions and graphs", lessons: ["What is a function?", "Domain and range", "Reading and sketching graphs"] },
    ],
  },
  {
    slug: "physics-mechanics",
    title: "Physics: Classical Mechanics",
    subject: "Physics",
    level: "Beginner",
    duration: "Self-paced",
    description: "Explore motion and forces through models, diagrams, mathematical relationships, and everyday examples.",
    outcomes: ["Describe motion using physical quantities", "Interpret position-time and velocity-time graphs", "Apply Newton's laws conceptually", "Connect conservation principles to physical systems"],
    modules: [
      { title: "Describing motion", lessons: ["Units and measurement", "Displacement and velocity", "Acceleration and motion graphs"] },
      { title: "Forces", lessons: ["Forces and free-body diagrams", "Newton's laws of motion", "Friction and equilibrium"] },
      { title: "Energy and momentum", lessons: ["Work and kinetic energy", "Conservation of energy", "Momentum and collisions"] },
    ],
  },
  {
    slug: "computer-science-intro",
    title: "Introduction to Computer Science",
    subject: "Computer Science",
    level: "Beginner",
    duration: "Self-paced",
    description: "Learn how computers represent information and how algorithms turn instructions into useful results.",
    outcomes: ["Explain basic data representation", "Trace simple algorithms", "Use variables, conditions, and loops", "Break problems into smaller steps"],
    modules: [
      { title: "Computational thinking", lessons: ["Decomposition and abstraction", "Algorithms and flowcharts", "Evaluating solutions"] },
      { title: "Programming concepts", lessons: ["Values and variables", "Conditions and decisions", "Loops and repetition"] },
      { title: "Data and systems", lessons: ["Binary representation", "Memory and storage", "How programs run"] },
    ],
  },
];

export function getCourse(slug: string) {
  return courses.find((course) => course.slug === slug);
}
