import { initializeApp, getApps } from 'firebase/app';
import { initializeAuth, getReactNativePersistence, onAuthStateChanged, signInWithEmailAndPassword,
  createUserWithEmailAndPassword, signOut as fbSignOut, updateProfile, sendPasswordResetEmail,
  User as FBUser } from 'firebase/auth';
import { getFirestore, doc, setDoc, getDoc, updateDoc, serverTimestamp,
  collection, onSnapshot, deleteDoc, query, limit, Timestamp } from 'firebase/firestore';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';

// ── Firebase init ────────────────────────────────────────────────────────────
const firebaseConfig = {
  apiKey:            'AIzaSyB61Be6ltfhcnNUE4m_hGB5_DMBgk2ZeWQ',
  authDomain:        'orbital-app-d5a4c.firebaseapp.com',
  projectId:         'orbital-app-d5a4c',
  storageBucket:     'orbital-app-d5a4c.firebasestorage.app',
  messagingSenderId: '355326303228',
  appId:             '1:355326303228:android:e4f1a9425c002ad21ab079',
};

const app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);
export const auth = initializeAuth(app, { persistence: getReactNativePersistence(AsyncStorage) });
export const db   = getFirestore(app);

// ── Types ────────────────────────────────────────────────────────────────────
export type LaunchStatus = 'Scheduled' | 'Success' | 'Failure' | 'Delayed';
export type OrbitType    = 'LEO' | 'MEO' | 'GEO';

export interface Launch {
  id: string; missionName: string; agency: string; rocket: string;
  launchDate: Date; status: LaunchStatus; launchSite: string; description: string;
}
export interface Satellite {
  id: string; name: string; operator: string; orbitType: OrbitType;
  altitudeKm: number; launchDate: string; noradId: string;
  country: string; inclination: number; period: number;
}
export interface ISSPosition {
  latitude: number; longitude: number; altitude: number;
  velocity: number; visibility: string;
}
export interface OrbitalProfile {
  uid: string; email: string; displayName: string;
  subscription: 'free'|'pro'; trackedSats: string[];
}
export interface FavoriteItem {
  id: string; type: 'launch'|'satellite';
  refId: string; name: string; subtitle: string;
}

// ── Sample data ──────────────────────────────────────────────────────────────
function daysFromNow(d: number) { return new Date(Date.now() + d * 86_400_000); }

export const SAMPLE_LAUNCHES: Launch[] = [
  { id:'1', missionName:'Starlink Group 7-9',   agency:'SpaceX',         rocket:'Falcon 9 Block 5', launchDate:daysFromNow(2),   status:'Scheduled', launchSite:'Kennedy Space Center, FL',    description:'Batch of 23 Starlink v2 Mini satellites to a 53° LEO shell.' },
  { id:'2', missionName:'Artemis III Crew',      agency:'NASA',           rocket:'SLS Block 1B',     launchDate:daysFromNow(15),  status:'Scheduled', launchSite:'Kennedy Space Center, FL',    description:'First crewed Artemis lunar surface mission.' },
  { id:'3', missionName:'OneWeb Launch 22',      agency:'ISRO',           rocket:'GSLV Mk III',      launchDate:daysFromNow(7),   status:'Scheduled', launchSite:'Satish Dhawan Space Centre',  description:'Batch of 36 OneWeb LEO broadband satellites.' },
  { id:'4', missionName:'Crew-10 ISS Rotation',  agency:'NASA / SpaceX',  rocket:'Falcon 9',         launchDate:daysFromNow(21),  status:'Scheduled', launchSite:'Cape Canaveral SFS, FL',      description:'Commercial crew rotation delivering 4 astronauts to ISS.' },
  { id:'5', missionName:'Tianzhou-8 Cargo',      agency:'CNSA',           rocket:'Long March 7',     launchDate:daysFromNow(-3),  status:'Success',   launchSite:'Wenchang Space Launch Site',  description:'Cargo resupply mission to China Space Station.' },
  { id:'6', missionName:'Ariane 6 VA263',        agency:'ArianeSpace',    rocket:'Ariane 62',        launchDate:daysFromNow(30),  status:'Delayed',   launchSite:'Guiana Space Centre, CSG',    description:'Dual GTO payload mission for commercial operators.' },
  { id:'7', missionName:'Northrop NG-22',        agency:'NASA / Northrop', rocket:'Antares 230+',    launchDate:daysFromNow(-10), status:'Success',   launchSite:'Wallops Flight Facility, VA', description:'22nd Cygnus ISS cargo mission, 3,700 kg supplies.' },
  { id:'8', missionName:'New Glenn Mission 3',   agency:'Blue Origin',    rocket:'New Glenn',        launchDate:daysFromNow(45),  status:'Scheduled', launchSite:'Cape Canaveral SLC-36',       description:"Third orbital flight of Blue Origin's heavy-lift rocket." },
];

