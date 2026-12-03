"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

function value(formData: FormData, key: string) {
  const entry = formData.get(key);
  return typeof entry === "string" ? entry.trim() : "";
}

async function requireUser() {
  const supabase = await createClient();
  const { data: { user }, error } = await supabase.auth.getUser();
  if (error || !user) redirect("/login?next=/dashboard/collections");
  return { supabase, user };
}

const collectionSchema = z.object({
  title: z.string().trim().min(1).max(160),
  description: z.string().trim().max(2000),
});

export async function createCollection(formData: FormData) {
  const parsed = collectionSchema.safeParse({
    title: value(formData, "title"),
    description: value(formData, "description"),
  });
  if (!parsed.success) redirect("/dashboard/collections?error=Please%20enter%20a%20title%20(up%20to%20160%20characters).");

  const { supabase, user } = await requireUser();
  const { error } = await supabase.from("learning_collections").insert({
    owner_id: user.id,
    title: parsed.data.title,
    description: parsed.data.description || null,
    collection_type: "personal",
    visibility: "private",
    publication_status: "draft",
  });
  if (error) redirect("/dashboard/collections?error=We%20could%20not%20create%20that%20collection.%20Please%20try%20again.");
  revalidatePath("/dashboard");
  revalidatePath("/dashboard/collections");
  redirect("/dashboard/collections?notice=Collection%20created.");
}

export async function updateCollection(formData: FormData) {
  const id = value(formData, "id");
  const parsed = collectionSchema.extend({
    visibility: z.enum(["private", "unlisted", "public"]),
  }).safeParse({
    title: value(formData, "title"),
    description: value(formData, "description"),
    visibility: value(formData, "visibility"),
  });
  if (!z.string().uuid().safeParse(id).success || !parsed.success) {
    redirect("/dashboard/collections?error=Please%20check%20the%20collection%20details.");
  }

  const { supabase } = await requireUser();
  const isPrivate = parsed.data.visibility === "private";
  const { error } = await supabase.from("learning_collections").update({
    title: parsed.data.title,
    description: parsed.data.description || null,
    visibility: parsed.data.visibility,
    collection_type: isPrivate ? "personal" : "community",
    publication_status: isPrivate ? "draft" : "published",
    published_at: isPrivate ? null : new Date().toISOString(),
  }).eq("id", id);
  if (error) redirect("/dashboard/collections?error=We%20could%20not%20save%20those%20changes.");
  revalidatePath("/dashboard/collections");
  revalidatePath("/dashboard/collections/" + id);
  redirect("/dashboard/collections/" + id + "?notice=Changes%20saved.");
}

export async function deleteCollection(formData: FormData) {
  const id = value(formData, "id");
  if (!z.string().uuid().safeParse(id).success) redirect("/dashboard/collections?error=Invalid%20collection.");
  const { supabase } = await requireUser();
  const { error } = await supabase.from("learning_collections").delete().eq("id", id);
  if (error) redirect("/dashboard/collections?error=We%20could%20not%20delete%20that%20collection.");
  revalidatePath("/dashboard/collections");
  redirect("/dashboard/collections?notice=Collection%20deleted.");
}

export async function addCollectionSection(formData: FormData) {
  const collectionId = value(formData, "collection_id");
  const title = value(formData, "title");
  const valid = z.string().uuid().safeParse(collectionId).success
    && z.string().trim().min(1).max(160).safeParse(title).success;
  if (!valid) redirect("/dashboard/collections?error=Enter%20a%20section%20title.");
  const { supabase } = await requireUser();
  const { data: existing } = await supabase.from("learning_collection_sections")
    .select("position").eq("collection_id", collectionId).order("position", { ascending: false }).limit(1).maybeSingle();
  const { error } = await supabase.from("learning_collection_sections").insert({
    collection_id: collectionId,
    title,
    position: (existing?.position ?? -1) + 1,
  });
  if (error) redirect("/dashboard/collections/" + collectionId + "?error=Could%20not%20add%20that%20section.");
  revalidatePath("/dashboard/collections/" + collectionId);
  redirect("/dashboard/collections/" + collectionId + "?notice=Section%20added.");
}

