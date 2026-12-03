# Learning Architecture

## Purpose

Learning Architecture defines how OPEN EDUCATION organizes academic knowledge without forcing every learner into one prescribed route. The catalog provides structure and context; learners retain control over what they study, when they study it, and whether they follow a pathway at all.

## 1. Academic catalog hierarchy

Use the following hierarchy for formal academic organization:

**Faculty → Department → Program → Course → Module → Lesson**

- Faculty: broad academic domain.
- Department: subject area within a faculty.
- Program: coherent academic curriculum or program of study.
- Course: a substantial learning unit with outcomes and assessment.
- Module: a thematic division within a course.
- Lesson: an individual learning unit.

Not every learning resource must belong to a Program or Course. Standalone knowledge resources should be supported and may be linked to multiple catalog locations.

## 2. Learning difficulty and learning level are different

Do not overload one `level` field with multiple meanings.

### Learning level

Use a learner-facing knowledge progression:
- Level 0 — Beginner: assumes no prior knowledge; introduces vocabulary and basic ideas.
- Level 1 — Foundation: establishes core principles, methods, and introductory applications.
- Level 2 — Advanced: develops deeper theory, complex analysis, and challenging applications.
- Level 3 — Specialized: focuses on a subfield, expert practice, research, or professional application.

Level 3 may branch into multiple specializations, such as AI, cybersecurity, software engineering, computer networks, and data science.

### Course difficulty

Course difficulty is a separate descriptive property, such as introductory, intermediate, advanced, or mixed. It describes the material's challenge, not a universal rank assigned to the learner.

### Learner proficiency

Proficiency is specific to a subject or competency. A learner may be at Foundation in Mathematics and Advanced in Programming at the same time. Never use one global learner level to represent all knowledge.

## 3. Learning modes

These modes are flexible ways to use the platform, not permanent account categories:

- **Open Learning** — freely explore subjects and resources without declaring a goal or following a fixed sequence.
- **Foundation Learning** — refresh foundational knowledge across one or more subjects.
- **Guided Learning** — follow a structured route with transparent prerequisites and progression suggestions.
- **Specialized Learning** — pursue deeper study in a chosen field or subfield.

A learner can switch modes at any time, combine them, or use none of them. Learning does not require a destination.

## 4. Prerequisite semantics

Prerequisites describe academic dependencies, not platform preferences.

Represent at least three relationships:
- **Required prerequisite** — a defensible competency dependency. If access is restricted, explain the reason and provide a route to demonstrate equivalent knowledge.
- **Recommended preparation** — useful background, but never an access gate.
- **Suggested next step** — optional recommendation based on interests, goals, or progress.

Prerequisites should point to competencies or learning outcomes where possible, not merely require completion of an entire course. A learner who already has the competency should be able to demonstrate it through a placement assessment or another approved method.

Do not block access solely to enforce course order, improve completion statistics, or promote a particular program.

## 5. Knowledge graph and cross-links

Learning resources should be reusable across the platform. A lesson or knowledge concept may be relevant to multiple courses, programs, and collections without duplicating its content.

Support typed relationships such as:
- explains / is explained by
- builds on / requires
- applies / is applied by
- related to
- contrasts with
- example of

Each relationship should have a clear direction where applicable, optional explanatory context, and provenance or curator metadata. Avoid treating every related link as a prerequisite.

## 6. Learning Collections

Learning Collections are flexible containers that may combine resources across subjects. They are separate from formal academic programs and guided learning paths.

- Learners may create multiple private, unlisted, or public collections.
- Collections may be ordered, grouped into sections, or left unordered.
- Adding or removing a resource never changes the underlying resource.
- A resource can appear in many collections.
- Collection progress is distinct from the learner's underlying lesson progress.
- Curated collections disclose their creator and review status.

See `docs/learning-collections.md` for the full product requirements.

## 7. Placement and progression

Placement assessment should identify demonstrated competency, not infer ability from age, institution, course title, or years of study.

After assessment, the platform may:
- suggest an appropriate starting point;
- identify gaps and explain why they matter;
- offer optional preparation resources;
- let the learner choose a different starting point where no defensible restriction applies.

Progression recommendations should explain the evidence and criteria behind them. Passing a level should suggest next opportunities, not lock the learner into a single path.

## 8. Course information contract

Every published course should provide, where applicable:
- title, summary, description, language, and responsible author/curator;
- intended audience and assumed prior knowledge;
- learning outcomes;
- learning level and course difficulty as separate fields;
- required prerequisites and recommended preparation, clearly distinguished;
- syllabus/modules and lesson list;
- assessment approach and completion criteria;
- estimated effort, if meaningful;
- sources, licensing, review status, and revision history;
- optional next steps and related resources.

Missing metadata should be shown as unavailable rather than silently inferred.

## 9. Data architecture guidance

Keep the academic catalog, competency model, relationship graph, learning paths, and learner-created collections as distinct concepts.

Suggested future entities:
- academic catalog: faculties, departments, programs, courses, modules, lessons;
- competencies: competencies, learning outcomes, resource-to-competency mappings;
- prerequisites: typed dependency edges between competencies or resources;
- knowledge graph: typed resource relationships;
- pathways: pathway definitions and ordered/conditional pathway steps;
- collections: learner-owned or platform-curated collections and resource entries;
- learner state: enrollments, lesson progress, assessment attempts, and demonstrated competencies.

Use stable IDs and foreign keys. Prefer normalized resource references to copying lesson content. Validate resource types and ownership on the server. Use database constraints for invariants that must hold regardless of client behavior.

All user-owned data must be protected by Row Level Security and deliberate Data API grants. Public catalog reads should expose only published content. Keep private notes and personal progress private. Do not weaken existing academic-catalog RLS policies.

Before applying schema migrations, inspect the live database and existing migrations, design backward-compatible changes, and verify policies and grants. Do not assume that a proposed schema is already implemented.

## 10. Acceptance criteria

1. The catalog supports the full academic hierarchy while allowing standalone resources.
2. Learning level, course difficulty, and learner proficiency are separate concepts.
3. Learner proficiency can differ by subject or competency.
4. Open, Foundation, Guided, and Specialized Learning are optional, switchable modes.
5. Required prerequisites, recommended preparation, and suggested next steps are visibly distinct.
6. Learners with equivalent prior knowledge can demonstrate competency without repeating unnecessary material.
7. Knowledge resources can connect across courses and subjects without content duplication.
8. Learners can create and use collections independently of formal pathways.
9. Recommendations explain their rationale and do not become arbitrary restrictions.
10. Published academic content exposes learning outcomes, sources, licensing, and review status.

## Guiding principle

**Structure should make knowledge easier to navigate, never take ownership of the learner's choices.**