export const SAMPLE_SATS: Satellite[] = [
  { id:'1',  name:'ISS (ZARYA)',   operator:'NASA / Roscosmos', orbitType:'LEO', altitudeKm:408,   launchDate:'1998-11-20', noradId:'25544', country:'International', inclination:51.64, period:92.91 },
  { id:'2',  name:'HST (Hubble)', operator:'NASA / STScI',     orbitType:'LEO', altitudeKm:537,   launchDate:'1990-04-24', noradId:'20580', country:'USA',           inclination:28.47, period:95.17 },
  { id:'3',  name:'Starlink-1007',operator:'SpaceX',           orbitType:'LEO', altitudeKm:550,   launchDate:'2019-11-11', noradId:'44713', country:'USA',           inclination:53.05, period:95.50 },
  { id:'4',  name:'Starlink-4256',operator:'SpaceX',           orbitType:'LEO', altitudeKm:550,   launchDate:'2024-02-15', noradId:'52289', country:'USA',           inclination:53.21, period:95.52 },
  { id:'5',  name:'GOES-18',      operator:'NOAA / NASA',      orbitType:'GEO', altitudeKm:35786, launchDate:'2022-03-01', noradId:'51850', country:'USA',           inclination:0.04,  period:1436.10 },
  { id:'6',  name:'GPS IIF-10',   operator:'US Space Force',   orbitType:'MEO', altitudeKm:20200, launchDate:'2015-10-31', noradId:'40730', country:'USA',           inclination:55.02, period:717.97 },
  { id:'7',  name:'Sentinel-1A',  operator:'ESA / Copernicus', orbitType:'LEO', altitudeKm:693,   launchDate:'2014-04-03', noradId:'39634', country:'Europe',        inclination:98.18, period:98.60 },
  { id:'8',  name:'Sentinel-2B',  operator:'ESA',              orbitType:'LEO', altitudeKm:786,   launchDate:'2017-03-07', noradId:'42063', country:'Europe',        inclination:98.57, period:100.60 },
  { id:'9',  name:'Tiangong (CSS)',operator:'CNSA',            orbitType:'LEO', altitudeKm:390,   launchDate:'2021-04-29', noradId:'48274', country:'China',         inclination:41.47, period:92.13 },
  { id:'10', name:'OneWeb-0512',  operator:'OneWeb / Eutelsat',orbitType:'LEO', altitudeKm:1200,  launchDate:'2023-09-14', noradId:'44932', country:'UK',            inclination:87.91, period:109.11 },
  { id:'11', name:'Galileo-26',   operator:'ESA / GSA',        orbitType:'MEO', altitudeKm:23222, launchDate:'2021-12-05', noradId:'49810', country:'Europe',        inclination:56.00, period:844.90 },
  { id:'12', name:'TERRA',        operator:'NASA',             orbitType:'LEO', altitudeKm:705,   launchDate:'1999-12-18', noradId:'25994', country:'USA',           inclination:98.20, period:98.88 },
];