export async function deleteCollectionSection(formData: FormData) {
  const id = value(formData, "id");
  const collectionId = value(formData, "collection_id");
  if (!z.string().uuid().safeParse(id).success || !z.string().uuid().safeParse(collectionId).success) {
    redirect("/dashboard/collections?error=Invalid%20section.");
  }
  const { supabase } = await requireUser();
  const { error } = await supabase.from("learning_collection_sections").delete().eq("id", id);
  if (error) redirect("/dashboard/collections/" + collectionId + "?error=Could%20not%20remove%20that%20section.");
  revalidatePath("/dashboard/collections/" + collectionId);
  redirect("/dashboard/collections/" + collectionId + "?notice=Section%20removed.");
}

export async function addCourseToCollection(formData: FormData) {
  const collectionId = value(formData, "collection_id");
  const courseId = value(formData, "course_id");
  const sectionId = value(formData, "section_id");
  if (!z.string().uuid().safeParse(collectionId).success || !z.string().uuid().safeParse(courseId).success || (sectionId && !z.string().uuid().safeParse(sectionId).success)) {
    redirect("/dashboard/collections?error=Choose%20a%20valid%20course.");
  }
  const { supabase } = await requireUser();
  const { data: course } = await supabase.from("courses").select("id").eq("id", courseId).eq("status", "published").maybeSingle();
  if (!course) redirect("/dashboard/collections/" + collectionId + "?error=That%20course%20is%20not%20available.");
  if (sectionId) {
    const { data: section } = await supabase.from("learning_collection_sections").select("id").eq("id", sectionId).eq("collection_id", collectionId).maybeSingle();
    if (!section) redirect("/dashboard/collections/" + collectionId + "?error=Choose%20a%20section%20from%20this%20collection.");
  }
  const { data: lastItem } = await supabase.from("learning_collection_items")
    .select("position").eq("collection_id", collectionId).order("position", { ascending: false }).limit(1).maybeSingle();
  const { error } = await supabase.from("learning_collection_items").insert({
    collection_id: collectionId,
    section_id: sectionId || null,
    resource_type: "course",
    course_id: courseId,
    position: (lastItem?.position ?? -1) + 1,
  });
  if (error) redirect("/dashboard/collections/" + collectionId + "?error=This%20course%20may%20already%20be%20in%20your%20collection.");
  revalidatePath("/dashboard/collections/" + collectionId);
  redirect("/dashboard/collections/" + collectionId + "?notice=Course%20added.");
}

export async function removeCollectionItem(formData: FormData) {
  const id = value(formData, "id");
  const collectionId = value(formData, "collection_id");
  if (!z.string().uuid().safeParse(id).success || !z.string().uuid().safeParse(collectionId).success) {
    redirect("/dashboard/collections?error=Invalid%20item.");
  }
  const { supabase } = await requireUser();
  const { error } = await supabase.from("learning_collection_items").delete().eq("id", id);
  if (error) redirect("/dashboard/collections/" + collectionId + "?error=Could%20not%20remove%20that%20item.");
  revalidatePath("/dashboard/collections/" + collectionId);
  redirect("/dashboard/collections/" + collectionId + "?notice=Item%20removed.");
}

export async function saveCollectionItemNote(formData: FormData) {
  const itemId = value(formData, "item_id");
  const collectionId = value(formData, "collection_id");
  const note = value(formData, "note");
  if (!z.string().uuid().safeParse(itemId).success || !z.string().uuid().safeParse(collectionId).success || note.length > 5000) {
    redirect("/dashboard/collections?error=Please%20check%20your%20note.");
  }
  const { supabase, user } = await requireUser();
  const { data: item } = await supabase.from("learning_collection_items").select("id").eq("id", itemId).eq("collection_id", collectionId).maybeSingle();
  if (!item) redirect("/dashboard/collections?error=That%20resource%20is%20not%20in%20your%20collection.");
  const { error } = await supabase.from("learning_collection_item_notes").upsert({
    item_id: itemId,
    owner_id: user.id,
    note,
    updated_at: new Date().toISOString(),
  }, { onConflict: "item_id" });
  if (error) redirect("/dashboard/collections/" + collectionId + "?error=Could%20not%20save%20your%20private%20note.");
  revalidatePath("/dashboard/collections/" + collectionId);
  redirect("/dashboard/collections/" + collectionId + "?notice=Private%20note%20saved.");
}
