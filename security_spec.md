# Security Specification & Payload-First TDD

## 1. Data Invariants
1. **Default Deny**: All unspecified Firestore paths are denied by default.
2. **Wedding Config Integrity**: `weddingConfig/{weddingId}` is publicly readable (`get` only) without PII, and writable solely by a verified admin (`isAdmin()`).
3. **Schedule Master Gate**: `weddingConfig/{weddingId}/schedule/{itemId}` requires the parent `weddingConfig/{weddingId}` document to exist on create/update (`exists(...)`) and is writable only by a verified admin.
4. **RSVP PII Isolation**: `rsvps/{rsvpId}` contains guest PII (`email`, `dietaryNotes`) and is strictly readable only by the owning guest (`rsvpId == request.auth.uid && resource.data.userId == request.auth.uid`) or a verified admin. Guests cannot assign their own `tableAssignment`.
5. **Verified Identity**: All writes require `request.auth != null && request.auth.token.email_verified == true`.
6. **Guestbook Ownership**: `guestbook/{entryId}` entries require `userId == request.auth.uid` on create and `visibility == 'public'`, and can only be modified/deleted by their author or a verified admin.
7. **Temporal Integrity**: `createdAt` and `updatedAt` must equal `request.time` on creation, and `createdAt` + `userId` are immutable on updates.
8. **Massage Registration Isolation**: `massageRegistrations/{registrationId}` is keyed by `request.auth.uid` and readable/writable solely by the owning verified guest or a verified admin.
9. **Song Wish Ownership**: `songWishes/{wishId}` requires `userId == request.auth.uid` and `visibility == 'public'` on creation, and can only be deleted by its author or a verified admin.
10. **Photo Gallery Integrity**: `photos/{photoId}` validates bounded `imageUrl` (strict `/uploads/photos/` path or compressed base64 image data URL within Firestore size limits) and enforces `userId == request.auth.uid` ownership.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Unauthenticated RSVP Create**: `{ userId: "guest1", ... }` with `auth == null` -> `PERMISSION_DENIED`.
2. **Unverified Email Admin Spoof**: `auth.token = { email: "lechthaler100@gmail.com", email_verified: false }` writing `weddingConfig/main` -> `PERMISSION_DENIED`.
3. **Cross-User RSVP Hijack (Create)**: Signed-in `uid_A` creating `/rsvps/uid_B` with `userId: "uid_B"` -> `PERMISSION_DENIED`.
4. **Cross-User RSVP Read (PII Leak)**: Signed-in `uid_A` calling `get` or `list` on `/rsvps/uid_B` -> `PERMISSION_DENIED`.
5. **Shadow Field Injection on RSVP**: Signed-in `uid_A` creating `/rsvps/uid_A` with extra `{ isAdmin: true }` -> `PERMISSION_DENIED`.
6. **Guest Setting Own Table Assignment**: Signed-in `uid_A` creating/updating `/rsvps/uid_A` with `tableAssignment: "Tisch 1"` -> `PERMISSION_DENIED`.
7. **Orphan Schedule Item**: Admin creating `/weddingConfig/nonexistent/schedule/item1` when parent does not exist -> `PERMISSION_DENIED`.
8. **1MB ID Poisoning**: Creating `/guestbook/<1500-char-id>` -> `PERMISSION_DENIED`.
9. **Client Timestamp Forgery**: Creating `/guestbook/entry1` with `createdAt: Timestamp(2020-01-01)` -> `PERMISSION_DENIED`.
10. **Immutable Owner Mutation**: Guest `uid_A` updating `/rsvps/uid_A` changing `userId` to `"uid_B"` -> `PERMISSION_DENIED`.
11. **Guestbook Private/Hidden Injection**: Creating `/guestbook/entry1` with `visibility: "private"` -> `PERMISSION_DENIED`.
12. **Self-Assigned Admin Escalation**: Regular user `uid_A` writing `/admins/uid_A` -> `PERMISSION_DENIED`.