// ── Store ────────────────────────────────────────────────────────────────────
interface Store {
  // auth
  fbUser: FBUser|null; profile: OrbitalProfile|null;
  authLoading: boolean; authError: string|null; isLoggedIn: boolean;
  // launches
  launches: Launch[]; launchesLoading: boolean;
  // satellites
  satelliteCount: number;
  // ISS
  issPos: ISSPosition|null; issLoading: boolean;
  // favorites
  favorites: FavoriteItem[];
  // settings
  launchAlerts: boolean;
  // actions
  initAuth(): void;
  signIn(email:string, password:string): Promise<void>;
  signUp(email:string, password:string, displayName:string): Promise<void>;
  signOut(): Promise<void>;
  resetPassword(email:string): Promise<void>;
  updateDisplayName(name:string): Promise<void>;
  clearAuthError(): void;
  fetchLaunches(): Promise<void>;
  fetchSatCount(): Promise<void>;
  fetchISS(): Promise<void>;
  listenFavs(uid:string): ()=>void;
  saveFav(launch:Launch): Promise<void>;
  removeFav(launchId:string): Promise<void>;
  isFav(launchId:string): boolean;
  setLaunchAlerts(v:boolean): void;
}

export const useStore = create<Store>((set, get) => ({
  fbUser: null, profile: null, authLoading: true, authError: null, isLoggedIn: false,
  launches: SAMPLE_LAUNCHES, launchesLoading: false,
  satelliteCount: 9900,
  issPos: null, issLoading: false,
  favorites: [],
  launchAlerts: true,

  initAuth() {
    AsyncStorage.getItem('launchAlerts').then(v => { if (v !== null) set({ launchAlerts: JSON.parse(v) }); });
    onAuthStateChanged(auth, async user => {
      if (user) {
        set({ fbUser: user, isLoggedIn: true, authLoading: false });
        const snap = await getDoc(doc(db, 'users', user.uid));
        if (snap.exists()) {
          const d = snap.data();
          set({ profile: { uid: user.uid, email: d.email??'', displayName: d.displayName??'Explorer', subscription: d.subscription??'free', trackedSats: d.trackedSats??[] }});
        }
      } else {
        set({ fbUser: null, isLoggedIn: false, authLoading: false, profile: null });
      }
    });
  },

  async signIn(email, password) {
    set({ authLoading: true, authError: null });
    try { await signInWithEmailAndPassword(auth, email, password); }
    catch(e:any) { set({ authError: friendlyErr(e), authLoading: false }); throw e; }
  },

  async signUp(email, password, displayName) {
    set({ authLoading: true, authError: null });
    try {
      const r = await createUserWithEmailAndPassword(auth, email, password);
      await updateProfile(r.user, { displayName });
      await setDoc(doc(db, 'users', r.user.uid), { uid: r.user.uid, email, displayName, subscription:'free', trackedSats:[], createdAt: serverTimestamp() });
    } catch(e:any) { set({ authError: friendlyErr(e), authLoading: false }); throw e; }
  },

  async signOut() { await fbSignOut(auth); set({ favorites: [] }); },

  async resetPassword(email) { await sendPasswordResetEmail(auth, email); },

  async updateDisplayName(name) {
    const { fbUser } = get();
    if (!fbUser) return;
    await updateProfile(fbUser, { displayName: name });
    await updateDoc(doc(db, 'users', fbUser.uid), { displayName: name });
    set(s => ({ profile: s.profile ? { ...s.profile, displayName: name } : null }));
  },

  clearAuthError() { set({ authError: null }); },

  async fetchLaunches() {
    set({ launchesLoading: true });
    try {
      const res = await fetch('https://ll.thespacedevs.com/2.2.0/launch/upcoming/?limit=20&ordering=net&format=json', { headers: { 'User-Agent': 'OrbitalAndroid/1.0' } });
      const data = await res.json();
      if (data.results?.length) {
        set({ launches: data.results.map((r:any) => ({
          id: r.id, missionName: r.name,
          agency: r.launch_service_provider?.abbrev ?? r.launch_service_provider?.name ?? 'Unknown',
          rocket: r.rocket?.configuration?.full_name ?? 'Unknown',
          launchDate: new Date(r.net ?? Date.now()),
          status: mapStatus(r.status?.abbrev),
          launchSite: r.pad?.name ?? r.pad?.location?.name ?? 'TBD',
          description: (r.mission?.description ?? '').substring(0, 200),
        })), launchesLoading: false });
        return;
      }
    } catch(_) {}
    set({ launchesLoading: false });
  },

  async fetchSatCount() {
    try {
      const res = await fetch('https://celestrak.org/pub/satcat.json?STATUS=A&OBJECT_TYPE=PAYLOAD');
      const data = await res.json();
      const n = data.filter((s:any) => s.OPS_STATUS==='+').length;
      if (n > 100) set({ satelliteCount: n });
    } catch(_) {}
  },

  async fetchISS() {
    set({ issLoading: true });
    try {
      const res = await fetch('https://api.wheretheiss.at/v1/satellites/25544');
      set({ issPos: await res.json(), issLoading: false });
    } catch(_) { set({ issLoading: false }); }
  },

  listenFavs(uid) {
    const q = collection(db, 'users', uid, 'favorites');
    return onSnapshot(q, snap => {
      set({ favorites: snap.docs.map(d => ({ id: d.id, ...d.data() } as FavoriteItem)) });
    });
  },

  async saveFav(launch) {
    const uid = get().fbUser?.uid; if (!uid) return;
    await setDoc(doc(db, 'users', uid, 'favorites', `launch_${launch.id}`), {
      type:'launch', refId: launch.id, name: launch.missionName, subtitle: launch.agency, savedAt: serverTimestamp(),
    });
  },

  async removeFav(launchId) {
    const uid = get().fbUser?.uid; if (!uid) return;
    await deleteDoc(doc(db, 'users', uid, 'favorites', `launch_${launchId}`));
  },

  isFav(launchId) { return get().favorites.some(f => f.id === `launch_${launchId}`); },

  setLaunchAlerts(v) { set({ launchAlerts: v }); AsyncStorage.setItem('launchAlerts', JSON.stringify(v)); },
}));

