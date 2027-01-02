import { Routes } from '@angular/router';

export const JOB_ROUTES: Routes = [
    {
        path: '',
        loadComponent: () => import('./job-search/job-search.component').then(m => m.JobSearchComponent)
    }
];
