// Security Rules Validation Matrix — aligned with security_spec.md & firebase-blueprint.json
export interface SecurityTestCase {
  id: number;
  title: string;
  collection: 'admins' | 'portfolio_snapshots' | 'deploy_runs';
  expected: 'PERMISSION_DENIED';
}

export const DIRTY_DOZEN_SECURITY_CASES: SecurityTestCase[] = [
  { id: 1, title: 'Unauthenticated read on /admins/user1', collection: 'admins', expected: 'PERMISSION_DENIED' },
  { id: 2, title: 'Unauthenticated write on /portfolio_snapshots/live', collection: 'portfolio_snapshots', expected: 'PERMISSION_DENIED' },
  { id: 3, title: 'Unverified email spoofing bootstrapped admin', collection: 'admins', expected: 'PERMISSION_DENIED' },
  { id: 4, title: 'Identity spoofing with mismatched ownerUid', collection: 'deploy_runs', expected: 'PERMISSION_DENIED' },
  { id: 5, title: 'Shadow field injection on /admins/{uid}', collection: 'admins', expected: 'PERMISSION_DENIED' },
  { id: 6, title: 'Oversized or invalid characters in document ID', collection: 'deploy_runs', expected: 'PERMISSION_DENIED' },
  { id: 7, title: 'Client-forged createdAt not matching request.time', collection: 'portfolio_snapshots', expected: 'PERMISSION_DENIED' },
  { id: 8, title: 'Mutating immutable createdAt or ownerUid on update', collection: 'deploy_runs', expected: 'PERMISSION_DENIED' },
  { id: 9, title: 'Oversized summary exceeding 280 char boundary', collection: 'deploy_runs', expected: 'PERMISSION_DENIED' },
  { id: 10, title: 'Invalid deploy status enum outside allowlist', collection: 'deploy_runs', expected: 'PERMISSION_DENIED' },
  { id: 11, title: 'Cross-user list scraping by non-admin account', collection: 'deploy_runs', expected: 'PERMISSION_DENIED' },
  { id: 12, title: 'Non-admin self-escalation to role super_admin', collection: 'admins', expected: 'PERMISSION_DENIED' }
];
