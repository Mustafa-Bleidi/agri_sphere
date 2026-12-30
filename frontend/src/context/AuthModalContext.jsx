import React, { createContext, useContext, useMemo, useState } from 'react';

const AuthModalContext = createContext(null);

const CLOSED = { mode: null, defaultRole: 'farmer', email: '', notice: '' };

export function AuthModalProvider({ children }) {
    // mode is one of: null | 'login' | 'register' | 'reset'
    const [state, setState] = useState(CLOSED);

    const value = useMemo(
        () => ({
            ...state,
            openLogin: ({ email = '', notice = '' } = {}) => setState({ ...CLOSED, mode: 'login', email, notice }),
            openRegister: (role = 'farmer', email = '') => setState({ ...CLOSED, mode: 'register', defaultRole: role, email }),
            openReset: () => setState({ ...CLOSED, mode: 'reset' }),
            close: () => setState(CLOSED),
        }),
        [state]
    );

    return <AuthModalContext.Provider value={value}>{children}</AuthModalContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuthModal() {
    const context = useContext(AuthModalContext);

    if (!context) {
        throw new Error('useAuthModal must be used within an AuthModalProvider');
    }

    return context;
}
