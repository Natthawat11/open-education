import { ConfirmSubmitButton } from "@/components/collections/confirm-submit-button";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, ArrowRight, BookMarked, Plus, Globe2, LockKeyhole, Link2 } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { createCollection, deleteCollection } from "@/app/actions/collections";

export const metadata = {
  title: "Learning Collections — OPEN EDUCATION",
  description: "Create and organise your own collections of learning resources.",
};

type SearchParams = Promise<{ notice?: string; error?: string }>;

export default async function CollectionsPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const supabase = await createClient();
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) redirect("/login?next=/dashboard/collections");

  const { data: collections, error } = await supabase
    .from("learning_collections")
    .select("id, title, description, visibility, publication_status, updated_at")
    .eq("owner_id", user.id)
    .order("updated_at", { ascending: false });

  const ids = (collections ?? []).map((collection) => collection.id);
  const { data: items } = ids.length
    ? await supabase.from("learning_collection_items").select("collection_id").in("collection_id", ids)
    : { data: [] as { collection_id: string }[] };
  const counts = new Map<string, number>();
  for (const item of items ?? []) counts.set(item.collection_id, (counts.get(item.collection_id) ?? 0) + 1);

  return (
    <main className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="container flex items-center justify-between py-5">
          <Link href="/dashboard" className="text-sm font-bold text-blue-600"><ArrowLeft className="mr-2 inline" size={15}/> My learning</Link>
          <Link href="/" className="font-black tracking-tight text-slate-900">OPEN <span className="text-blue-600">EDUCATION</span></Link>
        </div>
      </header>
      <section className="container max-w-5xl py-12">
        <div className="flex flex-wrap items-end justify-between gap-5">
          <div>
            <p className="eyebrow">Your own learning library</p>
            <h1 className="mt-3 text-3xl font-black tracking-tight text-slate-950 sm:text-4xl">Learning Collections</h1>
            <p className="mt-3 max-w-2xl leading-7 text-slate-500">Gather ideas and learning resources in a way that makes sense to you. A collection is yours to shape — it is not an enrolment or a required learning path.</p>
          </div>
          <div className="rounded-2xl border border-blue-100 bg-blue-50 px-4 py-3 text-sm font-semibold text-blue-800"><BookMarked className="mr-2 inline" size={17}/> {collections?.length ?? 0} collections</div>
        </div>

        {params.notice && <p role="status" className="mt-6 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">{params.notice}</p>}
        {(params.error || error) && <p role="alert" className="mt-6 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">{params.error ?? "Your collections could not be loaded. Please refresh and try again."}</p>}

        <div className="mt-9 grid gap-6 lg:grid-cols-[.85fr_1.15fr]">
          <section className="soft-card h-fit p-6">
            <div className="flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-xl bg-blue-50 text-blue-700"><Plus size={20}/></span><h2 className="text-lg font-extrabold text-slate-900">Create a collection</h2></div>
            <p className="mt-3 text-sm leading-6 text-slate-500">Start with a subject, a question, or simply something you are curious about.</p>
            <form action={createCollection} className="mt-6 space-y-4">
              <div><label htmlFor="collection-title" className="mb-2 block text-sm font-semibold text-slate-700">Title</label><input id="collection-title" name="title" required maxLength={160} placeholder="e.g. Refresh my foundations" className="auth-input"/></div>
              <div><label htmlFor="collection-description" className="mb-2 block text-sm font-semibold text-slate-700">Description <span className="font-normal text-slate-400">(optional)</span></label><textarea id="collection-description" name="description" maxLength={2000} rows={3} placeholder="What would you like to gather here?" className="auth-input resize-y"/></div>
              <p className="text-xs leading-5 text-slate-400">New collections start private. You can change visibility whenever you like.</p>
              <button type="submit" className="inline-flex w-full items-center justify-center rounded-full bg-blue-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-blue-700">Create collection <Plus className="ml-2" size={16}/></button>
            </form>
          </section>

          <section>
            <div className="mb-4 flex items-center justify-between"><h2 className="text-lg font-extrabold text-slate-900">Your collections</h2><span className="text-xs text-slate-400">Newest updated first</span></div>
            {collections && collections.length > 0 ? (
              <div className="space-y-3">
                {collections.map((collection) => (
                  <article key={collection.id} className="soft-card p-5 transition hover:border-blue-200">
                    <div className="flex items-start justify-between gap-4">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="font-extrabold text-slate-900">{collection.title}</h3>
                          <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-slate-500">{collection.visibility}</span>
                        </div>
                        <p className="mt-2 line-clamp-2 text-sm leading-6 text-slate-500">{collection.description || "A personal space for learning resources and ideas."}</p>
                        <p className="mt-3 text-xs text-slate-400">{counts.get(collection.id) ?? 0} resources · {collection.publication_status === "published" ? "Published" : "Draft"}</p>
                      </div>
                      <Link href={"/dashboard/collections/" + collection.id} aria-label={"Open " + collection.title} className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-blue-50 text-blue-700 transition hover:bg-blue-100"><ArrowRight size={18}/></Link>
                    </div>
                    <form action={deleteCollection} className="mt-3 border-t border-slate-100 pt-3 text-right">
                      <input type="hidden" name="id" value={collection.id}/>
                      <ConfirmSubmitButton label="Delete collection" message="Delete this collection? Its saved notes and item references will also be removed, but the learning resources themselves will remain." className="text-xs font-semibold text-slate-400 transition hover:text-rose-600"/>
                    </form>
                  </article>
                ))}
              </div>
            ) : (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
                <BookMarked className="mx-auto text-slate-300" size={32}/>
                <h3 className="mt-4 font-bold text-slate-900">Your first collection starts here</h3>
                <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-slate-500">Create a collection for a subject you want to understand, several foundations you want to revisit, or any collection of ideas you find interesting.</p>
              </div>
            )}
          </section>
        </div>
        <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-5 text-sm leading-6 text-slate-500">
          <div className="font-bold text-slate-800">A note about sharing</div>
          <p className="mt-1">Private collections are visible only to you. Unlisted collections can be opened by anyone with the link. Public collections may appear in community discovery. Unlisted does not mean confidential.</p>
        </div>
      </section>
    </main>
  );
}
