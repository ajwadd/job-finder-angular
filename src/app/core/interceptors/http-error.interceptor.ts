import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { catchError, throwError } from 'rxjs';

export const httpErrorInterceptor: HttpInterceptorFn = (req, next) => {
    return next(req).pipe(
        catchError((error: unknown) => {
            // Only transform actual HTTP errors, not locally-thrown errors (e.g. from map())
            if (error instanceof HttpErrorResponse) {
                let message = 'Une erreur est survenue.';
                if (error.status === 0) {
                    message = 'Impossible de contacter le serveur. Vérifiez votre connexion.';
                } else if (error.status === 404) {
                    message = 'Ressource introuvable.';
                } else if (error.status === 500) {
                    message = 'Erreur interne du serveur.';
                } else if ((error.error as { message?: string })?.message) {
                    message = (error.error as { message: string }).message;
                }
                return throwError(() => new Error(message));
            }
            // Pass through locally-thrown errors unchanged (e.g. "Email ou mot de passe incorrect")
            return throwError(() => error);
        })
    );
};
