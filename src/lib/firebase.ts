import { initializeApp } from 'firebase/app';
import {
  getAuth,
  getRedirectResult,
  GoogleAuthProvider,
  signInWithPopup,
  signInWithRedirect,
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
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  type Timestamp,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import {
  type FirestoreErrorInfo,
  type GuestbookEntry,
  type LamaRegistration,
  type MassageRegistration,
  type MassageTimeWindow,
  OperationType,
  type PhotoCategory,
  type RsvpRecord,
  type ScheduleItem,
  type SongWish,
  UPLOAD_URL_REGEX,
  VALID_ID_REGEX,
  VALIDATION_LIMITS,
  WEDDING_DATE_REGEX,
  type WeddingConfig,
  type WeddingPhoto,
} from '../types/wedding';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export const BOOTSTRAPPED_ADMIN_EMAIL = 'lechthaler100@gmail.com';
export const RSVP_NOTIFICATION_EMAIL = 'lechthaler100@gmail.com';
export const RSVP_APPS_SCRIPT_URL =
  (import.meta.env.VITE_RSVP_SCRIPT_URL as string | undefined)?.trim() ||
  'https://script.google.com/macros/s/AKfycbzdMzbvKUAKB1bGKe0nZlP9XBSNtpIW6alzPoFOHUvViTzGLOcAw4ZtNGGkD9bi9nvU/exec';
export const MAIN_WEDDING_ID = 'main';

async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}
void testConnection();

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null,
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

function formatAuthError(error: unknown): Error {
  const code =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code?: unknown }).code)
      : '';
  const host = typeof window !== 'undefined' ? window.location.hostname : '';

  if (code === 'auth/unauthorized-domain') {
    return new Error(
      `Google-Anmeldung für „${host}“ noch nicht freigegeben: Bitte „${host}“ in der Firebase Console unter Authentication → Settings → Authorized domains eintragen.`,
    );
  }
  if (code === 'auth/popup-blocked') {
    return new Error(
      'Das Anmeldefenster wurde vom Browser blockiert. Bitte Pop-ups zulassen oder erneut versuchen.',
    );
  }
  if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
    return new Error('Anmeldung wurde abgebrochen.');
  }
  if (code === 'auth/network-request-failed') {
    return new Error('Keine Internetverbindung für die Anmeldung.');
  }
  return error instanceof Error ? error : new Error('Anmeldung fehlgeschlagen.');
}

function isStandaloneDisplayMode(): boolean {
  if (typeof window === 'undefined') return false;
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    (window.navigator as unknown as { standalone?: boolean }).standalone === true
  );
}

export async function resolveRedirectAuth(): Promise<User | null> {
  try {
    const result = await getRedirectResult(auth);
    return result?.user ?? null;
  } catch (error) {
    throw formatAuthError(error);
  }
}

export async function signInWithGoogle(): Promise<User | null> {
  try {
    const result = await signInWithPopup(auth, googleProvider);
    return result.user;
  } catch (error) {
    const code =
      typeof error === 'object' && error !== null && 'code' in error
        ? String((error as { code?: unknown }).code)
        : '';
    const shouldFallbackToRedirect =
      code === 'auth/popup-blocked' ||
      code === 'auth/operation-not-supported-in-this-environment' ||
      (isStandaloneDisplayMode() &&
        (code === 'auth/internal-error' || code === 'auth/cancelled-popup-request'));

    if (shouldFallbackToRedirect) {
      await signInWithRedirect(auth, googleProvider);
      return null;
    }
    throw formatAuthError(error);
  }
}

export async function signOutUser(): Promise<void> {
  await signOut(auth);
}

export async function checkIsAdmin(user: User | null): Promise<boolean> {
  if (!user || !user.emailVerified) return false;
  if (user.email === BOOTSTRAPPED_ADMIN_EMAIL) return true;
  if (!VALID_ID_REGEX.test(user.uid)) return false;

  try {
    const adminSnap = await getDoc(doc(db, 'admins', user.uid));
    return adminSnap.exists();
  } catch {
    return false;
  }
}

function clampString(value: string, maxLength: number): string {
  return value.trim().slice(0, maxLength);
}

function assertValidLength(value: string, min: number, max: number, label: string): string {
  const trimmed = clampString(value, max);
  if (trimmed.length < min) {
    throw new Error(`${label} muss mindestens ${min} Zeichen lang sein.`);
  }
  return trimmed;
}

