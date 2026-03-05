import { Launch, sampleLaunches } from '../models';

type Listener = (launches: Launch[]) => void;

class LaunchService {
  private static _instance = new LaunchService();
  static get shared() { return this._instance; }

  launches: Launch[] = sampleLaunches;
  isLoading = false;
  private listeners: Listener[] = [];

  get upcoming() { return this.launches.filter(l => l.launchDate > new Date()).sort((a,b) => a.launchDate.getTime()-b.launchDate.getTime()); }
  get past() { return this.launches.filter(l => l.launchDate <= new Date()).sort((a,b) => b.launchDate.getTime()-a.launchDate.getTime()); }
  get nextLaunch() { return this.upcoming[0] || null; }

  subscribe(fn: Listener) {
    this.listeners.push(fn);
    fn(this.launches);
    this.fetchLaunches();
    return () => { this.listeners = this.listeners.filter(l => l !== fn); };
  }
  private notify() { this.listeners.forEach(l => l(this.launches)); }

  async fetchLaunches() {
    this.isLoading = true;
    try {
      const r = await fetch('https://ll.thespacedevs.com/2.2.0/launch/upcoming/?limit=20&format=json');
      const d = await r.json();
      if (d.results?.length) {
        const mapped: Launch[] = d.results.map((item: any) => ({
          id: item.id, missionName: item.name,
          agency: item.launch_service_provider?.name || 'Unknown',
          rocket: item.rocket?.configuration?.full_name || 'Unknown',
          launchDate: new Date(item.net),
          status: item.status?.abbrev?.toLowerCase() === 'success' ? 'success' :
                  item.status?.abbrev?.toLowerCase().includes('fail') ? 'failure' :
                  item.status?.abbrev?.toLowerCase().includes('hold') ? 'delayed' : 'scheduled',
          launchSite: item.pad?.location?.name || 'Unknown',
          description: item.mission?.description || '',
        }));
        this.launches = [...mapped, ...sampleLaunches.filter(s => s.launchDate < new Date())];
      }
    } catch { /* keep samples */ }
    this.isLoading = false;
    this.notify();
  }
}
export default LaunchService.shared;
