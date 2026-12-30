import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';

export const routes: Routes = [
    { path: '', redirectTo: '/jobs', pathMatch: 'full' },
    {
        path: 'jobs',
        loadChildren: () => import('./features/jobs/jobs.routes').then(m => m.JOB_ROUTES)
    },
    {
        path: 'favorites',
        canActivate: [authGuard],
        loadChildren: () => import('./features/favorites/favorites.routes').then(m => m.FAVORITES_ROUTES)
    },
    {
        path: 'applications',
        canActivate: [authGuard],
        loadChildren: () => import('./features/applications/applications.routes').then(m => m.APPLICATION_ROUTES)
    },
    {
        path: 'auth',
        loadChildren: () => import('./features/auth/auth.routes').then(m => m.AUTH_ROUTES)
    },
    { path: '**', redirectTo: '/jobs' }
];
