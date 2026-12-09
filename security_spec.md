# EcoCampus Security Rules Specification

## 1. Data Invariants
1. `waste_categories`, `waste_items`, and `bin_locations` must only store bounded fields matching `firebase-blueprint.json` with `visibility == "public"`.
2. Initial catalog seeding is locked once `/meta/catalog_seeded` exists; subsequent mutations on catalog collections require a verified admin (`ishitashrivastava003@gmail.com` with `email_verified == true`).
3. User-submitted `suggestions` must always validate string lengths (`itemName` 2..120 chars, `notes` 0..600 chars), initialize with `status == "pending"`, use server timestamp `createdAt == request.time`, and disallow arbitrary shadow fields (`hasOnly`).
4. List queries must explicitly evaluate `resource.data` fields rather than granting blanket reads.
5. `test/connection` only permits single-document `get` checks for startup connectivity verification.

## 2. Adversarial Payloads ("Dirty Dozen")
1. Missing `itemName` on `/suggestions` -> `PERMISSION_DENIED`
2. Empty 1-char `itemName: "a"` -> `PERMISSION_DENIED`
3. Oversized 5000-char `notes` -> `PERMISSION_DENIED`
4. Shadow field `{ isApproved: true }` on `/suggestions` -> `PERMISSION_DENIED`
5. Spoofed `status: "reviewed"` on `/suggestions` create -> `PERMISSION_DENIED`
6. Forged past `createdAt` timestamp on `/suggestions` create -> `PERMISSION_DENIED`
7. Oversized >128 char or special-character document ID on `/suggestions` -> `PERMISSION_DENIED`
8. Unauthenticated write to `/waste_items` after `/meta/catalog_seeded` exists -> `PERMISSION_DENIED`
9. Unauthenticated write to `/bin_locations` after `/meta/catalog_seeded` exists -> `PERMISSION_DENIED`
10. Unverified admin email claim (`email_verified == false`) attempting catalog update -> `PERMISSION_DENIED`
11. Unbounded `aliases` array (> 15 items) on `/waste_items` -> `PERMISSION_DENIED`
12. Write to undeclared collection `/admin_secrets/doc` -> `PERMISSION_DENIED`
