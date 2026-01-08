import { StyleSheet, Platform } from 'react-native';
import { colors, spacing, typography, shadows } from './theme';

export const commonStyles = StyleSheet.create({
    // Containers
    container: {
        flex: 1,
        backgroundColor: colors.background,
    },
    centerContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: colors.background,
    },
    contentContainer: {
        paddingHorizontal: spacing.xl,
    },

    // Cards
    card: {
        backgroundColor: colors.surface,
        borderRadius: 16,
        padding: spacing.xl,
        marginBottom: spacing.l,
        ...shadows.small,
    },
    cardHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: spacing.l,
    },
    cardTitle: {
        ...typography.title,
        marginLeft: spacing.s,
    },

    // Inputs
    input: {
        borderBottomWidth: 1,
        borderBottomColor: colors.inputBorder,
        paddingVertical: spacing.m,
        fontSize: 16,
        color: colors.text.primary,
        marginBottom: spacing.xl,
    },

    // Buttons
    primaryButton: {
        backgroundColor: colors.primary,
        paddingVertical: spacing.l,
        borderRadius: 8,
        alignItems: 'center',
        marginBottom: spacing.xl,
    },
    primaryButtonText: {
        ...typography.button,
    },
    secondaryButton: {
        backgroundColor: colors.secondary,
        paddingVertical: spacing.m,
        borderRadius: 12,
        alignItems: 'center',
    },
    disabledButton: {
        backgroundColor: colors.text.light,
    },

    // Text
    headerText: {
        ...typography.header,
        marginBottom: spacing.s,
    },
    subHeaderText: {
        ...typography.body,
        color: colors.text.secondary,
        textAlign: 'center',
    },
    label: {
        ...typography.caption,
        marginBottom: spacing.xs,
    },
    value: {
        fontSize: 16,
        fontWeight: '600',
        color: colors.text.primary,
    },
    errorText: {
        fontSize: 14,
        color: colors.error.text,
    },

    // Layout
    row: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    rowBetween: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
});
