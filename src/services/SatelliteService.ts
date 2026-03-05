import { Satellite, sampleSatellites } from '../models';

type Listener = (sats: Satellite[], count: number) => void;

class SatelliteService {
  private static _instance = new SatelliteService();
  static get shared() { return this._instance; }

  satellites: Satellite[] = sampleSatellites;
  satelliteCount = 0;
  isLoading = false;
  private listeners: Listener[] = [];

  subscribe(fn: Listener) {
    this.listeners.push(fn);
    fn(this.satellites, this.satelliteCount);
    this.fetchData();
    return () => { this.listeners = this.listeners.filter(l => l !== fn); };
  }
  private notify() { this.listeners.forEach(l => l(this.satellites, this.satelliteCount)); }

  async fetchData() {
    this.isLoading = true;
    try {
      const r = await fetch('https://celestrak.org/pub/satcat.json');
      const d = await r.json();
      if (Array.isArray(d)) {
        this.satelliteCount = d.filter((s: any) => s.OPS_STATUS_CODE === '+').length;
        this.notify();
      }
    } catch { /* keep samples */ }
    this.isLoading = false;
  }
}
export default SatelliteService.shared;
