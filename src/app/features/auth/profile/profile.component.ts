import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../../core/services/auth.service';
import { AuthUser } from '../../../core/models/user.model';

@Component({
    selector: 'app-profile',
    standalone: true,
    imports: [CommonModule, ReactiveFormsModule],
    templateUrl: './profile.component.html'
})
export class ProfileComponent implements OnInit {
    profileForm!: FormGroup;
    user: AuthUser | null = null;
    updating = false;
    updateSuccess = false;
    updateError = '';
    showDeleteConfirm = false;

    constructor(private fb: FormBuilder, private authService: AuthService, private router: Router) { }

    ngOnInit(): void {
        this.user = this.authService.getCurrentUser();
        this.profileForm = this.fb.group({
            firstName: [this.user?.firstName || '', [Validators.required, Validators.minLength(2)]],
            lastName: [this.user?.lastName || '', [Validators.required, Validators.minLength(2)]],
            email: [this.user?.email || '', [Validators.required, Validators.email]],
            password: ['', [Validators.minLength(6)]]
        });
    }

    get f() { return this.profileForm.controls; }

    onUpdate(): void {
        if (this.profileForm.invalid) { this.profileForm.markAllAsTouched(); return; }
        this.updating = true;
        this.updateSuccess = false;
        this.updateError = '';

        const updates: any = {
            firstName: this.f['firstName'].value,
            lastName: this.f['lastName'].value,
            email: this.f['email'].value
        };
        if (this.f['password'].value) {
            updates.password = this.f['password'].value;
        }

        this.authService.updateProfile(this.user!.id, updates).subscribe({
            next: () => {
                this.updating = false;
                this.updateSuccess = true;
                this.user = this.authService.getCurrentUser();
                this.profileForm.patchValue({ password: '' });
                setTimeout(() => this.updateSuccess = false, 3000);
            },
            error: (err) => {
                this.updating = false;
                this.updateError = err.message;
            }
        });
    }

    confirmDelete(): void {
        this.showDeleteConfirm = true;
    }

    deleteAccount(): void {
        this.authService.deleteAccount(this.user!.id).subscribe({
            next: () => this.router.navigate(['/jobs']),
            error: (err) => { this.updateError = err.message; this.showDeleteConfirm = false; }
        });
    }
}

