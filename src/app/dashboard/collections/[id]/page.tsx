import { ConfirmSubmitButton } from "@/components/collections/confirm-submit-button";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft, BookOpen, Globe2, Link2, LockKeyhole, Plus } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { addCollectionSection, addCourseToCollection, deleteCollectionSection, removeCollectionItem, saveCollectionItemNote, updateCollection } from "@/app/actions/collections";

export const metadata = {
  title: "Collection — OPEN EDUCATION",
  description: "Organise your own learning resources.",
};

type Params = Promise<{ id: string }>;
type SearchParams = Promise<{ notice?: string; error?: string }>;

export default async function CollectionDetailPage({ params, searchParams }: { params: Params; searchParams: SearchParams }) {
  const { id } = await params;
  const query = await searchParams;
  const supabase = await createClient();
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) redirect("/login?next=/dashboard/collections");

  const { data: collection, error: collectionError } = await supabase
    .from("learning_collections")
    .select("id, owner_id, title, description, visibility, publication_status, collection_type, created_at")
    .eq("id", id)
    .eq("owner_id", user.id)
    .maybeSingle();
  if (collectionError || !collection) notFound();

  const [{ data: sections }, { data: items }, { data: courses }] = await Promise.all([
    supabase.from("learning_collection_sections").select("id, title, description, position").eq("collection_id", id).order("position", { ascending: true }),
    supabase.from("learning_collection_items").select("id, course_id, section_id, position, curator_note").eq("collection_id", id).order("position", { ascending: true }),
    supabase.from("courses").select("id, title, slug, description, level").eq("status", "published").order("title", { ascending: true }),
  ]);
  const itemIds = (items ?? []).map((item) => item.id);
  const { data: notes } = itemIds.length
    ? await supabase.from("learning_collection_item_notes").select("item_id, note").in("item_id", itemIds)
    : { data: [] as { item_id: string; note: string }[] };
  const noteByItem = new Map((notes ?? []).map((note) => [note.item_id, note.note]));
  const sectionById = new Map((sections ?? []).map((section) => [section.id, section.title]));
  const courseIds = (items ?? []).map((item) => item.course_id).filter((courseId): courseId is string => Boolean(courseId));
  const { data: savedCourses } = courseIds.length
    ? await supabase.from("courses").select("id, title, slug, description").in("id", courseIds)
    : { data: [] as { id: string; title: string; slug: string; description: string | null }[] };
  const savedById = new Map((savedCourses ?? []).map((course) => [course.id, course]));
  const savedIds = new Set(courseIds);
  const availableCourses = (courses ?? []).filter((course) => !savedIds.has(course.id));

  const visibilityLabel = collection.visibility === "private" ? "Private" : collection.visibility === "unlisted" ? "Unlisted" : "Public";
  const VisibilityIcon = collection.visibility === "private" ? LockKeyhole : collection.visibility === "unlisted" ? Link2 : Globe2;

  return (
    <main className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="container flex items-center justify-between py-5">
          <Link href="/dashboard/collections" className="text-sm font-bold text-blue-600"><ArrowLeft className="mr-2 inline" size={15}/> All collections</Link>
          <Link href="/" className="font-black tracking-tight text-slate-900">OPEN <span className="text-blue-600">EDUCATION</span></Link>
        </div>
      </header>
      <section className="container max-w-5xl py-12">
        <p className="eyebrow">Your collection</p>
        <div className="mt-3 flex flex-wrap items-start justify-between gap-4">
          <div><h1 className="text-3xl font-black tracking-tight text-slate-950 sm:text-4xl">{collection.title}</h1><p className="mt-3 max-w-2xl leading-7 text-slate-500">{collection.description || "A learner-owned space for collecting knowledge and learning resources."}</p></div>
          <span className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-600"><VisibilityIcon size={14}/>{visibilityLabel}</span>
        </div>
        {query.notice && <p role="status" className="mt-6 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">{query.notice}</p>}
        {query.error && <p role="alert" className="mt-6 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">{query.error}</p>}

        <div className="mt-9 grid gap-6 lg:grid-cols-[1fr_1fr]">
          <section className="soft-card p-6">
            <h2 className="text-lg font-extrabold text-slate-900">Collection settings</h2>
            <form action={updateCollection} className="mt-5 space-y-4">
              <input type="hidden" name="id" value={collection.id}/>
              <div><label htmlFor="title" className="mb-2 block text-sm font-semibold text-slate-700">Title</label><input id="title" name="title" required maxLength={160} defaultValue={collection.title} className="auth-input"/></div>
              <div><label htmlFor="description" className="mb-2 block text-sm font-semibold text-slate-700">Description</label><textarea id="description" name="description" maxLength={2000} rows={3} defaultValue={collection.description ?? ""} className="auth-input resize-y"/></div>
              <div><label htmlFor="visibility" className="mb-2 block text-sm font-semibold text-slate-700">Visibility</label><select id="visibility" name="visibility" defaultValue={collection.visibility} className="auth-input"><option value="private">Private — only me</option><option value="unlisted">Unlisted — anyone with the link</option><option value="public">Public — community discovery</option></select></div>
              <p className="text-xs leading-5 text-slate-400">Switching to Unlisted or Public publishes this collection. Switching to Private returns it to draft. Unlisted links are not confidential.</p>
              {collection.publication_status === "published" && collection.visibility !== "private" && <Link href={"/collections/" + collection.id} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 text-sm font-bold text-blue-600 hover:text-blue-700">Open shared collection <Link2 size={15}/></Link>}
              <button type="submit" className="rounded-full bg-blue-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-blue-700">Save changes</button>
            </form>
          </section>

          <section className="soft-card p-6">
            <h2 className="text-lg font-extrabold text-slate-900">Organise with sections</h2>
            <p className="mt-2 text-sm leading-6 text-slate-500">Sections are optional. Use them to group resources, or keep one simple list.</p>
            <form action={addCollectionSection} className="mt-5 flex gap-2">
              <input type="hidden" name="collection_id" value={collection.id}/>
              <input name="title" required maxLength={160} placeholder="e.g. Core concepts" className="auth-input min-w-0"/>
              <button type="submit" aria-label="Add section" className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-blue-600 text-white hover:bg-blue-700"><Plus size={18}/></button>
            </form>
            <div className="mt-5 space-y-2">
              {sections && sections.length > 0 ? sections.map((section) => (
                <div key={section.id} className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50 px-4 py-3">
                  <span className="text-sm font-semibold text-slate-700">{section.title}</span>
                  <form action={deleteCollectionSection}><input type="hidden" name="id" value={section.id}/><input type="hidden" name="collection_id" value={collection.id}/><ConfirmSubmitButton label="Remove" ariaLabel={"Remove section " + section.title} message="Remove this section? Resources in it will remain in your collection." className="text-xs font-semibold text-slate-400 hover:text-rose-600"/></form>
                </div>
              )) : <p className="rounded-xl border border-dashed border-slate-200 px-4 py-5 text-center text-sm text-slate-400">No sections yet. You can add them whenever you want.</p>}
            </div>
          </section>
        </div>

        <section className="mt-8">
          <div className="flex flex-wrap items-end justify-between gap-3"><div><p className="eyebrow">Your saved resources</p><h2 className="mt-2 text-2xl font-black text-slate-950">Collection contents</h2></div><span className="text-xs text-slate-400">{items?.length ?? 0} items</span></div>
          {items && items.length > 0 ? (
            <div className="mt-5 space-y-3">
              {items.map((item) => {
                const course = item.course_id ? savedById.get(item.course_id) : undefined;
                return <article key={item.id} className="soft-card p-5">
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex min-w-0 items-center gap-3"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-blue-50 text-blue-700"><BookOpen size={19}/></span><div className="min-w-0"><h3 className="truncate font-bold text-slate-900">{course?.title ?? "Learning resource"}</h3><p className="mt-1 line-clamp-1 text-xs text-slate-400">{course?.description ?? "Resource details are not currently available."}</p><p className="mt-1 text-xs text-blue-600">{item.section_id ? sectionById.get(item.section_id) ?? "Section" : "Unsectioned"}</p></div></div>
                    <form action={removeCollectionItem}><input type="hidden" name="id" value={item.id}/><input type="hidden" name="collection_id" value={collection.id}/><ConfirmSubmitButton label="Remove" message="Remove this resource from the collection? The original learning resource will not be deleted." className="shrink-0 text-xs font-semibold text-slate-400 hover:text-rose-600"/></form>
                  </div>
                  <form action={saveCollectionItemNote} className="mt-4 border-t border-slate-100 pt-4">
                    <input type="hidden" name="item_id" value={item.id}/><input type="hidden" name="collection_id" value={collection.id}/>
                    <label htmlFor={"note-" + item.id} className="mb-2 block text-xs font-bold text-slate-600">Your private note</label>
                    <textarea id={"note-" + item.id} name="note" maxLength={5000} rows={2} defaultValue={noteByItem.get(item.id) ?? ""} placeholder="Write a reminder, question, or thought..." className="auth-input resize-y text-sm"/>
                    <div className="mt-2 flex justify-end"><button type="submit" className="rounded-full border border-slate-200 px-4 py-2 text-xs font-bold text-slate-600 hover:border-blue-200 hover:text-blue-700">Save note</button></div>
                  </form>
                </article>;
              })}
            </div>
          ) : (
            <div className="mt-5 rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-10 text-center">
              <BookOpen className="mx-auto text-slate-300" size={30}/>
              <h3 className="mt-3 font-bold text-slate-900">This collection is ready for resources</h3>
              <p className="mx-auto mt-2 max-w-lg text-sm leading-6 text-slate-500">Add published courses from the catalogue below. You can also keep this collection as an empty space until something catches your interest.</p>
            </div>
          )}
        </section>

        <section className="mt-8">
          <div className="flex items-center justify-between gap-3"><h2 className="text-lg font-extrabold text-slate-900">Available courses</h2><Link href="/courses" className="text-sm font-bold text-blue-600 hover:text-blue-700">Browse previews</Link></div>
          {availableCourses.length > 0 ? (
            <div className="mt-4 grid gap-3 md:grid-cols-2">
              {availableCourses.map((course) => <article key={course.id} className="soft-card flex items-center justify-between gap-4 p-5"><div className="min-w-0"><h3 className="font-bold text-slate-900">{course.title}</h3><p className="mt-1 text-xs text-slate-400">{course.level} · {course.description ?? "Published course"}</p></div><form action={addCourseToCollection} className="flex shrink-0 flex-col gap-2"><input type="hidden" name="collection_id" value={collection.id}/><input type="hidden" name="course_id" value={course.id}/>{sections && sections.length > 0 && <select name="section_id" aria-label="Choose section" defaultValue="" className="max-w-36 rounded-lg border border-slate-200 bg-white px-2 py-2 text-xs"><option value="">No section</option>{sections.map((section) => <option key={section.id} value={section.id}>{section.title}</option>)}</select>}<button type="submit" className="rounded-full bg-blue-600 px-4 py-2 text-xs font-bold text-white hover:bg-blue-700">Add</button></form></article>)}
            </div>
          ) : (
            <p className="mt-4 rounded-xl border border-slate-200 bg-white p-5 text-sm leading-6 text-slate-500">There are no published courses in the live catalogue yet. The course pages currently show learning previews, so they are not added as real resources until their content is published.</p>
          )}
        </section>
      </section>
    </main>
  );
}
