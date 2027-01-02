import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../../core/services/auth.service';
import { ApplicationService } from '../../../core/services/application.service';
import { Application, ApplicationStatus } from '../../../core/models/application.model';
import { ApplicationCardComponent } from '../application-card/application-card.component';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';

@Component({
    selector: 'app-applications-page',
    standalone: true,
    imports: [CommonModule, ApplicationCardComponent, LoadingSpinnerComponent],
    templateUrl: './applications-page.component.html'
})
export class ApplicationsPageComponent implements OnInit {
    applications: Application[] = [];
    loading = false;
    activeFilter: 'all' | ApplicationStatus = 'all';

    filters = [
        { label: 'Toutes', value: 'all' as const },
        { label: '⏳ En attente', value: 'en_attente' as const },
        { label: '✅ Acceptées', value: 'accepte' as const },
        { label: '❌ Refusées', value: 'refuse' as const }
    ];

    constructor(private authService: AuthService, private applicationService: ApplicationService) { }

    ngOnInit(): void {
        this.loadApplications();
    }

    loadApplications(): void {
        const user = this.authService.getCurrentUser();
        if (!user) return;
        this.loading = true;
        this.applicationService.getApplicationsByUser(user.id).subscribe({
            next: (apps) => { this.applications = apps; this.loading = false; },
            error: () => { this.loading = false; }
        });
    }

    get filteredApplications(): Application[] {
        if (this.activeFilter === 'all') return this.applications;
        return this.applications.filter(a => a.status === this.activeFilter);
    }

    getCount(filter: 'all' | ApplicationStatus): number {
        if (filter === 'all') return this.applications.length;
        return this.applications.filter(a => a.status === filter).length;
    }

    onStatusChange(event: { id: number; status: ApplicationStatus }): void {
        this.applicationService.updateApplication(event.id, { status: event.status }).subscribe({
            next: () => {
                const app = this.applications.find(a => a.id === event.id);
                if (app) app.status = event.status;
            }
        });
    }

    onNotesChange(event: { id: number; notes: string }): void {
        this.applicationService.updateApplication(event.id, { notes: event.notes }).subscribe();
    }

    onDelete(id: number): void {
        this.applicationService.deleteApplication(id).subscribe({
            next: () => { this.applications = this.applications.filter(a => a.id !== id); }
        });
    }
}

