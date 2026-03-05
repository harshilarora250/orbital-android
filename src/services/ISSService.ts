import { ISSPosition } from '../models';

type Listener = (pos: ISSPosition | null) => void;

class ISSService {
  private static _instance: ISSService;
  static shared = new ISSService();

  position: ISSPosition | null = null;
  isLoading = false;
  private listeners: Listener[] = [];
  private interval: ReturnType<typeof setInterval> | null = null;

  subscribe(fn: Listener) {
    this.listeners.push(fn);
    if (!this.interval) this.startTracking();
    return () => { this.listeners = this.listeners.filter(l => l !== fn); };
  }

  private notify() { this.listeners.forEach(l => l(this.position)); }

  async startTracking() {
    this.isLoading = true;
    await this.fetchPosition();
    this.isLoading = false;
    this.interval = setInterval(() => this.fetchPosition(), 5000);
  }

  async fetchPosition() {
    try {
      const r = await fetch('https://api.wheretheiss.at/v1/satellites/25544');
      const d = await r.json();
      this.position = {
        latitude: d.latitude, longitude: d.longitude,
        altitude: d.altitude, velocity: d.velocity,
        visibility: d.visibility, timestamp: d.timestamp,
      };
      this.notify();
    } catch { /* use last known */ }
  }

  get altitudeString() {
    return this.position ? `${this.position.altitude.toFixed(0)} km` : '—';
  }
  get speedString() {
    return this.position ? `${(this.position.velocity / 3600).toFixed(2)} km/s` : '—';
  }
}

export default ISSService.shared;
