# 25: Admin Slipper Inventory Dashboard

**What to build:** Implement `/admin` (`src/app/admin/page.tsx`) and `SlipperInventoryList` so the Vendor can search Slippers, filter by Section (`All`, `Male`, `Female`, `Unisex`), toggle Available / Out of Stock in one tap, edit, delete, or jump to Add Slipper from a mobile phone.

**Blocked by:** 23-admin-login-and-shell, 24-admin-server-actions

**Status:** done (commit `f5bc800`, Manual Test Milestone verified: `slipper-inventory-list.test.tsx` & `npm run build` passed)

**Files:**
- Create: `src/app/admin/page.tsx`, `src/components/admin/slipper-inventory-list.tsx`

**Interfaces:**
- Consumes: `getAdminSlippers`, `toggleSlipperAvailabilityAction`, `deleteSlipperAction`, `AdminShell`.
- Produces: `/admin` Slipper inventory management page.

**Acceptance Criteria:**
- [ ] Mobile-first card layout with search input, Section filter chips, 1-tap Available/Out-of-Stock toggle, Edit link, Delete confirmation, and Add Slipper button.
- [ ] `npm run build` passes.

**Manual Test Milestone:**
- Run `npm run build` and verify `SlipperInventoryList` supports search, section filter, and 1-tap availability toggle on mobile layout.
