import React, { useMemo, useContext, ReactElement } from 'react';
import { motion } from 'framer-motion';
import { LocalizationContext } from '../context';

export const ProgressBar = ({ progress, variant, plannedProgress, showLabel = true, title }: { 
    progress: number, 
    variant?: 'planned' | 'actual' | string,
    plannedProgress?: number,
    showLabel?: boolean,
    title?: string
}): ReactElement => {
    const { t, language } = useContext(LocalizationContext);

    const showPlannedMarker = typeof plannedProgress === 'number';
    const clampedPlannedProgress = Math.min(100, Math.max(0, plannedProgress || 0));

    return (
        React.createElement("div", { className: "progress-bar-container", title: title },
            React.createElement(motion.div, { 
                className: `progress-bar-fill ${variant || ''}`, 
                initial: { width: '0%' },
                animate: { width: `${Math.max(0, Math.min(100, progress))}%` },
                transition: { duration: 0.8, ease: "easeInOut" }
            }),
            showPlannedMarker && React.createElement(motion.div, { 
                className: "planned-marker",
                initial: { [language === 'fa' ? 'right' : 'left']: '0%' },
                animate: { [language === 'fa' ? 'right' : 'left']: `${clampedPlannedProgress}%` },
                transition: { duration: 0.8, ease: "easeInOut" },
                title: `${t('programPercentage')}: ${Math.round(plannedProgress!)}%`
            }),
            showLabel && React.createElement("span", { className: "progress-bar-label" }, `${Math.round(progress)}%`)
        )
    );
};

export const PerformanceIndicator = ({ performance }: { performance: number }) => {
    const { t } = useContext(LocalizationContext);

    const { icon, colorClass, label } = useMemo(() => {
        if (performance >= 95) return { icon: 'trending_up', colorClass: 'performance-good', label: 'Good' };
        if (performance >= 80) return { icon: 'trending_flat', colorClass: 'performance-ok', label: 'OK' };
        return { icon: 'trending_down', colorClass: 'performance-bad', label: 'At Risk' };
    }, [performance]);

    return React.createElement(motion.div,
        {
            className: `performance-indicator ${colorClass}`,
            title: label,
            initial: { opacity: 0, scale: 0.8 },
            animate: { opacity: 1, scale: 1 },
            transition: { duration: 0.5 }
        },
        React.createElement("span", { className: "material-symbols-outlined" }, icon),
        React.createElement("span", null, `${Math.round(performance)}%`)
    );
};