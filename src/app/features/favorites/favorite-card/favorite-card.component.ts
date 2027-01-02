import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FavoriteOffer } from '../../../core/models/favorite.model';

@Component({
    selector: 'app-favorite-card',
    standalone: true,
    imports: [CommonModule],
    templateUrl: './favorite-card.component.html'
})
export class FavoriteCardComponent {
    @Input() favorite!: FavoriteOffer;
    @Output() remove = new EventEmitter<number>();

    onRemove(): void {
        if (this.favorite.id !== undefined) this.remove.emit(this.favorite.id);
    }

    formatDate(dateStr: string): string {
        return new Date(dateStr).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' });
    }
}

