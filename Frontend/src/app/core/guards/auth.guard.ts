import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

export const authGuard: CanActivateFn = (route, state) => {
    const authService = inject(AuthService);
    const router = inject(Router);

    if (authService.isLoggedIn()) {
        // Check if route has roles and if user has one of them (look at parent if child doesn't define roles)
        const expectedRoles = (route.data['roles'] || route.parent?.data?.['roles']) as Array<number>;
        if (expectedRoles) {
            const user = authService.currentUserValue;
            if (user && expectedRoles.includes(user.role)) {
                return true;
            }
            router.navigate(['/']);
            return false;
        }
        return true;
    }

    router.navigate(['/login'], { queryParams: { returnUrl: state.url } });
    return false;
};
