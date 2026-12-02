# Firestore Security Specification (Phase 0)

## 1. Data Invariants
1. **Default-Deny Baseline**: Every unspecified document path is denied by the leading catch-all rule (`match /{document=**}`).
2. **Verified Admin Control**: Only verified administrators (`request.auth.token.email_verified == true` and either the bootstrapped owner email `a8807p@gmail.com` or an `/admins/{uid}` registry record) can create, update, or delete `site_config`, `projects`, `skills`, `timeline`, and `admins`, or read/update/delete `inquiries`.
3. **Public Showcase Readability**: Visitors (signed in or anonymous) can read (`get`, `list`) `site_config`, `projects`, `skills`, and `timeline`, and can check `/test/connection`.
4. **Public Contact Submission with PII Isolation**: Any visitor can `create` a document in `/inquiries/{inquiryId}` only if `status == 'new'`, `createdAt == request.time`, email matches a valid format, all required/allowed keys strictly match, and no extra shadow fields are present. Visitors can NEVER `get`, `list`, `update`, or `delete` any document in `/inquiries`.
5. **Immutable Audit Timestamps**: `createdAt` must equal `request.time` on `create` and must remain unchanged (`incoming().createdAt == existing().createdAt`) on `update`. `updatedAt` must equal `request.time` on `create` and `update`.

## 2. Adversarial "Dirty Dozen" Test Payloads
1. Unauthenticated `create` on `/projects/hack` -> `PERMISSION_DENIED`
2. Non-admin verified user `update` on `/projects/clms` -> `PERMISSION_DENIED`
3. Unverified email spoofing admin email `update` on `/site_config/main` -> `PERMISSION_DENIED`
4. Public visitor `list` or `get` on `/inquiries` -> `PERMISSION_DENIED`
5. Public visitor `create` on `/inquiries/inq-1` with pre-set `status: "replied"` -> `PERMISSION_DENIED`
6. Public visitor `create` on `/inquiries/inq-2` with extra shadow field `isAdmin: true` -> `PERMISSION_DENIED`
7. Public visitor `create` on `/inquiries/inq-3` with spoofed `createdAt` (client date) -> `PERMISSION_DENIED`
8. Public visitor `create` on `/inquiries/inq-4` with invalid email `"not-an-email"` -> `PERMISSION_DENIED`
9. Public visitor `create` on `/inquiries/inq-5` with oversized 10KB `message` -> `PERMISSION_DENIED`
10. Non-admin user self-registering `/admins/{uid}` with `role: "admin"` -> `PERMISSION_DENIED`
11. Resource ID poisoning (`id` > 128 chars or containing `$` / spaces) on `/projects/{badId}` -> `PERMISSION_DENIED`
12. Admin `update` on `/projects/clms` attempting to mutate immutable `createdAt` -> `PERMISSION_DENIED`
