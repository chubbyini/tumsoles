# 04: Domain Types (Glossary-Aligned)

**What to build:** Define Tumssoles's core TypeScript domain model (`Slipper`, `Section`, `Colour`, `SingleBagItem`, `CoupleSetBagItem`, `BagItem`, `StoreSettings`, `InquiryLog`) strictly using `GLOSSARY.md` terms and containing zero price fields.

**Blocked by:** 02-vitest-and-theme-tokens

**Status:** done (commit `bc2e8cb`, Manual Test Milestone verified: `npx tsc --noEmit` 0 errors, zero price fields confirmed)

**Files:**
- Create: `src/domain/types.ts`

**Interfaces:**
- Produces:
  - `Section = "male" | "female" | "unisex"`
  - `Colour = { id: string; name: string; hex: string; sortOrder: number }`
  - `SlipperImage = { id: string; slipperId: string; storagePath: string; url: string; isCover: boolean; sortOrder: number }`
  - `Slipper = { id: string; name: string; slug: string; section: Section; description: string; highlights: string[]; isAvailable: boolean; featured: boolean; sortOrder: number; images: SlipperImage[]; colours: Colour[]; sizes: string[] }`
  - `StoreSettings = { brandName: string; whatsappNumber: string; campusTrustLine: string; whatsappGreeting: string }`
  - `SingleBagItem`, `CoupleSetBagItem`, `BagItem`, `InquiryLog`

**Acceptance Criteria:**
- [ ] Zero price, currency, discount, or amount fields anywhere in `src/domain/types.ts`.
- [ ] Terminology matches `GLOSSARY.md` (`Slipper`, `Section`, `Colour`, `SingleBagItem`, `CoupleSetBagItem`, `BagItem`).
- [ ] `npx tsc --noEmit` passes cleanly.

**Manual Test Milestone:**
- Run `npx tsc --noEmit` and inspect `src/domain/types.ts` to confirm zero price/currency properties exist.
