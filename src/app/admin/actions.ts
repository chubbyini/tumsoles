"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import type { Section } from "@/domain/types";
import {
  colourInputSchema,
  slipperInputSchema,
  storeSettingsInputSchema,
} from "@/domain/validation";
import { type CurrentAdmin, getCurrentAdmin } from "@/lib/supabase/auth";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export type ActionResult<T = undefined> =
  | (T extends undefined ? { ok: true } : { ok: true; data: T })
  | { ok: false; error: string };

interface PostgrestLikeError {
  code?: string;
  message?: string;
}

const slipperImageInputSchema = z.strictObject({
  storagePath: z.string().trim().min(1, "Image storage path is required").max(500),
  url: z
    .string()
    .trim()
    .min(1, "Image URL is required")
    .max(1000)
    .refine(
      (value) =>
        value.startsWith("https://") ||
        value.startsWith("http://") ||
        value.startsWith("/"),
      "Image URL must be an http(s) URL or root-relative path"
    ),
  isCover: z.boolean(),
  sortOrder: z.number().int().min(0),
});

const saveSlipperActionSchema = z.strictObject({
  id: z.string().trim().min(1).optional(),
  ...slipperInputSchema.shape,
  images: z.array(slipperImageInputSchema),
});

const toggleSlipperAvailabilitySchema = z.strictObject({
  id: z.string().trim().min(1, "Slipper ID is required"),
  isAvailable: z.boolean(),
});

const deleteSlipperSchema = z.strictObject({
  id: z.string().trim().min(1, "Slipper ID is required"),
});

const updateColourSchema = z.strictObject({
  id: z.string().trim().min(1, "Colour ID is required"),
  ...colourInputSchema.shape,
});

const deleteColourSchema = z.strictObject({
  id: z.string().trim().min(1, "Colour ID is required"),
});

async function requireAdmin(): Promise<
  { ok: true; admin: CurrentAdmin } | { ok: false; error: string }
> {
  const admin = await getCurrentAdmin();
  if (!admin) {
    return { ok: false, error: "Unauthorized: Vendor sign-in required." };
  }
  return { ok: true, admin };
}

function getZodErrorMessage(error: z.ZodError): string {
  return error.issues[0]?.message ?? "Invalid input.";
}

function revalidateCataloguePaths(slugs: Array<string | undefined | null> = []) {
  revalidatePath("/");
  revalidatePath("/catalogue");
  revalidatePath("/male");
  revalidatePath("/female");
  revalidatePath("/admin");

  for (const slug of slugs) {
    if (slug) {
      revalidatePath(`/slipper/${slug}`);
    }
  }
}

function isForeignKeyError(error: PostgrestLikeError | null | undefined): boolean {
  if (!error) return false;
  if (error.code === "23503") return true;
  const message = error.message?.toLowerCase() ?? "";
  return message.includes("foreign key");
}

function isUniqueViolation(error: PostgrestLikeError | null | undefined): boolean {
  if (!error) return false;
  if (error.code === "23505") return true;
  const message = error.message?.toLowerCase() ?? "";
  return message.includes("duplicate key") || message.includes("unique constraint");
}

