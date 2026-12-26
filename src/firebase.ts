import { initializeApp } from 'firebase/app';
import {
  GoogleAuthProvider,
  getAuth,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocFromServer,
  getDocs,
  getFirestore,
  limit,
  orderBy,
  query,
  serverTimestamp,
  writeBatch,
} from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';
import { ADMIN_EMAIL, DEFAULT_MENU_DATA } from './data/defaults';
import type { Category, MenuData, ProjectItem, SiteConfig } from './types/menu';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
const googleProvider = new GoogleAuthProvider();

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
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

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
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
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export async function testFirestoreConnection(): Promise<boolean> {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
    return true;
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
      return false;
    }
    // A permission denied on test/connection still confirms connectivity to the server.
    return true;
  }
}

export function subscribeAuth(callback: (user: User | null) => void): () => void {
  return onAuthStateChanged(auth, callback);
}

export async function signInWithGoogle(): Promise<User> {
  const result = await signInWithPopup(auth, googleProvider);
  return result.user;
}

export async function signOutAdmin(): Promise<void> {
  await signOut(auth);
}

export function isVerifiedAdminUser(user: User | null): boolean {
  if (!user) return false;
  return Boolean(user.emailVerified && user.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase());
}

export async function fetchMenuFromFirestore(): Promise<MenuData | null> {
  const configPath = 'siteConfig/main';
  try {
    const [configSnap, catSnap, projSnap] = await Promise.all([
      getDoc(doc(db, 'siteConfig', 'main')),
      getDocs(query(collection(db, 'categories'), orderBy('order', 'asc'), limit(60))),
      getDocs(query(collection(db, 'projects'), orderBy('order', 'asc'), limit(150))),
    ]);

    if (!configSnap.exists() && catSnap.empty && projSnap.empty) {
      return null;
    }

    const rawConfig = configSnap.exists() ? (configSnap.data() as Partial<SiteConfig>) : {};
    const config: SiteConfig = {
      ...DEFAULT_MENU_DATA.config,
      ...rawConfig,
    };

    const categories: Category[] = catSnap.empty
      ? DEFAULT_MENU_DATA.categories
      : catSnap.docs.map((d) => {
          const data = d.data() as Omit<Category, 'id'>;
          return {
            id: d.id,
            name: String(data.name || ''),
            sectionTitle: String(data.sectionTitle || data.name || ''),
            icon: String(data.icon || 'globe'),
            order: typeof data.order === 'number' ? data.order : 0,
          };
        });

    const projects: ProjectItem[] = projSnap.empty
      ? []
      : projSnap.docs.map((d) => {
          const data = d.data() as Omit<ProjectItem, 'id'>;
          return {
            id: d.id,
            categoryId: String(data.categoryId || categories[0]?.id || 'ecommerce'),
            title: String(data.title || ''),
            description: String(data.description || ''),
            features: Array.isArray(data.features)
              ? data.features.filter((f): f is string => typeof f === 'string').slice(0, 10)
              : [],
            price: typeof data.price === 'number' ? data.price : 0,
            demoUrl: String(data.demoUrl || ''),
            icon: String(data.icon || 'globe'),
            previewImageUrl: String(data.previewImageUrl || ''),
            order: typeof data.order === 'number' ? data.order : 0,
          };
        });

    return { config, categories, projects };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, configPath);
  }
}

export async function saveMenuToFirestore(
  nextData: MenuData,
  previousData: MenuData
): Promise<void> {
  const path = 'siteConfig/main';
  try {
    const batch = writeBatch(db);
    const now = serverTimestamp();

    const cfg = nextData.config;
    batch.set(doc(db, 'siteConfig', 'main'), {
      brandTitle: cfg.brandTitle.trim().slice(0, 60) || 'APEXGOLD',
      brandSubtitle: cfg.brandSubtitle.trim().slice(0, 120),
      whatsappNumber: cfg.whatsappNumber.trim().slice(0, 20) || '04126012186',
      whatsappCountryCode: cfg.whatsappCountryCode.replace(/\D/g, '').slice(0, 5) || '58',
      whatsappGreeting: cfg.whatsappGreeting.trim().slice(0, 220) || 'Hola APEXGOLD, quiero adquirir el sitio',
      bannerEnabled: Boolean(cfg.bannerEnabled),
      bannerText: cfg.bannerText.trim().slice(0, 260),
      bannerLink: cfg.bannerLink.trim().slice(0, 300),
      bannerSpeed: cfg.bannerSpeed,
      featureMarker: cfg.featureMarker,
      themeId: cfg.themeId.slice(0, 50) || 'apex-gold',
      bgColor: cfg.bgColor,
      surfaceColor: cfg.surfaceColor,
      surfaceHoverColor: cfg.surfaceHoverColor,
      borderColor: cfg.borderColor,
      accentColor: cfg.accentColor,
      accentTextColor: cfg.accentTextColor,
      textPrimaryColor: cfg.textPrimaryColor,
      textSecondaryColor: cfg.textSecondaryColor,
      whatsappColor: cfg.whatsappColor,
      whatsappTextColor: cfg.whatsappTextColor,
      bannerBgColor: cfg.bannerBgColor,
      bannerTextColor: cfg.bannerTextColor,
      updatedAt: now,
    });

    const nextCatIds = new Set(nextData.categories.map((c) => c.id));
    nextData.categories.forEach((cat, idx) => {
      batch.set(doc(db, 'categories', cat.id), {
        name: cat.name.trim().slice(0, 40) || 'Categoría',
        sectionTitle: cat.sectionTitle.trim().slice(0, 64) || cat.name.trim().slice(0, 64).toUpperCase(),
        icon: cat.icon.slice(0, 40) || 'globe',
        order: idx,
        updatedAt: now,
      });
    });

    for (const oldCat of previousData.categories) {
      if (!nextCatIds.has(oldCat.id)) {
        batch.delete(doc(db, 'categories', oldCat.id));
      }
    }

    const nextProjIds = new Set(nextData.projects.map((p) => p.id));
    nextData.projects.forEach((proj) => {
      batch.set(doc(db, 'projects', proj.id), {
        categoryId: proj.categoryId,
        title: proj.title.trim().slice(0, 80) || 'Sitio Web',
        description: proj.description.trim().slice(0, 240),
        features: proj.features.map((f) => f.trim().slice(0, 100)).filter(Boolean).slice(0, 10),
        price: Number.isFinite(proj.price) && proj.price >= 0 ? proj.price : 0,
        demoUrl: proj.demoUrl.trim().slice(0, 400),
        icon: proj.icon.slice(0, 40) || 'globe',
        previewImageUrl: proj.previewImageUrl.trim().slice(0, 500),
        order: Number.isFinite(proj.order) && proj.order >= 0 ? proj.order : 0,
        updatedAt: now,
      });
    });

    for (const oldProj of previousData.projects) {
      if (!nextProjIds.has(oldProj.id)) {
        batch.delete(doc(db, 'projects', oldProj.id));
      }
    }

    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteRemoteProject(projectId: string): Promise<void> {
  const path = `projects/${projectId}`;
  try {
    await deleteDoc(doc(db, 'projects', projectId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
