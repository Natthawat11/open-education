# Learning Collections

## Product principle

**The right to learn belongs to the learner.**

OPEN EDUCATION provides knowledge, learning tools, context, and recommendations. It does not prescribe a single destination, career, specialization, or mandatory sequence for every learner.

A learner may follow a guided pathway, explore independently, refresh foundations across subjects, or combine these approaches. Learning Collections make that freedom concrete.

## What a Learning Collection is

A Learning Collection is a learner-curated or platform-curated grouping of learning resources. It is a flexible container, not a qualification, course, or mandatory pathway.

Examples:
- "Refresh my foundations" — selected introductory resources from mathematics, physics, chemistry, and English.
- "Understand computer science" — programming, logic, algorithms, and computer systems.
- "Things I am curious about" — unrelated topics collected for personal interest.

Collections may be:
- **Personal** — created and managed by an individual learner.
- **Community** — voluntarily shared by a learner or contributor.
- **Platform-curated** — maintained by OPEN EDUCATION editors or verified educators.

## Learner freedoms

A learner can:
- Create, rename, describe, reorder, and delete their own collections.
- Add or remove eligible resources at any time.
- Mix subjects, faculties, departments, courses, modules, lessons, and standalone knowledge resources.
- Arrange resources in any order, or leave the collection unordered.
- Keep a collection private, share it with a link, or publish it to the community.
- Pause, resume, duplicate, or abandon a collection without penalty.
- Keep multiple collections and switch between them freely.
- Learn an item without adding it to a collection, and add an item without enrolling in its course.

The platform must not require a learner to create a collection, select a pathway, or declare a goal.

## Recommendations are not restrictions

The interface may show prerequisite guidance, estimated preparation, related concepts, and suggested next resources.

These must be clearly distinguished:
- **Required prerequisite** — a genuine academic dependency where the target material cannot reasonably be understood without the prior competency.
- **Recommended preparation** — helpful context, but not a gate.
- **Suggested next step** — an optional recommendation based on a learner's interests or progress.

A prerequisite should block access only when there is a defensible academic or safety reason, and the reason must be visible. Course order, platform preference, or a desire to improve completion metrics is not sufficient reason to restrict access.

## Collection structure

A collection has:
- Title
- Optional description
- Owner or curator
- Visibility: private, unlisted, or public
- Optional cover image
- Optional tags and subject labels
- Ordered sections (optional)
- Resource entries
- Created and updated timestamps

Each resource entry references an existing platform resource rather than copying its content. It may have:
- Position within the collection or section
- Optional learner note
- Optional reason for inclusion
- Optional completion state scoped to this collection

A resource can appear in many collections. Removing it from one collection must never delete the underlying course, lesson, or knowledge resource.

## Progress and identity

Collection progress is an organizational view, not a grade or credential. The platform should distinguish:
- Resource completion (the learner's progress on the underlying lesson or course)
- Collection progress (how much of this particular collection the learner has chosen to complete)

Adding the same lesson to two collections must not create two conflicting lesson-progress records. Underlying learning progress remains attached to the learner and the resource; collection-specific status is separate and optional.

## Trust and community safety

- Platform-curated collections identify their curator and review status.
- Community collections identify their creator and publication date.
- Collections do not imply that their sequence is academically validated.
- Report, moderation, and revision-history mechanisms apply to public collections.
- A learner's private collection is visible only to its owner and explicitly authorized collaborators.
- Public sharing must not expose private notes or personal learning history.

## Suggested data model

Keep collections separate from the academic catalog and learning paths.

- **learning_collections**: owner, title, description, visibility, source type, publication/review metadata, timestamps.
- **learning_collection_sections**: collection, title, position.
- **learning_collection_items**: collection, optional section, resource type, resource ID, position, notes, timestamps.
- Optional future **learning_collection_collaborators**: collection, user, permission level.

Use explicit resource types and validate that referenced resources exist and are eligible for inclusion. Prefer normalized references over storing copied lesson content. Add uniqueness and ordering constraints where appropriate.

All user-owned tables must have Row Level Security enabled. Ownership must be checked using the authenticated user ID, not user-editable profile metadata. Public reads should expose only published public collections and their eligible items. Private notes and collaborator access require separate policies. New public-schema tables must include deliberate Data API grants as well as RLS policies; grants and RLS solve different parts of access control.

## Acceptance criteria

1. A learner can study without creating or joining any collection.
2. A learner can create multiple independent collections.
3. A collection can mix resources from different academic subjects.
4. Resource order is optional and learner-controlled.
5. Recommendations and prerequisites are labeled distinctly.
6. Adding or removing an item never changes the underlying catalog resource.
7. The same resource can appear in multiple collections without duplicating learning progress.
8. Private collections and notes are not exposed to other users.
9. Public collections disclose their creator/curator and review status.
10. Learners can switch between guided pathways and open exploration at any time.

## Guiding statement

**Learning should not require a destination. Knowledge is valuable even when there is no specific goal.**