export async function fetchWeddingConfig(): Promise<WeddingConfig | null> {
  const path = `weddingConfig/${MAIN_WEDDING_ID}`;
  try {
    const snap = await getDoc(doc(db, 'weddingConfig', MAIN_WEDDING_ID));
    if (!snap.exists()) return null;
    return snap.data() as WeddingConfig;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function saveWeddingConfig(
  config: WeddingConfig,
  uid: string,
): Promise<WeddingConfig> {
  if (!VALID_ID_REGEX.test(uid)) {
    throw new Error('Ungültige Benutzer-ID.');
  }
  const dateStr = assertValidLength(
    config.weddingDateIso,
    VALIDATION_LIMITS.weddingDateMin,
    VALIDATION_LIMITS.weddingDateMax,
    'Hochzeitsdatum',
  );
  if (!WEDDING_DATE_REGEX.test(dateStr)) {
    throw new Error('Das Datum muss dem Format JJJJ-MM-TTTHH:MM:SS entsprechen.');
  }

  const payload: WeddingConfig = {
    coupleNames: assertValidLength(
      config.coupleNames,
      VALIDATION_LIMITS.coupleNamesMin,
      VALIDATION_LIMITS.coupleNamesMax,
      'Namen des Brautpaars',
    ),
    weddingDateIso: dateStr,
    rsvpDeadline: assertValidLength(
      config.rsvpDeadline,
      VALIDATION_LIMITS.rsvpDeadlineMin,
      VALIDATION_LIMITS.rsvpDeadlineMax,
      'Rückmeldefrist',
    ),
    venueName: assertValidLength(
      config.venueName,
      VALIDATION_LIMITS.venueNameMin,
      VALIDATION_LIMITS.venueNameMax,
      'Location-Name',
    ),
    venueCity: assertValidLength(
      config.venueCity,
      VALIDATION_LIMITS.venueCityMin,
      VALIDATION_LIMITS.venueCityMax,
      'Ort / Region',
    ),
    venueAddress: assertValidLength(
      config.venueAddress,
      VALIDATION_LIMITS.venueAddressMin,
      VALIDATION_LIMITS.venueAddressMax,
      'Adresse',
    ),
    dressCode: assertValidLength(
      config.dressCode,
      VALIDATION_LIMITS.dressCodeMin,
      VALIDATION_LIMITS.dressCodeMax,
      'Dresscode',
    ),
    storyTitle: assertValidLength(
      config.storyTitle,
      VALIDATION_LIMITS.storyTitleMin,
      VALIDATION_LIMITS.storyTitleMax,
      'Überschrift der Geschichte',
    ),
    storyText: assertValidLength(
      config.storyText,
      VALIDATION_LIMITS.storyTextMin,
      VALIDATION_LIMITS.storyTextMax,
      'Geschichte',
    ),
    registryText: assertValidLength(
      config.registryText,
      VALIDATION_LIMITS.registryTextMin,
      VALIDATION_LIMITS.registryTextMax,
      'Geschenkhinweis',
    ),
    updatedAt: serverTimestamp(),
    updatedBy: uid,
  };

  const path = `weddingConfig/${MAIN_WEDDING_ID}`;
  try {
    await setDoc(doc(db, 'weddingConfig', MAIN_WEDDING_ID), payload);
    return payload;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function fetchScheduleItems(): Promise<ScheduleItem[]> {
  const path = `weddingConfig/${MAIN_WEDDING_ID}/schedule`;
  try {
    const q = query(
      collection(db, 'weddingConfig', MAIN_WEDDING_ID, 'schedule'),
      where('visibility', '==', 'public'),
      limit(20),
    );
    const snap = await getDocs(q);
    const items = snap.docs.map((d) => ({
      ...(d.data() as Omit<ScheduleItem, 'id'>),
      id: d.id,
    }));
    return items.sort((a, b) => a.sortOrder - b.sortOrder);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveScheduleItem(
  item: ScheduleItem,
  uid: string,
  parentConfig: WeddingConfig,
): Promise<void> {
  if (!VALID_ID_REGEX.test(item.id) || item.id.length > VALIDATION_LIMITS.idMaxLength) {
    throw new Error('Ungültige Programmpunkt-ID.');
  }

  const parentSnap = await getDoc(doc(db, 'weddingConfig', MAIN_WEDDING_ID));
  if (!parentSnap.exists()) {
    await saveWeddingConfig(parentConfig, uid);
  }

  const sortOrder = Math.max(1, Math.min(50, Math.round(item.sortOrder)));
  const day = item.day ? clampString(item.day, VALIDATION_LIMITS.scheduleDayMax) : 'Samstag, 28.08.2027';
  const payload = {
    weddingId: MAIN_WEDDING_ID,
    day,
    time: assertValidLength(item.time, 1, VALIDATION_LIMITS.scheduleTimeMax, 'Uhrzeit'),
    title: assertValidLength(item.title, 1, VALIDATION_LIMITS.scheduleTitleMax, 'Titel'),
    location: assertValidLength(item.location, 1, VALIDATION_LIMITS.scheduleLocationMax, 'Ort'),
    description: assertValidLength(
      item.description,
      1,
      VALIDATION_LIMITS.scheduleDescriptionMax,
      'Beschreibung',
    ),
    sortOrder,
    visibility: 'public' as const,
    updatedAt: serverTimestamp(),
  };

  const path = `weddingConfig/${MAIN_WEDDING_ID}/schedule/${item.id}`;
  try {
    const existing = await getDoc(doc(db, 'weddingConfig', MAIN_WEDDING_ID, 'schedule', item.id));
    if (existing.exists()) {
      await updateDoc(doc(db, 'weddingConfig', MAIN_WEDDING_ID, 'schedule', item.id), {
        day: payload.day,
        time: payload.time,
        title: payload.title,
        location: payload.location,
        description: payload.description,
        sortOrder: payload.sortOrder,
        updatedAt: payload.updatedAt,
      });
    } else {
      await setDoc(doc(db, 'weddingConfig', MAIN_WEDDING_ID, 'schedule', item.id), payload);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteScheduleItem(itemId: string): Promise<void> {
  const path = `weddingConfig/${MAIN_WEDDING_ID}/schedule/${itemId}`;
  try {
    await deleteDoc(doc(db, 'weddingConfig', MAIN_WEDDING_ID, 'schedule', itemId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function fetchUserRsvp(uid: string): Promise<RsvpRecord | null> {
  const path = `rsvps/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'rsvps', uid));
    if (!snap.exists()) return null;
    return {
      ...(snap.data() as Omit<RsvpRecord, 'id'>),
      id: snap.id,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

function createGuestSubmissionId(): string {
  const rand = Math.random().toString(36).slice(2, 10);
  return `guest-${Date.now()}-${rand}`;
}

export async function saveUserRsvp(
  uid: string | null,
  input: Omit<RsvpRecord, 'id' | 'userId' | 'createdAt' | 'updatedAt' | 'tableAssignment'>,
  hasExisting: boolean,
): Promise<RsvpRecord> {
  const isGuest = !uid;
  const docId = uid || createGuestSubmissionId();
  if (!VALID_ID_REGEX.test(docId)) {
    throw new Error('Ungültige Benutzer-ID.');
  }

  const adultCount = Math.max(
    VALIDATION_LIMITS.adultCountMin,
    Math.min(VALIDATION_LIMITS.adultCountMax, Math.round(input.adultCount ?? input.guestCount ?? 1)),
  );
  const childCount = Math.max(
    VALIDATION_LIMITS.childCountMin,
    Math.min(VALIDATION_LIMITS.childCountMax, Math.round(input.childCount ?? 0)),
  );
  const computedTotal = adultCount + childCount;
  const guestCount = Math.max(
    VALIDATION_LIMITS.guestCountMin,
    Math.min(VALIDATION_LIMITS.guestCountMax, computedTotal > 0 ? computedTotal : Math.round(input.guestCount || 1)),
  );

  const sanitizedFields: Record<string, unknown> = {
    guestName: assertValidLength(input.guestName, 1, VALIDATION_LIMITS.guestNameMax, 'Name'),
    email: assertValidLength(input.email, 3, VALIDATION_LIMITS.emailMax, 'E-Mail-Adresse'),
    attendance: input.attendance,
    guestCount,
    stayAug27: Boolean(input.stayAug27),
    stayAug28: Boolean(input.stayAug28),
    adultCount,
    childCount,
    companionNames: clampString(input.companionNames, VALIDATION_LIMITS.companionNamesMax),
    dietaryNotes: clampString(input.dietaryNotes, VALIDATION_LIMITS.dietaryNotesMax),
    songWish: clampString(input.songWish, VALIDATION_LIMITS.songWishMax),
    notes: clampString(input.notes, VALIDATION_LIMITS.notesMax),
    updatedAt: serverTimestamp(),
  };

  if (typeof input.stayAug26 === 'boolean') {
    sanitizedFields.stayAug26 = input.stayAug26;
  }

  if (input.menuChoice) {
    sanitizedFields.menuChoice = input.menuChoice;
  }

  const path = `rsvps/${docId}`;
  try {
    if (!isGuest && hasExisting) {
      await updateDoc(doc(db, 'rsvps', docId), sanitizedFields);
    } else {
      await setDoc(doc(db, 'rsvps', docId), {
        userId: docId,
        ...sanitizedFields,
        createdAt: serverTimestamp(),
      });
    }
    if (isGuest) {
      return {
        id: docId,
        userId: docId,
        guestName: sanitizedFields.guestName as string,
        email: sanitizedFields.email as string,
        attendance: input.attendance,
        guestCount,
        stayAug27: Boolean(input.stayAug27),
        stayAug28: Boolean(input.stayAug28),
        adultCount,
        childCount,
        companionNames: sanitizedFields.companionNames as string,
        dietaryNotes: sanitizedFields.dietaryNotes as string,
        songWish: sanitizedFields.songWish as string,
        notes: sanitizedFields.notes as string,
      };
    }
    const fresh = await getDoc(doc(db, 'rsvps', docId));
    return {
      ...(fresh.data() as Omit<RsvpRecord, 'id'>),
      id: fresh.id,
    };
  } catch (error) {
    handleFirestoreError(error, !isGuest && hasExisting ? OperationType.UPDATE : OperationType.CREATE, path);
  }
}

export async function deleteUserRsvp(rsvpId: string): Promise<void> {
  const path = `rsvps/${rsvpId}`;
  try {
    await deleteDoc(doc(db, 'rsvps', rsvpId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function fetchAllRsvps(): Promise<RsvpRecord[]> {
  const path = 'rsvps';
  try {
    const q = query(collection(db, 'rsvps'), limit(200));
    const snap = await getDocs(q);
    const rows = snap.docs.map((d) => ({
      ...(d.data() as Omit<RsvpRecord, 'id'>),
      id: d.id,
    }));
    return rows.sort((a, b) => {
      const aSec = (a.updatedAt as Timestamp | undefined)?.seconds ?? 0;
      const bSec = (b.updatedAt as Timestamp | undefined)?.seconds ?? 0;
      return bSec - aSec;
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function adminUpdateTableAssignment(
  rsvpId: string,
  tableAssignment: string,
): Promise<void> {
  const path = `rsvps/${rsvpId}`;
  try {
    await updateDoc(doc(db, 'rsvps', rsvpId), {
      tableAssignment: clampString(tableAssignment, VALIDATION_LIMITS.tableAssignmentMax),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function fetchGuestbookEntries(): Promise<GuestbookEntry[]> {
  const path = 'guestbook';
  try {
    const q = query(
      collection(db, 'guestbook'),
      where('visibility', '==', 'public'),
      limit(50),
    );
    const snap = await getDocs(q);
    const items = snap.docs.map((d) => ({
      ...(d.data() as Omit<GuestbookEntry, 'id'>),
      id: d.id,
    }));
    return items.sort((a, b) => {
      const aSec = (a.createdAt as Timestamp | undefined)?.seconds ?? 0;
      const bSec = (b.createdAt as Timestamp | undefined)?.seconds ?? 0;
      return bSec - aSec;
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createGuestbookEntry(
  uid: string | null,
  authorName: string,
  relation: string,
  message: string,
): Promise<GuestbookEntry> {
  const isGuest = !uid;
  const entryId = isGuest
    ? createGuestSubmissionId()
    : `${uid.slice(0, 12)}-${Date.now()}`;
  const ownerId = isGuest ? entryId : uid;
  if (!VALID_ID_REGEX.test(ownerId)) {
    throw new Error('Ungültige Benutzer-ID.');
  }
  const cleanRelation = relation.trim() || 'Hochzeitsgast';
  const payload = {
    userId: ownerId,
    authorName: assertValidLength(authorName, 1, VALIDATION_LIMITS.authorNameMax, 'Name'),
    relation: assertValidLength(cleanRelation, 1, VALIDATION_LIMITS.relationMax, 'Bezug zum Brautpaar'),
    message: assertValidLength(
      message,
      VALIDATION_LIMITS.guestbookMessageMin,
      VALIDATION_LIMITS.guestbookMessageMax,
      'Glückwunsch',
    ),
    visibility: 'public' as const,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  const path = `guestbook/${entryId}`;
  try {
    await setDoc(doc(db, 'guestbook', entryId), payload);
    return {
      id: entryId,
      userId: ownerId,
      authorName: payload.authorName,
      relation: payload.relation,
      message: payload.message,
      visibility: 'public',
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function deleteGuestbookEntry(entryId: string): Promise<void> {
  const path = `guestbook/${entryId}`;
  try {
    await deleteDoc(doc(db, 'guestbook', entryId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function fetchWeddingPhotos(): Promise<WeddingPhoto[]> {
  const path = 'photos';
  try {
    const q = query(
      collection(db, 'photos'),
      where('visibility', '==', 'public'),
      limit(100),
    );
    const snap = await getDocs(q);
    const items = snap.docs.map((d) => ({
      ...(d.data() as Omit<WeddingPhoto, 'id'>),
      id: d.id,
    }));
    return items.sort((a, b) => {
      const aSec = (a.createdAt as Timestamp | undefined)?.seconds ?? 0;
      const bSec = (b.createdAt as Timestamp | undefined)?.seconds ?? 0;
      return bSec - aSec;
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createWeddingPhoto(
  uid: string | null,
  uploaderName: string,
  caption: string,
  category: PhotoCategory,
  imageUrl: string,
): Promise<WeddingPhoto> {
  const isGuest = !uid;
  const photoId = isGuest
    ? createGuestSubmissionId()
    : `${uid.slice(0, 10)}-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
  const ownerId = isGuest ? photoId : uid;
  if (!VALID_ID_REGEX.test(ownerId)) {
    throw new Error('Ungültige Benutzer-ID.');
  }
  const cleanUrl = clampString(imageUrl, VALIDATION_LIMITS.imageUrlMax);
  if (!UPLOAD_URL_REGEX.test(cleanUrl)) {
    throw new Error('Ungültiger Bildpfad nach dem Upload.');
  }

  const payload = {
    userId: ownerId,
    uploaderName: assertValidLength(uploaderName, 1, VALIDATION_LIMITS.uploaderNameMax, 'Name'),
    caption: clampString(caption, VALIDATION_LIMITS.photoCaptionMax),
    category,
    imageUrl: cleanUrl,
    visibility: 'public' as const,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  const path = `photos/${photoId}`;
  try {
    await setDoc(doc(db, 'photos', photoId), payload);
    if (isGuest) {
      return {
        id: photoId,
        userId: ownerId,
        uploaderName: payload.uploaderName,
        caption: payload.caption,
        category,
        imageUrl: cleanUrl,
        visibility: 'public',
      };
    }
    const fresh = await getDoc(doc(db, 'photos', photoId));
    return {
      ...(fresh.data() as Omit<WeddingPhoto, 'id'>),
      id: fresh.id,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function deleteWeddingPhoto(photo: WeddingPhoto): Promise<void> {
  const path = `photos/${photo.id}`;
  try {
    await deleteDoc(doc(db, 'photos', photo.id));
    if (photo.imageUrl.startsWith('/uploads/photos/')) {
      const fileName = photo.imageUrl.split('/').pop();
      if (fileName && /^[a-zA-Z0-9_-]+\.(jpg|png|webp)$/.test(fileName)) {
        await fetch(`/api/photos/${encodeURIComponent(fileName)}`, { method: 'DELETE' }).catch(
          () => undefined,
        );
      }
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function fetchUserMassageRegistration(
  uid: string,
): Promise<MassageRegistration | null> {
  const path = `massageRegistrations/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'massageRegistrations', uid));
    if (!snap.exists()) return null;
    return {
      ...(snap.data() as Omit<MassageRegistration, 'id'>),
      id: snap.id,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function saveUserMassageRegistration(
  uid: string | null,
  input: {
    guestName: string;
    email?: string;
    personCount: number;
    preferredWindow: MassageTimeWindow;
    notes: string;
  },
  hasExisting: boolean,
): Promise<MassageRegistration> {
  const isGuest = !uid;
  const docId = uid || createGuestSubmissionId();
  if (!VALID_ID_REGEX.test(docId)) {
    throw new Error('Ungültige Benutzer-ID.');
  }
  const personCount = Math.max(
    VALIDATION_LIMITS.massagePersonMin,
    Math.min(VALIDATION_LIMITS.massagePersonMax, Math.round(input.personCount)),
  );
  const cleanEmail = clampString(input.email || '', VALIDATION_LIMITS.emailMax);
  const sanitized: Record<string, unknown> = {
    guestName: assertValidLength(input.guestName, 1, VALIDATION_LIMITS.guestNameMax, 'Name'),
    personCount,
    preferredWindow: input.preferredWindow,
    notes: clampString(input.notes, VALIDATION_LIMITS.massageNotesMax),
    updatedAt: serverTimestamp(),
  };
  if (cleanEmail.length >= 3) {
    sanitized.email = cleanEmail;
  }

  const path = `massageRegistrations/${docId}`;
  try {
    if (!isGuest && hasExisting) {
      await updateDoc(doc(db, 'massageRegistrations', docId), sanitized);
    } else {
      await setDoc(doc(db, 'massageRegistrations', docId), {
        userId: docId,
        ...sanitized,
        createdAt: serverTimestamp(),
      });
    }
    if (isGuest) {
      return {
        id: docId,
        userId: docId,
        guestName: sanitized.guestName as string,
        email: cleanEmail.length >= 3 ? cleanEmail : undefined,
        personCount,
        preferredWindow: input.preferredWindow,
        notes: sanitized.notes as string,
      };
    }
    const fresh = await getDoc(doc(db, 'massageRegistrations', docId));
    return {
      ...(fresh.data() as Omit<MassageRegistration, 'id'>),
      id: fresh.id,
    };
  } catch (error) {
    handleFirestoreError(error, !isGuest && hasExisting ? OperationType.UPDATE : OperationType.CREATE, path);
  }
}

export async function deleteUserMassageRegistration(regId: string): Promise<void> {
  const path = `massageRegistrations/${regId}`;
  try {
    await deleteDoc(doc(db, 'massageRegistrations', regId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function fetchAllMassageRegistrations(): Promise<MassageRegistration[]> {
  const path = 'massageRegistrations';
  try {
    const q = query(collection(db, 'massageRegistrations'), limit(150));
    const snap = await getDocs(q);
    const items = snap.docs.map((d) => ({
      ...(d.data() as Omit<MassageRegistration, 'id'>),
      id: d.id,
    }));
    return items.sort((a, b) => {
      const aSec = (a.updatedAt as Timestamp | undefined)?.seconds ?? 0;
      const bSec = (b.updatedAt as Timestamp | undefined)?.seconds ?? 0;
      return bSec - aSec;
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveLamaRegistration(
  uid: string | null,
  input: {
    guestName: string;
    email?: string;
    adultCount: number;
    childCount: number;
    notes: string;
  },
): Promise<LamaRegistration> {
  const isGuest = !uid;
  const docId = uid || createGuestSubmissionId();
  if (!VALID_ID_REGEX.test(docId)) {
    throw new Error('Ungültige Benutzer-ID.');
  }
  const adultCount = Math.max(0, Math.min(VALIDATION_LIMITS.adultCountMax, Math.round(input.adultCount)));
  const childCount = Math.max(0, Math.min(VALIDATION_LIMITS.childCountMax, Math.round(input.childCount)));
  if (adultCount + childCount < 1) {
    throw new Error('Bitte mindestens 1 Person angeben.');
  }

  const cleanEmail = clampString(input.email || '', VALIDATION_LIMITS.emailMax);
  const sanitized: Record<string, unknown> = {
    guestName: assertValidLength(input.guestName, 1, VALIDATION_LIMITS.guestNameMax, 'Name'),
    adultCount,
    childCount,
    notes: clampString(input.notes, VALIDATION_LIMITS.massageNotesMax),
    updatedAt: serverTimestamp(),
  };
  if (cleanEmail.length >= 3) {
    sanitized.email = cleanEmail;
  }

  const path = `lamaRegistrations/${docId}`;
  try {
    if (!isGuest) {
      const existingSnap = await getDoc(doc(db, 'lamaRegistrations', docId));
      if (existingSnap.exists()) {
        await updateDoc(doc(db, 'lamaRegistrations', docId), sanitized);
      } else {
        await setDoc(doc(db, 'lamaRegistrations', docId), {
          userId: docId,
          ...sanitized,
          createdAt: serverTimestamp(),
        });
      }
      const fresh = await getDoc(doc(db, 'lamaRegistrations', docId));
      return {
        ...(fresh.data() as Omit<LamaRegistration, 'id'>),
        id: fresh.id,
      };
    }

    await setDoc(doc(db, 'lamaRegistrations', docId), {
      userId: docId,
      ...sanitized,
      createdAt: serverTimestamp(),
    });
    return {
      id: docId,
      userId: docId,
      guestName: sanitized.guestName as string,
      email: cleanEmail.length >= 3 ? cleanEmail : undefined,
      adultCount,
      childCount,
      notes: sanitized.notes as string,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function fetchAllLamaRegistrations(): Promise<LamaRegistration[]> {
  const path = 'lamaRegistrations';
  try {
    const q = query(collection(db, 'lamaRegistrations'), limit(150));
    const snap = await getDocs(q);
    const items = snap.docs.map((d) => ({
      ...(d.data() as Omit<LamaRegistration, 'id'>),
      id: d.id,
    }));
    return items.sort((a, b) => {
      const aSec = (a.updatedAt as Timestamp | undefined)?.seconds ?? 0;
      const bSec = (b.updatedAt as Timestamp | undefined)?.seconds ?? 0;
      return bSec - aSec;
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function deleteLamaRegistration(regId: string): Promise<void> {
  const path = `lamaRegistrations/${regId}`;
  try {
    await deleteDoc(doc(db, 'lamaRegistrations', regId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function fetchSongWishes(): Promise<SongWish[]> {
  const path = 'songWishes';
  try {
    const q = query(collection(db, 'songWishes'), limit(300));
    const snap = await getDocs(q);
    const items = snap.docs.map((d) => ({
      ...(d.data() as Omit<SongWish, 'id'>),
      id: d.id,
    }));
    return items.sort((a, b) => {
      const aSec = (a.createdAt as Timestamp | undefined)?.seconds ?? 0;
      const bSec = (b.createdAt as Timestamp | undefined)?.seconds ?? 0;
      return bSec - aSec;
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createSongWish(
  uid: string | null,
  guestName: string,
  artist: string,
  title: string,
  note: string,
): Promise<SongWish> {
  const isGuest = !uid;
  const wishId = isGuest
    ? createGuestSubmissionId()
    : `${uid.slice(0, 10)}-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
  const ownerId = isGuest ? wishId : uid;
  if (!VALID_ID_REGEX.test(ownerId)) {
    throw new Error('Ungültige Benutzer-ID.');
  }
  const payload = {
    userId: ownerId,
    guestName: assertValidLength(guestName, 1, VALIDATION_LIMITS.authorNameMax, 'Dein Name'),
    artist: assertValidLength(artist, 1, VALIDATION_LIMITS.songArtistMax, 'Interpret'),
    title: assertValidLength(title, 1, VALIDATION_LIMITS.songTitleMax, 'Songtitel'),
    note: clampString(note, VALIDATION_LIMITS.songNoteMax),
    visibility: 'public' as const,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  const path = `songWishes/${wishId}`;
  try {
    await setDoc(doc(db, 'songWishes', wishId), payload);
    if (isGuest) {
      return {
        id: wishId,
        userId: ownerId,
        guestName: payload.guestName,
        artist: payload.artist,
        title: payload.title,
        note: payload.note,
        visibility: 'public',
      };
    }
    const fresh = await getDoc(doc(db, 'songWishes', wishId));
    return {
      ...(fresh.data() as Omit<SongWish, 'id'>),
      id: fresh.id,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function deleteSongWish(wishId: string): Promise<void> {
  const path = `songWishes/${wishId}`;
  try {
    await deleteDoc(doc(db, 'songWishes', wishId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
