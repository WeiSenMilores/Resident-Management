export const colors = {
    primary: '#1F2937',    // Dark Gray/Black for main buttons/headers
    secondary: '#60A5FA',  // Blue for accents, links, active icons
    background: '#F9FAFB', // Light Gray background
    surface: '#ffffff',    // White for cards
    text: {
        primary: '#111827',
        secondary: '#6B7280',
        light: '#9CA3AF',
        inverse: '#ffffff',
    },
    border: '#E5E7EB',
    inputBorder: '#D1D5DB',
    error: {
        text: '#DC2626',
        background: '#FEE2E2',
        border: '#FECACA',
    },
    success: {
        text: '#059669',
        background: '#D1FAE5',
    },
    info: {
        text: '#3B82F6',
        background: '#DBEAFE',
    },
};

export const spacing = {
    xs: 4,
    s: 8,
    m: 12,
    l: 16,
    xl: 24,
    xxl: 32,
    xxxl: 48,
};

export const typography = {
    header: {
        fontSize: 24,
        fontWeight: 'bold',
        color: colors.text.primary,
    },
    title: {
        fontSize: 18,
        fontWeight: 'bold',
        color: colors.text.primary,
    },
    body: {
        fontSize: 16,
        color: colors.text.primary,
    },
    caption: {
        fontSize: 14,
        color: colors.text.secondary,
    },
    button: {
        fontSize: 16,
        fontWeight: 'bold',
        color: colors.text.inverse,
    },
};

export const shadows = {
    small: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 2,
        elevation: 2,
    },
};
