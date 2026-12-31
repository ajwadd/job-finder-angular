import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map, switchMap, throwError, BehaviorSubject } from 'rxjs';
import { environment } from '../../../environments/environment';
import { AuthUser, User } from '../models/user.model';

@Injectable({ providedIn: 'root' })
export class AuthService {
    private readonly STORAGE_KEY = 'currentUser';
    private apiUrl = environment.jsonServerUrl;

    // Reactive auth state — emits every time the user logs in or out
    private currentUserSubject = new BehaviorSubject<AuthUser | null>(this.loadFromStorage());
    currentUser$ = this.currentUserSubject.asObservable();

    constructor(private http: HttpClient) { }

    private loadFromStorage(): AuthUser | null {
        const data = localStorage.getItem(this.STORAGE_KEY);
        return data ? JSON.parse(data) : null;
    }

    private setUser(user: AuthUser): void {
        localStorage.setItem(this.STORAGE_KEY, JSON.stringify(user));
        this.currentUserSubject.next(user);
    }

    private clearUser(): void {
        localStorage.removeItem(this.STORAGE_KEY);
        this.currentUserSubject.next(null);
    }

    register(user: User): Observable<User> {
        return this.http.get<User[]>(`${this.apiUrl}/users?email=${user.email}`).pipe(
            switchMap(existing => {
                if (existing.length > 0) {
                    return throwError(() => new Error('Un compte avec cet email existe déjà.'));
                }
                return this.http.post<User>(`${this.apiUrl}/users`, user);
            })
        );
    }

    login(email: string, password: string): Observable<AuthUser> {
        return this.http.get<User[]>(`${this.apiUrl}/users?email=${email}&password=${password}`).pipe(
            map(users => {
                if (users.length === 0) {
                    throw new Error('Email ou mot de passe incorrect.');
                }
                const { password: _, ...authUser } = users[0] as User & { id: number };
                const user: AuthUser = authUser as AuthUser;
                this.setUser(user);
                return user;
            })
        );
    }

    logout(): void {
        this.clearUser();
    }

    getCurrentUser(): AuthUser | null {
        return this.currentUserSubject.getValue();
    }

    isLoggedIn(): boolean {
        return !!this.getCurrentUser();
    }

    updateProfile(userId: number, updates: Partial<User>): Observable<User> {
        return this.http.patch<User>(`${this.apiUrl}/users/${userId}`, updates).pipe(
            map(user => {
                const { password: _, ...authUser } = user as User & { id: number };
                this.setUser(authUser as AuthUser);
                return user;
            })
        );
    }

    deleteAccount(userId: number): Observable<void> {
        return this.http.delete<void>(`${this.apiUrl}/users/${userId}`).pipe(
            map(() => { this.clearUser(); })
        );
    }
}
