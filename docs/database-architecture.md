# Database Architecture

## Scope

This document describes the current Supabase schema for OPEN EDUCATION. It is a database foundation, not a claim that the corresponding learner-facing screens or application workflows are complete.

## Academic catalog

The catalog uses:

**Faculty → Department → Program → Course → Module → Lesson**

Standalone knowledge resources remain possible through `knowledge_nodes` and `content_items`. Knowledge nodes can be linked to multiple competencies without copying the underlying content.

## Learning level and difficulty

The `courses` table now separates:

- `learning_level`: nullable small integer from 0 to 3 (0 Beginner, 1 Foundation, 2 Advanced, 3 Specialized).
- `course_difficulty`: introductory, intermediate, advanced, or mixed.
- Learner proficiency is not stored as one global account level; it will be represented per competency when assessment evidence is implemented.

The old `courses.level` column remains for backward compatibility. New application code should use `learning_level` and `course_difficulty`; the legacy column can be retired after code migration.

## Learning Collections

Tables:

- `learning_collections`: owner, title, description, collection type, visibility, publication status, and timestamps.
- `learning_collection_sections`: optional groups within a collection.
- `learning_collection_items`: references to courses, modules, lessons, knowledge nodes, or content items.
- `learning_collection_item_notes`: owner-only personal notes, stored separately from publicly visible collection entries.

Design guarantees:

- One learner can own multiple collections.
- A collection can be private, unlisted, or public.
- A collection can be draft, published, or archived.
- Items may be ordered or left unordered; sections are optional.
- A resource can appear in multiple collections without duplicating its content.
- The item table uses typed foreign-key columns and a check constraint to require exactly one valid resource reference. It does not rely on an unchecked polymorphic ID.
- A section reference must belong to the same collection as its item.
- Removing an item from a collection does not delete the underlying resource.
- Deleting a resource cascades only to its collection entry.
- Lesson progress remains in `learning_progress`, keyed by learner and lesson; collection membership does not create duplicate progress.
- Private notes are not readable through the anonymous Data API.

**Visibility note:** unlisted is link-discoverable, not confidential. Treat private as the setting for information that should only be visible to the owner.

**Review note:** publication status is not academic review status. A public community collection must be labelled as community-created and not academically reviewed until a separate review workflow is implemented. Do not imply that publication validates the academic sequence.

## Competencies and prerequisites

Tables:

- `competencies`: reusable skills or learning outcomes with draft, review, verified, community, and archived states.
- `competency_prerequisites`: directed competency dependencies with `required` or `recommended` semantics and an editorial status.
- `course_competencies`: maps course-level outcomes to competencies.
- `course_lesson_competencies`: maps individual lessons to competencies.
- `knowledge_node_competencies`: links reusable knowledge concepts to competencies.

Access model:

- Learners can submit competency and prerequisite drafts attributed to their own account.
- Authors can read their own drafts.
- Public users can read verified/community competencies and verified prerequisite links only when both competencies are publicly visible.
- Course, lesson, and knowledge-node mappings are read-only to public/authenticated clients; trusted server-side operations maintain them.

Formal academic gating should use `competency_prerequisites`, not a generic “related” knowledge link. `required` and `recommended` remain distinct. Suggested next steps are recommendations, not prerequisite edges.

**Not yet implemented:** reviewer-facing approval workflows, competency evidence/placement assessments, and database-level cycle detection for prerequisite graphs. Until these exist, do not use prerequisite records to automatically block learner access.

## Knowledge relationships

The existing `knowledge_nodes` and `knowledge_relations` tables are retained and extended with semantic relation types such as explains, builds_on, applies, contrasts, example_of, and supports. The legacy `prerequisite` relation value remains for compatibility; new formal prerequisite logic belongs in `competency_prerequisites`.

## Security and Data API

All 25 tables in the exposed `public` schema currently have Row Level Security enabled.

New tables have explicit least-privilege grants because Supabase no longer automatically exposes newly created public-schema tables through the Data API:

- Public catalog/collection data: SELECT only for `anon` and `authenticated`, filtered by RLS.
- Learner-owned collections and drafts: authenticated CRUD, constrained by ownership RLS.
- Private collection notes: authenticated access only, constrained to the collection owner.
- Competency mapping tables: public/authenticated SELECT only; trusted server-side operations write them.
- `service_role` retains server-side management privileges and must never be exposed in a browser.

Authorization uses `auth.uid()` and database-owned role assignments. Never authorize based on user-editable profile metadata.

## Verification performed

- Confirmed the Supabase project is active and the migration history includes the new schema changes.
- Confirmed all 25 public tables have RLS enabled.
- Confirmed public SELECT grants exist for the intended public tables and no anonymous SELECT grant exists on private collection notes.
- Ran transaction-scoped RLS checks: the owner could read their private collection and own competency draft; an anonymous role could read a published public collection but could not read a private collection or draft. Test rows were rolled back.
- Re-ran Supabase advisors. No remaining unindexed-foreign-key or overlapping collection SELECT-policy warnings were reported. The remaining performance notices are unused-index notices on a new/mostly empty schema and should be re-evaluated after real data and query traffic exist.

## Remaining operational item

Supabase Security Advisor reports that leaked-password protection is disabled. Enable it in Supabase Auth password/security settings before public launch. This setting has not been changed as part of the database migration.
