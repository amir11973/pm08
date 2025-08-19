
import React, { useState, useContext, useEffect, useMemo, MouseEvent, ReactElement } from 'react';
import { LocalizationContext } from '../context';
import { User, Calendar, ActionItem, Project, TranslationKey, WorkStatus } from '../types';
import { getISODateString } from '../utils';

// This is the form for the "General Information" tab.
const ActionForm = ({ actionData, setActionData, users, calendars, projects, owningUnits }: {
    actionData: Partial<ActionItem>;
    setActionData: (data: Partial<ActionItem>) => void;
    users: User[];
    calendars: Calendar[];
    projects: Project[];
    owningUnits: string[];
}): ReactElement => {
    const { t } = useContext(LocalizationContext);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        if (name === 'responsibleUserId' || name === 'calendarId' || name === 'approverId' || name === 'projectId') {
            setActionData({ ...actionData, [name]: value ? parseInt(value, 10) : null });
        } else {
            setActionData({ ...actionData, [name]: value });
        }
    };
    
    const workStatusTranslations: Record<WorkStatus, TranslationKey> = { 'Planning': 'planning', 'In Progress': 'inProgress', 'On Hold': 'onHold', 'Completed': 'completed' };

    return (
        React.createElement("form", { className: "charter-form" },
            React.createElement("div", { className: "form-group" },
                React.createElement("label", { htmlFor: "title" }, t('actionTitle') + '*'),
                React.createElement("input", { type: "text", id: "title", name: "title", value: actionData.title || '', onChange: handleChange, required: true })
            ),
             React.createElement("div", { className: "form-group" },
                React.createElement("label", { htmlFor: "projectId" }, t('relatedProject')),
                React.createElement("select", { id: "projectId", name: "projectId", value: actionData.projectId || '', onChange: handleChange },
                    React.createElement("option", { value: "" }, t('none')),
                    projects.filter(p => p.approvalStatus === 'Approved').map(project => (
                        React.createElement("option", { key: project.id, value: project.id }, project.name)
                    ))
                )
            ),
            React.createElement("div", { className: "form-group" },
                React.createElement("label", { htmlFor: "responsibleUserId" }, t('responsiblePerson') + '*'),
                React.createElement("select", { id: "responsibleUserId", name: "responsibleUserId", value: actionData.responsibleUserId || '', onChange: handleChange, required: true },
                    React.createElement("option", { value: "" }, t('selectUser')),
                    users.map(user => (
                        React.createElement("option", { key: user.id, value: user.id }, user.username)
                    ))
                )
            ),
            React.createElement("div", { className: "form-group" },
                React.createElement("label", { htmlFor: "approverId" }, t('approver') + '*'),
                React.createElement("select", { id: "approverId", name: "approverId", value: actionData.approverId || '', onChange: handleChange, required: true },
                    React.createElement("option", { value: "" }, t('selectUser')),
                    users.map(user => (
                        React.createElement("option", { key: user.id, value: user.id }, user.username)
                    ))
                )
            ),
             React.createElement("div", { className: "form-group" },
                React.createElement("label", { htmlFor: "status" }, t('status')),
                React.createElement("select", { id: "status", name: "status", value: actionData.status || 'Planning', disabled: true },
                    Object.keys(workStatusTranslations).map(s => React.createElement("option", { key: s, value: s }, t(workStatusTranslations[s as WorkStatus])))
                )
            ),
            React.createElement("div", { className: "form-group" },
                React.createElement("label", { htmlFor: "calendarId" }, t('actionCalendar') + '*'),
                React.createElement("select", { id: "calendarId", name: "calendarId", value: actionData.calendarId || '', onChange: handleChange, required: true },
                    calendars.map(c => (
                        React.createElement("option", { key: c.id, value: c.id }, c.name)
                    ))
                )
            ),
            React.createElement("div", { className: "form-group" },
                React.createElement("label", { htmlFor: "owningUnit" }, t('owningUnit') + '*'),
                React.createElement("select", { id: "owningUnit", name: "owningUnit", value: actionData.owningUnit || '', onChange: handleChange, required: true },
                    React.createElement("option", { value: "" }, t('selectAUnit')),
                    owningUnits.map(unit => (
                        React.createElement("option", { key: unit, value: unit }, unit)
                    ))
                )
            ),
            React.createElement("div", { className: "form-group" },
                React.createElement("label", { htmlFor: "startDate" }, t('startDate') + '*'),
                React.createElement("input", { type: "date", id: "startDate", name: "startDate", value: actionData.startDate || '', onChange: handleChange, required: true })
            ),
            React.createElement("div", { className: "form-group" },
                React.createElement("label", { htmlFor: "endDate" }, t('endDate') + '*'),
                React.createElement("input", { type: "date", id: "endDate", name: "endDate", value: actionData.endDate || '', onChange: handleChange, required: true })
            ),
            React.createElement("div", { className: "form-group full-width" },
                React.createElement("label", { htmlFor: "description" }, t('actionDescription')),
                React.createElement("textarea", { id: "description", name: "description", value: actionData.description || '', onChange: handleChange, rows: 4 })
            )
        )
    );
};


