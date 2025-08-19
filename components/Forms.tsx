

import React, { useMemo, useContext, ChangeEvent, ReactElement } from 'react';
import { LocalizationContext } from '../context';
import { User, Project, Calendar, TranslationKey, WorkStatus } from '../types';

export const ProjectCharterForm = ({ projectData, setProjectData, users, calendars, owningUnits, projectStatuses }: { 
    projectData: Partial<Project>, 
    setProjectData: (data: Partial<Project>) => void, 
    users: User[], 
    calendars: any[], 
    owningUnits: string[],
    projectStatuses: string[]
}): ReactElement => {
    const { t } = useContext(LocalizationContext);
    const projectManagers = useMemo(() => 
        users.filter(u => u.role === 'Project Manager' || u.role === 'Admin'), 
        [users]
    );

    const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        if (name === 'projectManagerId' || name === 'calendarId') {
            setProjectData({ ...projectData, [name]: value ? parseInt(value, 10) : null });
        } else if (name === 'sprintCount') {
            setProjectData({ ...projectData, [name]: parseInt(value, 10) || 1 });
        } else if (name === 'cost') {
            const numericValue = parseInt(value.replace(/[^0-9]/g, ''), 10);
            setProjectData({ ...projectData, cost: isNaN(numericValue) ? undefined : numericValue });
        }
        else {
            setProjectData({ ...projectData, [name]: value });
        }
    };
    
    const formattedCost = useMemo(() => {
        if (projectData.cost === undefined || projectData.cost === null) return '';
        if (projectData.cost === 0) return '0';
        return new Intl.NumberFormat('en-US').format(projectData.cost);
    }, [projectData.cost]);

    const statusTranslations: Record<string, TranslationKey> = {
        'Planning': 'planning',
        'In Progress': 'inProgress',
        'On Hold': 'onHold',
        'Completed': 'completed'
    };

    return (
        React.createElement("form", { className: "charter-form" },
            React.createElement("div", { className: "form-group" },
                React.createElement("label", { htmlFor: "name" }, t('projectName') + '*'),
                React.createElement("input", { type: "text", id: "name", name: "name", value: projectData.name || '', onChange: handleChange, required: true })
            ),
            React.createElement("div", { className: "form-group" },
                React.createElement("label", { htmlFor: "projectManagerId" }, t('projectManager') + '*'),
                React.createElement("select", { id: "projectManagerId", name: "projectManagerId", value: projectData.projectManagerId || '', onChange: handleChange, required: true },
                    React.createElement("option", { value: "" }, t('selectAManager')),
                    projectManagers.map(pm => (
                        React.createElement("option", { key: pm.id, value: pm.id }, pm.username)
                    ))
                )
            ),
             React.createElement("div", { className: "form-group" },
                React.createElement("label", { htmlFor: "calendarId" }, t('projectCalendar') + '*'),
                React.createElement("select", { id: "calendarId", name: "calendarId", value: projectData.calendarId || '', onChange: handleChange, required: true },
                    calendars.map(c => (
                        React.createElement("option", { key: c.id, value: c.id }, c.name)
                    ))
                )
            ),
            React.createElement("div", { className: "form-group" },
                React.createElement("label", { htmlFor: "status" }, t('status') + '*'),
                React.createElement("select", { id: "status", name: "status", value: projectData.status || 'Planning', onChange: handleChange, required: true },
                    projectStatuses.map(statusKey => (
                         React.createElement("option", { key: statusKey, value: statusKey }, t(statusTranslations[statusKey] || statusKey as any))
                    ))
                )
            ),
            React.createElement("div", { className: "form-group" },
                React.createElement("label", { htmlFor: "startDate" }, t('startDate') + '*'),
                React.createElement("input", { type: "date", id: "startDate", name: "startDate", value: projectData.startDate || '', onChange: handleChange, required: true })
            ),
             React.createElement("div", { className: "form-group" },
                React.createElement("label", { htmlFor: "endDate" }, t('endDate') + '*'),
                React.createElement("input", { type: "date", id: "endDate", name: "endDate", value: projectData.endDate || '', onChange: handleChange, required: true })
            ),
            React.createElement("div", { className: "form-group" },
                React.createElement("label", { htmlFor: "owningUnit" }, t('owningUnit') + '*'),
                React.createElement("select", { id: "owningUnit", name: "owningUnit", value: projectData.owningUnit || '', onChange: handleChange, required: true },
                    React.createElement("option", { value: "" }, t('selectAUnit')),
                    owningUnits.map(unit => (
                        React.createElement("option", { key: unit, value: unit }, unit)
                    ))
                )
            ),
            projectData.type === 'agile' && React.createElement("div", { className: "form-group" },
                React.createElement("label", { htmlFor: "sprintCount" }, t('sprintCount') + '*'),
                React.createElement("input", { type: "number", id: "sprintCount", name: "sprintCount", value: projectData.sprintCount || 1, onChange: handleChange, required: true, min: "1" })
            ),
            React.createElement("div", { className: "form-group" },
                React.createElement("label", { htmlFor: "cost" }, t('cost')),
                React.createElement("input", { type: "text", id: "cost", name: "cost", value: formattedCost || '', onChange: handleChange, placeholder: "1,000,000", inputMode: "numeric" })
            ),
            React.createElement("div", { className: "form-group full-width" },
                React.createElement("label", { htmlFor: "goal" }, t('projectGoal')),
                React.createElement("textarea", { id: "goal", name: "goal", value: projectData.goal || '', onChange: handleChange })
            ),
             React.createElement("div", { className: "form-group full-width" },
                React.createElement("label", { htmlFor: "requirements" }, t('projectRequirements')),
                React.createElement("textarea", { id: "requirements", name: "requirements", value: projectData.requirements || '', onChange: handleChange })
            ),
            React.createElement("div", { className: "form-group full-width" },
                React.createElement("label", { htmlFor: "description" }, t('description')),
                React.createElement("textarea", { id: "description", name: "description", value: projectData.description || '', onChange: handleChange })
            )
        )
    );
};