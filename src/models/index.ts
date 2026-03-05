export type SubscriptionStatus = 'free' | 'pro';
export interface User { id: string; email: string; displayName: string; subscriptionStatus: SubscriptionStatus; trackedSatelliteIds: string[]; }
export const placeholderUser: User = { id: 'user_001', email: 'explorer@orbital.app', displayName: 'Space Explorer', subscriptionStatus: 'free', trackedSatelliteIds: ['25544','20580'] };
export type OrbitType = 'LEO' | 'MEO' | 'GEO';
export interface Satellite { id: string; name: string; operator: string; orbitType: OrbitType; altitudeKm: number; launchDate: string; noradId: string; country: string; inclination: number; period: number; }
export const sampleSatellites: Satellite[] = [
  { id:'1', name:'ISS (ZARYA)',    operator:'NASA / Roscosmos',  orbitType:'LEO', altitudeKm:408,   launchDate:'1998-11-20', noradId:'25544', country:'International', inclination:51.64, period:92.91 },
  { id:'2', name:'HST (Hubble)',   operator:'NASA / STScI',      orbitType:'LEO', altitudeKm:537,   launchDate:'1990-04-24', noradId:'20580', country:'USA',           inclination:28.47, period:95.17 },
  { id:'3', name:'Starlink-1007',  operator:'SpaceX',            orbitType:'LEO', altitudeKm:550,   launchDate:'2019-11-11', noradId:'44713', country:'USA',           inclination:53.05, period:95.50 },
  { id:'4', name:'Starlink-4256',  operator:'SpaceX',            orbitType:'LEO', altitudeKm:550,   launchDate:'2024-02-15', noradId:'52289', country:'USA',           inclination:53.21, period:95.52 },
  { id:'5', name:'GOES-18',        operator:'NOAA / NASA',       orbitType:'GEO', altitudeKm:35786, launchDate:'2022-03-01', noradId:'51850', country:'USA',           inclination:0.04,  period:1436.10 },
  { id:'6', name:'GPS IIF-10',     operator:'US Space Force',    orbitType:'MEO', altitudeKm:20200, launchDate:'2015-10-31', noradId:'40730', country:'USA',           inclination:55.02, period:717.97 },
  { id:'7', name:'Sentinel-1A',    operator:'ESA / Copernicus',  orbitType:'LEO', altitudeKm:693,   launchDate:'2014-04-03', noradId:'39634', country:'Europe',        inclination:98.18, period:98.60 },
  { id:'8', name:'Sentinel-2B',    operator:'ESA',               orbitType:'LEO', altitudeKm:786,   launchDate:'2017-03-07', noradId:'42063', country:'Europe',        inclination:98.57, period:100.60 },
  { id:'9', name:'Tiangong (CSS)', operator:'CNSA',              orbitType:'LEO', altitudeKm:390,   launchDate:'2021-04-29', noradId:'48274', country:'China',         inclination:41.47, period:92.13 },
  { id:'10',name:'OneWeb-0512',    operator:'OneWeb / Eutelsat', orbitType:'LEO', altitudeKm:1200,  launchDate:'2023-09-14', noradId:'44932', country:'UK',            inclination:87.91, period:109.11 },
  { id:'11',name:'Galileo-26',     operator:'ESA / GSA',         orbitType:'MEO', altitudeKm:23222, launchDate:'2021-12-05', noradId:'49810', country:'Europe',        inclination:56.00, period:844.90 },
  { id:'12',name:'TERRA',          operator:'NASA',              orbitType:'LEO', altitudeKm:705,   launchDate:'1999-12-18', noradId:'25994', country:'USA',           inclination:98.20, period:98.88 },
];
export type LaunchStatus = 'scheduled' | 'success' | 'failure' | 'delayed';
export interface Launch { id: string; missionName: string; agency: string; rocket: string; launchDate: Date; status: LaunchStatus; launchSite: string; description: string; }
const now = new Date();
const addDays = (d: number) => new Date(now.getTime() + d*86400000);
export const sampleLaunches: Launch[] = [
  { id:'1', missionName:'Starlink Group 7-9',   agency:'SpaceX',         rocket:'Falcon 9 Block 5', launchDate:addDays(2),  status:'scheduled', launchSite:'Kennedy Space Center, FL',    description:'Batch of 23 Starlink v2 Mini satellites to 53 LEO shell.' },
  { id:'2', missionName:'Artemis III Crew',      agency:'NASA',           rocket:'SLS Block 1B',     launchDate:addDays(15), status:'scheduled', launchSite:'Kennedy Space Center, FL',    description:'First crewed Artemis lunar surface mission.' },
  { id:'3', missionName:'OneWeb Launch 22',      agency:'ISRO',           rocket:'GSLV Mk III',      launchDate:addDays(7),  status:'scheduled', launchSite:'Satish Dhawan Space Centre',  description:'Batch of 36 OneWeb LEO broadband satellites.' },
  { id:'4', missionName:'Crew-10 ISS Rotation', agency:'NASA / SpaceX',  rocket:'Falcon 9',         launchDate:addDays(21), status:'scheduled', launchSite:'Cape Canaveral SFS, FL',      description:'Commercial crew rotation delivering 4 astronauts to ISS.' },
  { id:'5', missionName:'Tianzhou-8 Cargo',     agency:'CNSA',           rocket:'Long March 7',     launchDate:addDays(-3), status:'success',   launchSite:'Wenchang Space Launch Site',  description:'Cargo resupply mission to China Space Station.' },
  { id:'6', missionName:'Ariane 6 VA263',       agency:'ArianeSpace',    rocket:'Ariane 62',        launchDate:addDays(30), status:'delayed',   launchSite:'Guiana Space Centre, CSG',    description:'Dual GTO payload mission for commercial operators.' },
  { id:'7', missionName:'Northrop NG-22',       agency:'NASA / Northrop', rocket:'Antares 230+',    launchDate:addDays(-10),status:'success',   launchSite:'Wallops Flight Facility, VA', description:'22nd Cygnus ISS cargo mission, 3,700 kg supplies.' },
  { id:'8', missionName:'New Glenn Mission 3',  agency:'Blue Origin',    rocket:'New Glenn',        launchDate:addDays(45), status:'scheduled', launchSite:'Cape Canaveral SLC-36',       description:'Third orbital flight of Blue Origins heavy-lift rocket.' },
];
export const launchStatusColor: Record<LaunchStatus, string> = { scheduled:'#00d4ff', success:'#34d399', failure:'#ef4444', delayed:'#ffd633' };
export interface ISSPosition { latitude: number; longitude: number; altitude: number; velocity: number; visibility: string; timestamp: number; }
export interface FavoriteItem { id: string; type: 'launch'|'satellite'; refId: string; name: string; subtitle: string; savedAt: Date; }
