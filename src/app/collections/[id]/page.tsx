import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, BookOpen, Globe2, Link2 } from "lucide-react";
import { createClient } from "@/lib/supabase/server";

export const metadata = {
  title: "Shared Learning Collection — OPEN EDUCATION",
  description: "A learner-created collection of learning resources.",
};

export default async function SharedCollectionPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: collection } = await supabase
    .from("learning_collections")
    .select("id, title, description, visibility, publication_status, created_at")
    .eq("id", id)
    .eq("publication_status", "published")
    .in("visibility", ["public", "unlisted"])
    .maybeSingle();
  if (!collection) notFound();

  const [{ data: sections }, { data: items }] = await Promise.all([
    supabase.from("learning_collection_sections").select("id, title, position").eq("collection_id", id).order("position", { ascending: true }),
    supabase.from("learning_collection_items").select("id, section_id, resource_type, course_id, module_id, lesson_id, knowledge_node_id, content_item_id, position").eq("collection_id", id).order("position", { ascending: true }),
  ]);
  const courseIds = (items ?? []).map((item) => item.course_id).filter((courseId): courseId is string => Boolean(courseId));
  const { data: courses } = courseIds.length
    ? await supabase.from("courses").select("id, title, slug, description, level").in("id", courseIds).eq("status", "published")
    : { data: [] as { id: string; title: string; slug: string; description: string | null; level: string }[] };
  const courseById = new Map((courses ?? []).map((course) => [course.id, course]));
  const sectionById = new Map((sections ?? []).map((section) => [section.id, section.title]));
  const visibilityLabel = collection.visibility === "unlisted" ? "Unlisted collection" : "Public collection";
  const VisibilityIcon = collection.visibility === "unlisted" ? Link2 : Globe2;

  return (
    <main className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="container flex items-center justify-between py-5">
          <Link href="/explore" className="text-sm font-bold text-blue-600"><ArrowLeft className="mr-2 inline" size={15}/> Explore</Link>
          <Link href="/" className="font-black tracking-tight text-slate-900">OPEN <span className="text-blue-600">EDUCATION</span></Link>
        </div>
      </header>
      <section className="container max-w-4xl py-14">
        <span className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-600"><VisibilityIcon size={14}/>{visibilityLabel}</span>
        <p className="eyebrow mt-7">Learner-created collection</p>
        <h1 className="mt-3 text-4xl font-black tracking-tight text-slate-950 sm:text-5xl">{collection.title}</h1>
        <p className="mt-5 max-w-3xl text-lg leading-8 text-slate-600">{collection.description || "A collection of learning resources shared by a learner."}</p>
        <div className="mt-8 rounded-2xl border border-blue-100 bg-blue-50/70 p-5 text-sm leading-6 text-blue-900">
          This is a learner-created collection, not an official course, qualification, or endorsement by OPEN EDUCATION. Publication status does not mean the collection has undergone academic review.
        </div>
        <section className="mt-10">
          <div className="flex items-end justify-between gap-4"><div><p className="eyebrow">Shared resources</p><h2 className="mt-2 text-2xl font-black text-slate-950">Collection contents</h2></div><span className="text-xs text-slate-400">{items?.length ?? 0} items</span></div>
          {items && items.length > 0 ? (
            <div className="mt-5 space-y-3">
              {items.map((item) => {
                const course = item.course_id ? courseById.get(item.course_id) : undefined;
                return <article key={item.id} className="soft-card p-5">
                  <div className="flex items-start gap-3">
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-blue-50 text-blue-700"><BookOpen size={19}/></span>
                    <div className="min-w-0 flex-1">
                      <h3 className="font-bold text-slate-900">{course?.title ?? "Learning resource"}</h3>
                      <p className="mt-1 text-sm leading-6 text-slate-500">{course?.description ?? "This resource is not currently available in the public catalogue."}</p>
                      {item.section_id && <p className="mt-2 text-xs font-semibold text-blue-600">{sectionById.get(item.section_id) ?? "Section"}</p>}
                      {course && <Link href={"/courses/" + course.slug} className="mt-3 inline-flex text-sm font-bold text-blue-600 hover:text-blue-700">View course <span className="ml-1">→</span></Link>}
                    </div>
                  </div>
                </article>;
              })}
            </div>
          ) : <div className="mt-5 rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">This collection has no resources yet.</div>}
        </section>
        <p className="mt-10 text-center text-xs leading-5 text-slate-400">Private notes and personal learning history are never shown on this shared page.</p>
      </section>
    </main>
  );
}
