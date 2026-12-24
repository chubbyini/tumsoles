# 28: Admin Colours, Settings & Inquiries Pages

**What to build:** Implement `/admin/colours` (shared Colour CRUD with in-use delete protection), `/admin/settings` (Brand Name, WhatsApp Number with live normalized `wa.me` preview, Campus Trust Line, WhatsApp Greeting), and `/admin/inquiries` (read-only mobile cards of recent WhatsApp Inquiries).

**Blocked by:** 23-admin-login-and-shell, 24-admin-server-actions

**Status:** done (commit `dd852b3`, Manual Test Milestone verified: `admin-colours-settings.test.tsx` & `npm run build` passed)

**Files:**
- Create: `src/components/admin/colour-manager.tsx`, `src/app/admin/colours/page.tsx`, `src/components/admin/settings-form.tsx`, `src/app/admin/settings/page.tsx`, `src/app/admin/inquiries/page.tsx`

**Interfaces:**
- Consumes: `getAllColours`, `getStoreSettings`, `getInquiryLogs`, `createColourAction`, `updateColourAction`, `deleteColourAction`, `updateStoreSettingsAction`, `normalizeWhatsAppNumber`.
- Produces: `/admin/colours`, `/admin/settings`, and `/admin/inquiries` CMS pages.

**Acceptance Criteria:**
- [ ] `/admin/colours` lets Vendor add/edit/delete shared Colours (showing clear error if a Colour is still assigned to Slippers).
- [ ] `/admin/settings` previews the normalized `https://wa.me/...` link live as the Vendor types.
- [ ] `/admin/inquiries` renders recent WhatsApp Inquiries cleanly on `360px–430px` screens.
- [ ] `npm run build` passes.

**Manual Test Milestone:**
- Run `npm run build` and verify live `wa.me` preview in `SettingsForm` and mobile card layout for Colours and Inquiries.
