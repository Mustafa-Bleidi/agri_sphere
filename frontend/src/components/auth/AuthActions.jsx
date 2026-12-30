import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { useAuthModal } from '../../context/AuthModalContext';
import { DASHBOARD_PATHS } from '../../utils/roles';
import { Button } from '../ui';

/**
 * Sign up and log in for visitors, a dashboard link for signed-in users.
 * `role` preselects the account type in the sign-up form.
 */
function AuthActions({ role = 'farmer', size, block, onDark = false, signUpLabel = 'Sign up', onAction }) {
    const { isAuthenticated, role: userRole } = useAuth();
    const { openLogin, openRegister } = useAuthModal();
    const primary = onDark ? 'accent' : 'primary';

    if (isAuthenticated && DASHBOARD_PATHS[userRole]) {
        return (
            <Button to={DASHBOARD_PATHS[userRole]} variant={primary} size={size} block={block} onClick={onAction}>
                Go to dashboard
            </Button>
        );
    }

    const run = (open) => () => {
        onAction?.();
        open();
    };

    return (
        <>
            <Button variant={primary} size={size} block={block} onClick={run(() => openRegister(role))}>{signUpLabel}</Button>
            <Button variant={onDark ? 'ghost' : 'secondary'} size={size} block={block} onClick={run(openLogin)}>Log in</Button>
        </>
    );
}

export default AuthActions;
