import type {
  BagItem,
  Colour,
  InquiryLog,
  InquiryLogItem,
  Section,
  Slipper,
  SlipperImage,
  StoreSettings,
} from "@/domain/types";
import {
  DEMO_COLOURS,
  DEMO_SLIPPERS,
  DEMO_STORE_SETTINGS,
} from "@/lib/demo-data";
import {
  createServerSupabaseClient,
  isSupabaseConfigured,
} from "@/lib/supabase/server";

interface ColourRow {
  id: string;
  name: string;
  hex: string;
  sort_order: number;
}

interface SlipperImageRow {
  id: string;
  slipper_id: string;
  storage_path: string;
  url: string;
  is_cover: boolean;
  sort_order: number;
}

interface SlipperColourJoinRow {
  colour: ColourRow | ColourRow[] | null;
}

interface SlipperSizeRow {
  label: string;
  sort_order: number;
}

interface SlipperRow {
  id: string;
  name: string;
  slug: string;
  section: Section;
  description: string | null;
  highlights: string[] | null;
  is_available: boolean;
  featured: boolean;
  sort_order: number;
  slipper_images: SlipperImageRow[] | null;
  slipper_colours: SlipperColourJoinRow[] | null;
  slipper_sizes: SlipperSizeRow[] | null;
}

interface StoreSettingsRow {
  brand_name: string;
  whatsapp_number: string;
  campus_trust_line: string;
  whatsapp_greeting: string;
}

interface InquiryLogRow {
  id: string;
  customer_name: string;
  items_json: InquiryLogItem[] | null;
  message_text: string;
  created_at: string;
}

const SLIPPER_SELECT = `
  id,
  name,
  slug,
  section,
  description,
  highlights,
  is_available,
  featured,
  sort_order,
  slipper_images (
    id,
    slipper_id,
    storage_path,
    url,
    is_cover,
    sort_order
  ),
  slipper_colours (
    colour:colours (
      id,
      name,
      hex,
      sort_order
    )
  ),
  slipper_sizes (
    label,
    sort_order
  )
`;

function sortImages(images: SlipperImage[]): SlipperImage[] {
  return [...images].sort((a, b) => {
    if (a.isCover !== b.isCover) {
      return a.isCover ? -1 : 1;
    }
    return a.sortOrder - b.sortOrder;
  });
}

function mapColourRow(row: ColourRow): Colour {
  return {
    id: row.id,
    name: row.name,
    hex: row.hex,
    sortOrder: row.sort_order,
  };
}

function mapImageRow(row: SlipperImageRow): SlipperImage {
  return {
    id: row.id,
    slipperId: row.slipper_id,
    storagePath: row.storage_path,
    url: row.url,
    isCover: row.is_cover,
    sortOrder: row.sort_order,
  };
}

function mapSlipperRow(row: SlipperRow): Slipper {
  const images = sortImages((row.slipper_images ?? []).map(mapImageRow));

  const colours = (row.slipper_colours ?? [])
    .flatMap((entry) => {
      if (!entry.colour) return [];
      return Array.isArray(entry.colour) ? entry.colour : [entry.colour];
    })
    .map(mapColourRow)
    .sort((a, b) => a.sortOrder - b.sortOrder);

  const sizes = [...(row.slipper_sizes ?? [])]
    .sort((a, b) => a.sort_order - b.sort_order)
    .map((size) => size.label);

  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    section: row.section,
    description: row.description ?? "",
    highlights: row.highlights ?? [],
    isAvailable: row.is_available,
    featured: row.featured,
    sortOrder: row.sort_order,
    images,
    colours,
    sizes,
  };
}

const MISSING_SCHEMA_MIGRATION_PATH =
  "supabase/migrations/20261223000001_initial_schema.sql";

/**
 * Detects Supabase/PostgREST missing-table errors so uninitialized databases
 * can fall back to demo data instead of failing the storefront with HTTP 500.
 */
export function isMissingTableError(
  error: { code?: string; message?: string } | null | undefined
): boolean {
  if (!error) return false;
  if (error.code === "PGRST205" || error.code === "42P01") {
    return true;
  }
  const message = error.message ?? "";
  return /could not find the table|does not exist/i.test(message);
}

function warnMissingTableFallback(context: string): void {
  console.warn(
    `[Tumssoles] ${context}: Supabase tables are not initialized yet. Run ${MISSING_SCHEMA_MIGRATION_PATH} in your Supabase SQL Editor. Falling back to demo data.`
  );
}

function getDemoSlippers(section?: "male" | "female"): Slipper[] {
  return DEMO_SLIPPERS.filter((slipper) => {
    if (!section) return true;
    return slipper.section === section || slipper.section === "unisex";
  })
    .map((slipper) => ({
      ...slipper,
      images: sortImages(slipper.images),
      colours: [...slipper.colours].sort((a, b) => a.sortOrder - b.sortOrder),
      sizes: [...slipper.sizes],
    }))
    .sort((a, b) => a.sortOrder - b.sortOrder);
}

/**
 * Fetches the public Slipper catalogue, optionally filtered by "male" or "female"
 * (always including "unisex" styles when a section filter is provided).
 */
export async function getPublicCatalogue(
  section?: "male" | "female"
): Promise<Slipper[]> {
  if (!isSupabaseConfigured()) {
    return getDemoSlippers(section);
  }

  const supabase = await createServerSupabaseClient();
  let query = supabase.from("slippers").select(SLIPPER_SELECT);

  if (section) {
    query = query.in("section", [section, "unisex"]);
  }

  const { data, error } = await query.order("sort_order", { ascending: true });
  if (error) {
    if (isMissingTableError(error)) {
      warnMissingTableFallback("getPublicCatalogue");
      return getDemoSlippers(section);
    }
    throw new Error(`Failed to load catalogue: ${error.message}`);
  }

  return ((data ?? []) as unknown as SlipperRow[]).map(mapSlipperRow);
}

