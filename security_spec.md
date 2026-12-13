# Security Specification — sengraLINKS

## 1. Data Invariants
1. Public visitors (`request.auth == null` or non-owner users) can ONLY read `/site/public` and active links (`isActive == true`) in `/site/public/links/{linkId}`. They have zero write access anywhere under `/site`.
2. Draft configurations (`/site/draft`) and draft links (`/site/draft/links/{linkId}`) are strictly private to the verified site owner/admin (`isAdmin()`).
3. All mutations require `request.auth != null` AND `request.auth.token.email_verified == true`.
4. Ownership (`/site/owner`) can only be claimed once when it does not yet exist, and cannot be modified or deleted afterward. The bootstrapped admin email (`ar5057747@gmail.com`, verified) is always authorized.
5. User PII (`/users/{userId}`) is strictly isolated to `request.auth.uid == userId` with no cross-user `get` or `list`.
6. Every document write enforces exact keys (`hasAll` + `hasOnly`), strict types, string length caps, regex ID validation, immutable `ownerUid`/`createdAt`, and server timestamps (`request.time`).

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Unauthenticated Write to Public Config**: `setDoc(/site/public, validPayload)` with `auth == null` -> `PERMISSION_DENIED`.
2. **Unverified Email Admin Spoof**: `setDoc(/site/public, validPayload)` with `email == 'ar5057747@gmail.com'`, `email_verified == false` -> `PERMISSION_DENIED`.
3. **Non-Owner Authenticated Write**: `setDoc(/site/draft/links/l1, validLink)` by verified non-owner `uid: 'attacker'` -> `PERMISSION_DENIED`.
4. **Shadow Field Injection**: `updateDoc(/site/public, { bio: 'ok', isSuperAdmin: true, updatedAt: serverTimestamp() })` -> `PERMISSION_DENIED`.
5. **Owner Hijack on Update**: `updateDoc(/site/public, { ownerUid: 'attacker', updatedAt: serverTimestamp() })` -> `PERMISSION_DENIED`.
6. **Client-Spoofed Timestamp**: `createDoc(/site/draft/links/l1, { ..., createdAt: pastTimestamp, updatedAt: pastTimestamp })` -> `PERMISSION_DENIED`.
7. **ID Poisoning (Invalid/Oversized Document ID)**: `setDoc(/site/draft/links/bad$id!@#, validLink)` -> `PERMISSION_DENIED`.
8. **Resource Exhaustion (Oversized Bio/Title)**: `updateDoc(/site/public, { bio: '<10KB string>', updatedAt: serverTimestamp() })` -> `PERMISSION_DENIED`.
9. **Type Confusion on Link Order**: `setDoc(/site/draft/links/l1, { ..., order: 'first' })` -> `PERMISSION_DENIED`.
10. **Public Scraping of Inactive Links**: `getDocs(collection(db, 'site/public/links'))` without `where('isActive', '==', true)` by anonymous user -> `PERMISSION_DENIED`.
11. **Cross-User PII Read**: `getDoc(/users/victimUid)` by `uid: 'attacker'` -> `PERMISSION_DENIED`.
12. **Overwrite Existing Site Owner**: `setDoc(/site/owner, { uid: 'attacker', claimedAt: serverTimestamp() })` when `/site/owner` exists -> `PERMISSION_DENIED`.
