import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, type User } from 'firebase/auth';
import {
  doc,
  getDoc,
  getDocFromServer,
  getFirestore,
  serverTimestamp,
  setDoc,
  updateDoc
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
export const googleAuthProvider = new GoogleAuthProvider();

export const FIREBASE_PROJECT_ID = firebaseConfig.projectId;
export const FIRESTORE_DATABASE_ID = firebaseConfig.firestoreDatabaseId;

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write'
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email
        })) || []
    },
    operationType,
    path
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

async function testConnection(): Promise<void> {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}

void testConnection();

const BOOTSTRAPPED_ADMIN_EMAIL = 'sarthakambulkar09@gmail.com';

const clampStr = (val: string | undefined | null, maxLen: number, fallback = ''): string => {
  const trimmed = String(val ?? '').trim();
  if (!trimmed) return fallback;
  return trimmed.slice(0, maxLen);
};

export async function ensureAdminProfileInFirestore(user: User): Promise<void> {
  const profilePath = `admins/${user.uid}`;
  const ref = doc(db, 'admins', user.uid);
  try {
    const snap = await getDoc(ref);
    const email = clampStr(user.email, 254, 'admin@portfolio.local');
    const name = clampStr(user.displayName || email.split('@')[0], 120, 'Portfolio Admin');
    const role = email.toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL ? 'super_admin' : 'editor';

    if (!snap.exists()) {
      await setDoc(ref, {
        uid: user.uid,
        email,
        name,
        role,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
    } else {
      await updateDoc(ref, {
        name,
        updatedAt: serverTimestamp()
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, profilePath);
  }
}

export interface CloudSyncDeployPayload {
  user: User;
  runId: string;
  target: 'production' | 'preview-build';
  summary: string;
  publishedVersion: number;
  status: 'running' | 'succeeded' | 'failed';
  durationMs: number;
  bundleCount: number;
  bundleBytes: number;
  headline: string;
  projectCount: number;
  skillCount: number;
  milestoneCount: number;
}

export async function syncDeployAndSnapshotToFirestore(payload: CloudSyncDeployPayload): Promise<void> {
  const { user } = payload;
  await ensureAdminProfileInFirestore(user);

  const safeRunId = clampStr(payload.runId.replace(/[^a-zA-Z0-9_-]/g, '-'), 64, `run-${Date.now()}`);
  const safeSummary = clampStr(payload.summary, 280, 'Manual production portfolio deployment');
  const safeHeadline = clampStr(payload.headline, 240, 'Building Ideas. Writing Code. Creating Impact.');
  const safeEmail = clampStr(user.email, 254, BOOTSTRAPPED_ADMIN_EMAIL);

  const runPath = `deploy_runs/${safeRunId}`;
  const runRef = doc(db, 'deploy_runs', safeRunId);

  try {
    const existingRun = await getDoc(runRef);
    if (!existingRun.exists()) {
      await setDoc(runRef, {
        runId: safeRunId,
        ownerUid: user.uid,
        target: payload.target,
        summary: safeSummary,
        publishedVersion: Math.max(0, Math.trunc(payload.publishedVersion)),
        status: payload.status,
        durationMs: Math.max(0, Math.trunc(payload.durationMs)),
        bundleCount: Math.max(0, Math.trunc(payload.bundleCount)),
        bundleBytes: Math.max(0, Math.trunc(payload.bundleBytes)),
        actorEmail: safeEmail,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
    } else {
      await updateDoc(runRef, {
        summary: safeSummary,
        status: payload.status,
        durationMs: Math.max(0, Math.trunc(payload.durationMs)),
        bundleCount: Math.max(0, Math.trunc(payload.bundleCount)),
        bundleBytes: Math.max(0, Math.trunc(payload.bundleBytes)),
        publishedVersion: Math.max(0, Math.trunc(payload.publishedVersion)),
        updatedAt: serverTimestamp()
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, runPath);
  }

  if (payload.status === 'succeeded') {
    const snapPath = 'portfolio_snapshots/live';
    const snapRef = doc(db, 'portfolio_snapshots', 'live');
    try {
      const existingSnap = await getDoc(snapRef);
      if (!existingSnap.exists()) {
        await setDoc(snapRef, {
          snapshotId: 'live',
          ownerUid: user.uid,
          versionNum: Math.max(1, Math.trunc(payload.publishedVersion)),
          summary: safeSummary,
          headline: safeHeadline,
          projectCount: Math.max(0, Math.trunc(payload.projectCount)),
          skillCount: Math.max(0, Math.trunc(payload.skillCount)),
          milestoneCount: Math.max(0, Math.trunc(payload.milestoneCount)),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp()
        });
      } else {
        await updateDoc(snapRef, {
          versionNum: Math.max(1, Math.trunc(payload.publishedVersion)),
          summary: safeSummary,
          headline: safeHeadline,
          projectCount: Math.max(0, Math.trunc(payload.projectCount)),
          skillCount: Math.max(0, Math.trunc(payload.skillCount)),
          milestoneCount: Math.max(0, Math.trunc(payload.milestoneCount)),
          updatedAt: serverTimestamp()
        });
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, snapPath);
    }
  }
}
