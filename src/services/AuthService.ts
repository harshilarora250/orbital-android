import AsyncStorage from '@react-native-async-storage/async-storage';

export interface AuthUser {
  uid: string;
  email: string;
  displayName: string;
}

type AuthListener = (user: AuthUser | null) => void;

class AuthService {
  private static _instance = new AuthService();
  static get shared() { return this._instance; }

  currentUser: AuthUser | null = null;
  isLoading = true;
  private listeners: AuthListener[] = [];

  async init() {
    try {
      const raw = await AsyncStorage.getItem('auth_user');
      if (raw) this.currentUser = JSON.parse(raw);
    } catch {}
    this.isLoading = false;
    this.notify();
  }

  subscribe(fn: AuthListener) {
    this.listeners.push(fn);
    fn(this.currentUser);
    return () => { this.listeners = this.listeners.filter(l => l !== fn); };
  }

  private notify() { this.listeners.forEach(l => l(this.currentUser)); }

  private async persist(user: AuthUser | null) {
    if (user) await AsyncStorage.setItem('auth_user', JSON.stringify(user));
    else await AsyncStorage.removeItem('auth_user');
  }

  async signUp(email: string, password: string, displayName: string): Promise<void> {
    // Simulate network call — replace with Firebase when GoogleService-Info/google-services.json is added
    await new Promise(r => setTimeout(r, 900));
    if (!email.includes('@')) throw new Error('Invalid email address');
    if (password.length < 6) throw new Error('Password must be at least 6 characters');
    if (!displayName.trim()) throw new Error('Display name is required');
    const user: AuthUser = {
      uid: `user_${Date.now()}`,
      email: email.trim().toLowerCase(),
      displayName: displayName.trim(),
    };
    this.currentUser = user;
    await this.persist(user);
    this.notify();
  }

  async signIn(email: string, password: string): Promise<void> {
    await new Promise(r => setTimeout(r, 800));
    if (!email.includes('@')) throw new Error('Invalid email address');
    if (password.length < 1) throw new Error('Password is required');
    // In production this would verify against Firebase
    const user: AuthUser = {
      uid: `user_${email.replace(/[^a-z]/gi, '')}`,
      email: email.trim().toLowerCase(),
      displayName: email.split('@')[0],
    };
    this.currentUser = user;
    await this.persist(user);
    this.notify();
  }

  async signOut(): Promise<void> {
    this.currentUser = null;
    await this.persist(null);
    this.notify();
  }

  async resetPassword(email: string): Promise<void> {
    await new Promise(r => setTimeout(r, 700));
    if (!email.includes('@')) throw new Error('Invalid email address');
    // In production: Firebase sendPasswordResetEmail
  }

  getInitials(): string {
    if (!this.currentUser) return '??';
    return this.currentUser.displayName
      .split(' ').map((w: string) => w[0]).join('').toUpperCase().slice(0, 2);
  }
}

export default AuthService.shared;