export const ActionDefinitionPage = ({ onNavigate, onSaveAction, users, calendars, projects, existingAction, setInfoModal, owningUnits }: {
    onNavigate: (page: string, context?: any) => void;
    onSaveAction: (action: ActionItem) => void;
    users: User[];
    calendars: Calendar[];
    projects: Project[];
    existingAction?: ActionItem | null;
    setInfoModal: (modal: { title: string, message: string } | null) => void;
    owningUnits: string[];
}): ReactElement => {
    const { t, language } = useContext(LocalizationContext);
    const isEditing = !!existingAction;
    const [activeTab, setActiveTab] = useState('info');
    const [actionData, setActionData] = useState<Partial<ActionItem>>(
        existingAction || {
            title: '',
            description: '',
            responsibleUserId: null,
            approverId: null,
            status: 'Planning',
            calendarId: calendars.find(c => c.isDefault)?.id || 1,
            startDate: getISODateString(),
            endDate: '',
            owningUnit: '',
            projectId: undefined,
        }
    );

    useEffect(() => {
        if (existingAction) {
            setActionData(existingAction);
        }
    }, [existingAction]);

    const handleSave = (e: MouseEvent<HTMLButtonElement>) => {
        e.preventDefault();
        if (!actionData.title || !actionData.responsibleUserId || !actionData.approverId || !actionData.startDate || !actionData.endDate || !actionData.owningUnit) {
            setInfoModal({ title: t('error'), message: t('fillRequiredFields') });
            setActiveTab('info');
            return;
        }

        const finalActionData: ActionItem = {
            id: actionData.id || Date.now(),
            ...actionData,
        } as ActionItem;

        onSaveAction(finalActionData);
    };

    const actionTabs = [
        { id: 'info', name: t('generalInformation') },
        { id: 'history', name: t('latestActionsAndDocs') }
    ];

    const backIcon = language === 'fa' ? 'arrow_forward' : 'arrow_back';
    
    const renderTabContent = () => {
        switch(activeTab) {
            case 'info':
                return React.createElement(ActionForm, { actionData: actionData, setActionData: setActionData, users: users, calendars: calendars, projects: projects, owningUnits: owningUnits });
            case 'history':
                return React.createElement("div", { className: "placeholder-content" }, t('sectionUnderConstruction', { section: t('latestActionsAndDocs') }));
            default:
                return null;
        }
    }

    return (
        React.createElement("div", { className: "content-container" },
            React.createElement("div", { className: "page-header" },
                React.createElement("h2", null, isEditing ? t('edit') : t('defineAction')),
                React.createElement("button", { onClick: () => onNavigate('main'), className: "back-button" } as React.HTMLAttributes<HTMLButtonElement>,
                    React.createElement("span", { className: "material-symbols-outlined" }, backIcon),
                    t('backToMenu')
                )
            ),
            React.createElement("nav", { className: "tabs-nav" },
                actionTabs.map(tab => (
                    React.createElement("button", {
                        key: tab.id,
                        className: `tab-item ${activeTab === tab.id ? 'active' : ''}`,
                        onClick: () => setActiveTab(tab.id),
                        disabled: !isEditing && tab.id !== 'info',
                        title: !isEditing && tab.id !== 'info' ? t('saveActionDraft') : ''
                    } as React.HTMLAttributes<HTMLButtonElement>, tab.name)
                ))
            ),
            React.createElement("div", { className: "tab-content" },
                renderTabContent()
            ),
             React.createElement("div", { className: "project-details-footer" },
                 React.createElement("button", { onClick: (e) => handleSave(e), className: "save-btn" } as React.HTMLAttributes<HTMLButtonElement>,
                    isEditing ? t('update') : t('saveInformation')
                 )
            )
        )
    );
};