import { Routes } from '@angular/router';

export const APPLICATION_ROUTES: Routes = [
    {
        path: '',
        loadComponent: () => import('./applications-page/applications-page.component').then(m => m.ApplicationsPageComponent)
    }
];
