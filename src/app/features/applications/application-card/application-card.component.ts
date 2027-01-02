import { Component, Input, Output, EventEmitter, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Application, ApplicationStatus } from '../../../core/models/application.model';

@Component({
    selector: 'app-application-card',
    standalone: true,
    imports: [CommonModule, FormsModule],
    templateUrl: './application-card.component.html'
})
export class ApplicationCardComponent implements OnInit {
    @Input() application!: Application;
    @Output() statusChange = new EventEmitter<{ id: number; status: ApplicationStatus }>();
    @Output() notesChange = new EventEmitter<{ id: number; notes: string }>();
    @Output() delete = new EventEmitter<number>();

    currentStatus!: ApplicationStatus;
    currentNotes = '';

    ngOnInit(): void {
        this.currentStatus = this.application.status;
        this.currentNotes = this.application.notes || '';
    }

    get statusLabel(): string {
        const labels: Record<ApplicationStatus, string> = {
            en_attente: '⏳ En attente',
            accepte: '✅ Accepté',
            refuse: '❌ Refusé'
        };
        return labels[this.application.status];
    }

    get statusBadgeClass(): string {
        const classes: Record<ApplicationStatus, string> = {
            en_attente: 'badge-pending',
            accepte: 'badge-accepted',
            refuse: 'badge-refused'
        };
        return classes[this.application.status];
    }

    onStatusChange(): void {
        if (this.application.id !== undefined) {
            this.statusChange.emit({ id: this.application.id, status: this.currentStatus });
        }
    }

    onSaveNotes(): void {
        if (this.application.id !== undefined) {
            this.notesChange.emit({ id: this.application.id, notes: this.currentNotes });
        }
    }

    onDelete(): void {
        if (this.application.id !== undefined) this.delete.emit(this.application.id);
    }

    formatDate(dateStr: string): string {
        return new Date(dateStr).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' });
    }
}