// ── helpers ──────────────────────────────────────────────────────────────────
function mapStatus(a = ''): LaunchStatus {
  if (a === 'Success') return 'Success';
  if (a === 'Failure' || a === 'Partial Failure') return 'Failure';
  if (a === 'Hold') return 'Delayed';
  return 'Scheduled';
}
function friendlyErr(e: any): string {
  const c = e?.code ?? '';
  if (c.includes('email-already-in-use')) return 'An account with this email already exists.';
  if (c.includes('weak-password'))        return 'Password must be at least 6 characters.';
  if (c.includes('invalid-email'))        return 'Please enter a valid email address.';
  if (c.includes('wrong-password') || c.includes('user-not-found')) return 'Incorrect email or password.';
  if (c.includes('network'))              return 'Check your internet connection.';
  if (c.includes('too-many-requests'))    return 'Too many attempts. Please wait.';
  return e?.message ?? 'Something went wrong.';
}

export function statusColor(s: LaunchStatus): string {
  switch(s) {
    case 'Scheduled': return '#00d4ff';
    case 'Success':   return '#34d399';
    case 'Failure':   return '#ef4444';
    case 'Delayed':   return '#f7d633';
  }
}
export function agencyFlag(agency: string): string {
  const a = agency.toLowerCase();
  if (a.includes('spacex')||a.includes('nasa')||a.includes('northrop')||a.includes('blue')) return '🇺🇸';
  if (a.includes('esa')||a.includes('ariane')) return '🇪🇺';
  if (a.includes('cnsa')||a.includes('china')) return '🇨🇳';
  if (a.includes('roscosmos')||a.includes('russia')) return '🇷🇺';
  if (a.includes('isro')) return '🇮🇳';
  if (a.includes('jaxa')) return '🇯🇵';
  return '🚀';
}