export async function saveSlipperAction(input: {
  id?: string;
  name: string;
  slug: string;
  section: Section;
  description: string;
  highlights: string[];
  isAvailable: boolean;
  featured: boolean;
  colourIds: string[];
  sizes: string[];
  images: Array<{
    storagePath: string;
    url: string;
    isCover: boolean;
    sortOrder: number;
  }>;
}): Promise<ActionResult<{ id: string; slug: string }>> {
  const auth = await requireAdmin();
  if (!auth.ok) {
    return auth;
  }

  const parsed = saveSlipperActionSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: getZodErrorMessage(parsed.error) };
  }

  const data = parsed.data;
  const supabase = await createServerSupabaseClient();

  let previousSlug: string | undefined;
  let slipperId = data.id;

  if (slipperId) {
    const { data: existingRow } = await supabase
      .from("slippers")
      .select("id, slug")
      .eq("id", slipperId)
      .maybeSingle();

    previousSlug = (existingRow as { slug?: string } | null)?.slug;

    const { data: updatedRow, error: updateError } = await supabase
      .from("slippers")
      .update({
        name: data.name,
        slug: data.slug,
        section: data.section,
        description: data.description,
        highlights: data.highlights,
        is_available: data.isAvailable,
        featured: data.featured,
      })
      .eq("id", slipperId)
      .select("id, slug")
      .single();

    if (updateError || !updatedRow) {
      if (isUniqueViolation(updateError)) {
        return { ok: false, error: "A Slipper with this slug already exists." };
      }
      return {
        ok: false,
        error: updateError?.message ?? "Failed to update Slipper.",
      };
    }

    slipperId = (updatedRow as { id: string }).id;
  } else {
    const { data: insertedRow, error: insertError } = await supabase
      .from("slippers")
      .insert({
        name: data.name,
        slug: data.slug,
        section: data.section,
        description: data.description,
        highlights: data.highlights,
        is_available: data.isAvailable,
        featured: data.featured,
      })
      .select("id, slug")
      .single();

    if (insertError || !insertedRow) {
      if (isUniqueViolation(insertError)) {
        return { ok: false, error: "A Slipper with this slug already exists." };
      }
      return {
        ok: false,
        error: insertError?.message ?? "Failed to create Slipper.",
      };
    }

    slipperId = (insertedRow as { id: string }).id;
  }

  const uniqueColourIds = Array.from(new Set(data.colourIds));
  const uniqueSizes = Array.from(new Set(data.sizes));

  // Pre-verify selected colours exist before mutating slipper relations.
  if (uniqueColourIds.length > 0) {
    const { data: existingColours, error: colourCheckError } = await supabase
      .from("colours")
      .select("id")
      .in("id", uniqueColourIds);
    if (colourCheckError) {
      return { ok: false, error: colourCheckError.message };
    }
    if ((existingColours ?? []).length !== uniqueColourIds.length) {
      return { ok: false, error: "One or more selected Colours no longer exist." };
    }
  }

  // Sync slipper_colours
  const { error: deleteColoursError } = await supabase
    .from("slipper_colours")
    .delete()
    .eq("slipper_id", slipperId);
  if (deleteColoursError) {
    return { ok: false, error: deleteColoursError.message };
  }

  if (uniqueColourIds.length > 0) {
    const { error: insertColoursError } = await supabase
      .from("slipper_colours")
      .insert(
        uniqueColourIds.map((colourId) => ({
          slipper_id: slipperId,
          colour_id: colourId,
        }))
      );
    if (insertColoursError) {
      return { ok: false, error: insertColoursError.message };
    }
  }

  // Sync slipper_sizes
  const { error: deleteSizesError } = await supabase
    .from("slipper_sizes")
    .delete()
    .eq("slipper_id", slipperId);
  if (deleteSizesError) {
    return { ok: false, error: deleteSizesError.message };
  }

  if (uniqueSizes.length > 0) {
    const { error: insertSizesError } = await supabase.from("slipper_sizes").insert(
      uniqueSizes.map((label, index) => ({
        slipper_id: slipperId,
        label,
        sort_order: index,
      }))
    );
    if (insertSizesError) {
      return { ok: false, error: insertSizesError.message };
    }
  }

  // Sync slipper_images (ensure at most one cover image)
  const { error: deleteImagesError } = await supabase
    .from("slipper_images")
    .delete()
    .eq("slipper_id", slipperId);
  if (deleteImagesError) {
    return { ok: false, error: deleteImagesError.message };
  }

  if (data.images.length > 0) {
    const firstCoverIdx = data.images.findIndex((image) => image.isCover);
    const resolvedCoverIdx = firstCoverIdx >= 0 ? firstCoverIdx : 0;
    const { error: insertImagesError } = await supabase.from("slipper_images").insert(
      data.images.map((image, index) => ({
        slipper_id: slipperId,
        storage_path: image.storagePath,
        url: image.url,
        is_cover: index === resolvedCoverIdx,
        sort_order: index,
      }))
    );
    if (insertImagesError) {
      return { ok: false, error: insertImagesError.message };
    }
  }

  revalidateCataloguePaths([data.slug, previousSlug]);

  return { ok: true, data: { id: slipperId, slug: data.slug } };
}

export async function toggleSlipperAvailabilityAction(input: {
  id: string;
  isAvailable: boolean;
}): Promise<ActionResult<{ id: string; isAvailable: boolean }>> {
  const auth = await requireAdmin();
  if (!auth.ok) {
    return auth;
  }

  const parsed = toggleSlipperAvailabilitySchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: getZodErrorMessage(parsed.error) };
  }

  const supabase = await createServerSupabaseClient();
  const { data: updatedRow, error } = await supabase
    .from("slippers")
    .update({ is_available: parsed.data.isAvailable })
    .eq("id", parsed.data.id)
    .select("id, slug")
    .single();

  if (error || !updatedRow) {
    return {
      ok: false,
      error: error?.message ?? "Failed to update Slipper availability.",
    };
  }

  const slug = (updatedRow as { slug?: string }).slug;
  revalidateCataloguePaths([slug]);

  return {
    ok: true,
    data: { id: parsed.data.id, isAvailable: parsed.data.isAvailable },
  };
}

