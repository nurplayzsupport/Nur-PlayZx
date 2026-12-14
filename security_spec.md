# Nur PlayZ Firestore Security Specification (Phase 0)

## 1. Data Invariants
1. **PII Isolation**: User emails, phone numbers, shipping addresses, and blocked-user lists live strictly in `/users/{uid}/private/info` and are readable/writable only by `uid == request.auth.uid` or verified admins. Public profiles in `/users/{uid}` never contain PII.
2. **No Self-Assigned Privileges**: Users cannot set `isPremium: true` on profile create or update, nor write to `/admins/{uid}`. Admin access is granted only via `/admins/{uid}` or the bootstrapped verified owner email (`nurplayz.support@gmail.com` with `email_verified == true`).
3. **Verified Identity & Immutability**: All user writes require `request.auth != null && request.auth.token.email_verified == true`. Immutable fields (`uid`, `authorId`, `userId`, `createdAt`) cannot be altered after creation.
4. **No Fake Verified Payments**: Clients cannot write `/donations/{donationId}` with `verified: true`, nor create `/orders/{orderId}` with `paymentMode: 'razorpay'` or `status: 'confirmed'`—client checkout may only create `demo_pending` demo orders.
5. **Public Crawlability for AdSense & SEO**: Public informational collections (`/games`, published `/articles`, `/tournaments`, active `/storeProducts`, verified `/donations`, `/siteConfig/{docId}`, active `/communityPosts`) remain publicly readable without login, while private collections (`/users/{uid}/private/info`, `/orders`, `/tournamentRegistrations`, `/reports`, `/contactMessages`) strictly enforce owner or admin access.
6. **Strict Schema & Bounds**: Every document ID is checked with `isValidId()` on single-doc operations, every string has a `.size()` upper bound, every array has a `.size() <= MAX` bound, and every `create`/`update` enforces `hasOnly()` key allowlists and `request.time` timestamp integrity.

## 2. The "Dirty Dozen" Attack Payloads (Must Return PERMISSION_DENIED)
1. **Privilege Escalation (Premium Self-Grant)**: `POST /users/{uid}` with `isPremium: true`.
2. **Admin Registry Spoof**: `POST /admins/{uid}` by non-admin user.
3. **Unverified Admin Email Spoof**: Request with `email == "nurplayz.support@gmail.com"` and `email_verified == false`.
4. **Cross-User PII Read**: `GET /users/victimUid/private/info` by `attackerUid`.
5. **Shadow Ghost Field Injection**: `POST /communityPosts/{id}` including an undeclared key `isOfficial: true`.
6. **Identity Spoofing on Post**: `POST /communityPosts/{id}` with `authorId: "someoneElse"`.
7. **Tournament Approval Bypass**: `POST /tournamentRegistrations/{id}` by player with `status: "approved"`.
8. **Fake Verified Donation**: `POST /donations/{id}` by regular user with `verified: true, amountInr: 50000`.
9. **Fake Paid Store Order**: `POST /orders/{id}` by regular user with `paymentMode: "razorpay", status: "confirmed"`.
10. **ID Poisoning / Resource Exhaustion**: `POST /communityPosts/<200-char-invalid-id>` or `content` > 1500 chars.
11. **Backdated Timestamp Spoof**: `POST /communityPosts/{id}` with `createdAt` != `request.time`.
12. **Blanket Private List Scraping**: `LIST /orders` or `LIST /tournamentRegistrations` without scoping `userId == request.auth.uid` as non-admin.