/**
 * Fetches featured public Slippers (`featured = true`) ordered by `sort_order`.
 */
export async function getFeaturedCatalogue(): Promise<Slipper[]> {
  if (!isSupabaseConfigured()) {
    return getDemoSlippers().filter((slipper) => slipper.featured);
  }

  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("slippers")
    .select(SLIPPER_SELECT)
    .eq("featured", true)
    .order("sort_order", { ascending: true });

  if (error) {
    if (isMissingTableError(error)) {
      warnMissingTableFallback("getFeaturedCatalogue");
      return getDemoSlippers().filter((slipper) => slipper.featured);
    }
    throw new Error(`Failed to load featured catalogue: ${error.message}`);
  }

  return ((data ?? []) as unknown as SlipperRow[]).map(mapSlipperRow);
}

/**
 * Fetches a single Slipper by its URL slug, or null if not found.
 */
export async function getSlipperBySlug(slug: string): Promise<Slipper | null> {
  if (!isSupabaseConfigured()) {
    return getDemoSlippers().find((slipper) => slipper.slug === slug) ?? null;
  }

  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("slippers")
    .select(SLIPPER_SELECT)
    .eq("slug", slug)
    .maybeSingle();

  if (error) {
    if (isMissingTableError(error)) {
      warnMissingTableFallback("getSlipperBySlug");
      return (
        getDemoSlippers().find((slipper) => slipper.slug === slug) ?? null
      );
    }
    throw new Error(`Failed to load slipper by slug: ${error.message}`);
  }

  return data ? mapSlipperRow(data as unknown as SlipperRow) : null;
}

/**
 * Fetches all canonical warm-leather Colours ordered by sortOrder.
 */
export async function getAllColours(): Promise<Colour[]> {
  if (!isSupabaseConfigured()) {
    return [...DEMO_COLOURS].sort((a, b) => a.sortOrder - b.sortOrder);
  }

  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("colours")
    .select("id, name, hex, sort_order")
    .order("sort_order", { ascending: true });

  if (error) {
    if (isMissingTableError(error)) {
      warnMissingTableFallback("getAllColours");
      return [...DEMO_COLOURS].sort((a, b) => a.sortOrder - b.sortOrder);
    }
    throw new Error(`Failed to load colours: ${error.message}`);
  }

  return ((data ?? []) as ColourRow[]).map(mapColourRow);
}

/**
 * Fetches singleton StoreSettings, falling back to DEMO_STORE_SETTINGS when unconfigured.
 */
export async function getStoreSettings(): Promise<StoreSettings> {
  if (!isSupabaseConfigured()) {
    return DEMO_STORE_SETTINGS;
  }

  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("store_settings")
    .select("brand_name, whatsapp_number, campus_trust_line, whatsapp_greeting")
    .eq("id", 1)
    .maybeSingle();

  if (error) {
    if (isMissingTableError(error)) {
      warnMissingTableFallback("getStoreSettings");
      return DEMO_STORE_SETTINGS;
    }
    throw new Error(`Failed to load store settings: ${error.message}`);
  }

  if (!data) {
    return DEMO_STORE_SETTINGS;
  }

  const row = data as StoreSettingsRow;
  return {
    brandName: row.brand_name,
    whatsappNumber: row.whatsapp_number,
    campusTrustLine: row.campus_trust_line,
    whatsappGreeting: row.whatsapp_greeting,
  };
}

/**
 * Fetches all Slippers for the Vendor admin workspace.
 */
export async function getAdminSlippers(): Promise<Slipper[]> {
  return getPublicCatalogue();
}

/**
 * Fetches a single Slipper by its ID for Vendor editing, or null if not found.
 */
export async function getSlipperById(id: string): Promise<Slipper | null> {
  if (!isSupabaseConfigured()) {
    return getDemoSlippers().find((slipper) => slipper.id === id) ?? null;
  }

  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("slippers")
    .select(SLIPPER_SELECT)
    .eq("id", id)
    .maybeSingle();

  if (error) {
    throw new Error(`Failed to load slipper by id: ${error.message}`);
  }

  return data ? mapSlipperRow(data as unknown as SlipperRow) : null;
}

/**
 * Fetches read-only WhatsApp Inquiry logs ordered newest first.
 */
export async function getInquiryLogs(): Promise<InquiryLog[]> {
  if (!isSupabaseConfigured()) {
    return [];
  }

  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("inquiry_logs")
    .select("id, customer_name, items_json, message_text, created_at")
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error(`Failed to load inquiry logs: ${error.message}`);
  }

  return ((data ?? []) as InquiryLogRow[]).map((row) => ({
    id: row.id,
    customerName: row.customer_name,
    items: Array.isArray(row.items_json) ? row.items_json : [],
    messageText: row.message_text,
    createdAt: row.created_at,
  }));
}

/**
 * Persists a WhatsApp Inquiry log to Supabase; no-op when Supabase is unconfigured.
 */
export async function logWhatsAppInquiry(input: {
  customerName: string;
  items: BagItem[];
  messageText: string;
}): Promise<void> {
  if (!isSupabaseConfigured()) {
    return;
  }

  const supabase = await createServerSupabaseClient();
  const { error } = await supabase.from("inquiry_logs").insert({
    customer_name: input.customerName,
    items_json: input.items,
    message_text: input.messageText,
  });

  if (error) {
    throw new Error(`Failed to log WhatsApp inquiry: ${error.message}`);
  }
}