export async function deleteSlipperAction(input: {
  id: string;
}): Promise<ActionResult> {
  const auth = await requireAdmin();
  if (!auth.ok) {
    return auth;
  }

  const parsed = deleteSlipperSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: getZodErrorMessage(parsed.error) };
  }

  const supabase = await createServerSupabaseClient();
  const { data: deletedRow, error } = await supabase
    .from("slippers")
    .delete()
    .eq("id", parsed.data.id)
    .select("id, slug")
    .maybeSingle();

  if (error) {
    return { ok: false, error: error.message };
  }

  const slug = (deletedRow as { slug?: string } | null)?.slug;
  revalidateCataloguePaths([slug]);

  return { ok: true };
}

export async function createColourAction(input: {
  name: string;
  hex: string;
}): Promise<ActionResult<{ id: string; name: string; hex: string; sortOrder: number }>> {
  const auth = await requireAdmin();
  if (!auth.ok) {
    return auth;
  }

  const parsed = colourInputSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: getZodErrorMessage(parsed.error) };
  }

  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("colours")
    .insert({
      name: parsed.data.name,
      hex: parsed.data.hex,
    })
    .select("id, name, hex, sort_order")
    .single();

  if (error || !data) {
    if (isUniqueViolation(error)) {
      return { ok: false, error: "A Colour with this name already exists." };
    }
    return {
      ok: false,
      error: error?.message ?? "Failed to create Colour.",
    };
  }

  const row = data as { id: string; name: string; hex: string; sort_order: number };
  revalidateCataloguePaths();

  return {
    ok: true,
    data: {
      id: row.id,
      name: row.name,
      hex: row.hex,
      sortOrder: row.sort_order,
    },
  };
}

export async function updateColourAction(input: {
  id: string;
  name: string;
  hex: string;
}): Promise<ActionResult<{ id: string; name: string; hex: string; sortOrder: number }>> {
  const auth = await requireAdmin();
  if (!auth.ok) {
    return auth;
  }

  const parsed = updateColourSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: getZodErrorMessage(parsed.error) };
  }

  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("colours")
    .update({
      name: parsed.data.name,
      hex: parsed.data.hex,
    })
    .eq("id", parsed.data.id)
    .select("id, name, hex, sort_order")
    .single();

  if (error || !data) {
    if (isUniqueViolation(error)) {
      return { ok: false, error: "A Colour with this name already exists." };
    }
    return {
      ok: false,
      error: error?.message ?? "Failed to update Colour.",
    };
  }

  const row = data as { id: string; name: string; hex: string; sort_order: number };
  revalidateCataloguePaths();

  return {
    ok: true,
    data: {
      id: row.id,
      name: row.name,
      hex: row.hex,
      sortOrder: row.sort_order,
    },
  };
}

export async function deleteColourAction(input: {
  id: string;
}): Promise<ActionResult> {
  const auth = await requireAdmin();
  if (!auth.ok) {
    return auth;
  }

  const parsed = deleteColourSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: getZodErrorMessage(parsed.error) };
  }

  const supabase = await createServerSupabaseClient();
  const { error } = await supabase
    .from("colours")
    .delete()
    .eq("id", parsed.data.id);

  if (error) {
    if (isForeignKeyError(error)) {
      return {
        ok: false,
        error:
          "This Colour is still used by one or more Slippers. Remove it from those Slippers before deleting.",
      };
    }
    return { ok: false, error: error.message };
  }

  revalidateCataloguePaths();

  return { ok: true };
}

export async function updateStoreSettingsAction(input: {
  brandName: string;
  whatsappNumber: string;
  campusTrustLine: string;
  whatsappGreeting: string;
}): Promise<
  ActionResult<{
    brandName: string;
    whatsappNumber: string;
    campusTrustLine: string;
    whatsappGreeting: string;
  }>
> {
  const auth = await requireAdmin();
  if (!auth.ok) {
    return auth;
  }

  const parsed = storeSettingsInputSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: getZodErrorMessage(parsed.error) };
  }

  const supabase = await createServerSupabaseClient();
  const { error } = await supabase.from("store_settings").upsert(
    {
      id: 1,
      brand_name: parsed.data.brandName,
      whatsapp_number: parsed.data.whatsappNumber,
      campus_trust_line: parsed.data.campusTrustLine,
      whatsapp_greeting: parsed.data.whatsappGreeting,
    },
    { onConflict: "id" }
  );

  if (error) {
    return { ok: false, error: error.message };
  }

  revalidateCataloguePaths();
  revalidatePath("/bag");

  return { ok: true, data: parsed.data };
}

export async function signOutAdminAction(): Promise<never> {
  const supabase = await createServerSupabaseClient();
  await supabase.auth.signOut();
  redirect("/admin/login");
}
