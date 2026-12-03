# Firestore Security Specification (Phase 0 TDD)

## 1. Data Invariants
1. **Admins (`/admins/{uid}`)**: A document can only be created or read by its verified owner matching `request.auth.uid == uid` or a verified bootstrapped Super Admin (`sarthakambulkar09@gmail.com` with `email_verified == true`). Non-bootstrapped users cannot self-assign `super_admin` privileges.
2. **Portfolio Snapshots (`/portfolio_snapshots/{snapshotId}`)**: Only verified administrators can create or update snapshots; `ownerUid` must strictly equal `request.auth.uid`, timestamps must match `request.time`, and `createdAt` + `ownerUid` are immutable after creation.
3. **Deploy Runs (`/deploy_runs/{runId}`)**: Only verified administrators can create, update, or list deployment runs owned by `request.auth.uid` or the bootstrapped admin. Terminal statuses (`succeeded`, `failed`) cannot transition back to `running` unless overridden by a verified admin.

## 2. Adversarial Payloads ("Dirty Dozen")
1. Unauthenticated read on `/admins/user1` -> `PERMISSION_DENIED`
2. Unauthenticated write on `/portfolio_snapshots/live` -> `PERMISSION_DENIED`
3. Unverified email spoofing admin (`email: "sarthakambulkar09@gmail.com", email_verified: false`) -> `PERMISSION_DENIED`
4. Identity spoofing (`ownerUid: "other-uid"` on `/deploy_runs/run1`) -> `PERMISSION_DENIED`
5. Shadow field injection (`{ ..., extraAdminFlag: true }` on `/admins/{uid}`) -> `PERMISSION_DENIED`
6. Oversized document ID (`runId` > 128 chars or containing slashes/spaces) -> `PERMISSION_DENIED`
7. Client-forged timestamp (`createdAt` != `request.time`) -> `PERMISSION_DENIED`
8. Mutating immutable `createdAt` or `ownerUid` on update -> `PERMISSION_DENIED`
9. Oversized summary string (`summary.size() > 280`) -> `PERMISSION_DENIED`
10. Invalid status enum (`status: "bypassed"` on `/deploy_runs/{runId}`) -> `PERMISSION_DENIED`
11. Cross-user list scraping on `/deploy_runs` by non-admin -> `PERMISSION_DENIED`
12. Non-admin self-assigning `role: "super_admin"` on `/admins/{uid}` -> `PERMISSION_DENIED`
