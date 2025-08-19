

import React, { useState, useMemo, useEffect, useContext, useCallback, ChangeEvent, FormEvent, ReactElement, Fragment, useRef, MouseEvent } from 'react';
import { motion, MotionProps, AnimatePresence } from 'framer-motion';
import { LocalizationContext } from '../context';
import { 
    User, Project, ProjectRisk, ProjectStatusUpdate, ProjectDocument, ProjectActivity, KanbanTask, 
    EnrichedTask, ProgressUpdate, ProgressUpdateStatus, UserRole, ProjectType, TranslationKey, 
    KanbanStatus, TaskPriority, ActionItem, WorkStatus, SpecificHoliday, Calendar, EnrichedProject, EnrichedKanbanTask,
    ScheduleSnapshot
} from '../types';
import { getISODateString, formatDate, toJalali, enrichProjectWithProgress, calculateScheduleTreeAndProgress } from '../utils';
import { ProgressBar, PerformanceIndicator } from './Indicators';

export const InfoModal = ({ title, message, onClose }: { title: string, message: string, onClose: () => void }): ReactElement => {
    const { t } = useContext(LocalizationContext);
    return (
        React.createElement("div", { className: "modal-overlay", onClick: () => onClose() },
            React.createElement("div", { className: "modal-content", onClick: (e: MouseEvent<HTMLDivElement>) => e.stopPropagation(), style: { maxWidth: '500px' } },
                React.createElement("div", { className: "modal-header" },
                    React.createElement("h3", null, title),
                    React.createElement("button", { onClick: onClose, className: "modal-close-button" }, React.createElement("span", { className: "material-symbols-outlined" }, "close"))
                ),
                React.createElement("div", { className: "modal-body" },
                    React.createElement("p", null, message)
                ),
                React.createElement("div", { className: "modal-footer" },
                    React.createElement("button", { onClick: onClose, className: "action-button" }, t('close'))
                )
            )
        )
    );
};

export const ApprovalCommentModal = ({ title, onSave, onClose }: { title: string, onSave: (comment: string) => void, onClose: () => void }): ReactElement => {
    const { t } = useContext(LocalizationContext);
    const [comment, setComment] = useState('');

    const handleSave = () => {
        onSave(comment);
    };

    return (
        React.createElement("div", { className: "modal-overlay", onClick: () => onClose() },
            React.createElement("div", { className: "modal-content", onClick: (e: MouseEvent<HTMLDivElement>) => e.stopPropagation(), style: { maxWidth: '500px' } },
                React.createElement("div", { className: "modal-header" },
                    React.createElement("h3", null, title),
                    React.createElement("button", { onClick: onClose, className: "modal-close-button" }, React.createElement("span", { className: "material-symbols-outlined" }, "close"))
                ),
                React.createElement("div", { className: "modal-body" },
                    React.createElement("div", { className: "form-group" },
                        React.createElement("label", { htmlFor: "review-comment" }, t('reason')),
                        React.createElement("textarea", {
                            id: "review-comment",
                            value: comment,
                            onChange: (e: ChangeEvent<HTMLTextAreaElement>) => setComment(e.target.value),
                            rows: 4,
                            autoFocus: true
                        })
                    )
                ),
                React.createElement("div", { className: "modal-footer" },
                    React.createElement("button", { onClick: handleSave, className: "action-button" }, t('save')),
                    React.createElement("button", { onClick: onClose, className: "cancel-btn" }, t('cancel'))
                )
            )
        )
    );
};

export const ActivityDetailsModal = ({ activity, allActivities, onSave, onClose }: {
    activity: ProjectActivity;
    allActivities: ProjectActivity[];
    onSave: (activity: ProjectActivity) => void;
    onClose: () => void;
}) => {
    const { t } = useContext(LocalizationContext);
    const [formData, setFormData] = useState<ProjectActivity>(activity);

    useEffect(() => {
        setFormData(activity);
    }, [activity]);

    const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value, type } = e.target;
        const isNumeric = type === 'number';
        setFormData(prev => ({
            ...prev,
            [name]: isNumeric ? (value ? parseFloat(value) : 0) : value
        }));
    };
    
    const handlePrereqChange = (e: ChangeEvent<HTMLSelectElement>) => {
        setFormData(prev => ({...prev, prerequisiteId: e.target.value || null }));
    }

    const handleSave = (e: FormEvent) => {
        e.preventDefault();
        onSave(formData);
    };
    
    const getAncestorIds = useCallback((taskId: string, activities: ProjectActivity[]): Set<string> => {
        const ancestorIds = new Set<string>();
        const activityMap = new Map(activities.map(a => [a.id, a]));
        let currentId: string | null | undefined = taskId;

        while (currentId) {
            const currentActivity = activityMap.get(currentId);
            currentId = currentActivity?.parentId;
            if (currentId) {
                ancestorIds.add(currentId);
            }
        }
        return ancestorIds;
    }, []);

    const availablePrerequisites = useMemo(() => {
         const ancestorIds = getAncestorIds(activity.id, allActivities);
         return allActivities.filter(p => p.id !== activity.id && !ancestorIds.has(p.id));
    }, [activity, allActivities, getAncestorIds]);

    const calculatedDelay = useMemo(() => {
        if (!activity.endDate || (activity.actualProgress || 0) >= 100) return `0 ${t('days')}`;
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const endDate = new Date(activity.endDate);
        endDate.setHours(0, 0, 0, 0);

        if (today <= endDate) return `0 ${t('days')}`;

        const diffTime = today.getTime() - endDate.getTime();
        const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
        return `${diffDays} ${t('days')}`;
    }, [activity.endDate, activity.actualProgress, t]);

    return (
        React.createElement("div", { className: "modal-overlay", onClick: () => onClose() },
            React.createElement("div", { className: "modal-content", onClick: (e: MouseEvent<HTMLDivElement>) => e.stopPropagation() },
                React.createElement("form", { onSubmit: handleSave },
                    React.createElement("div", { className: "modal-header" },
                        React.createElement("h3", null, t('activityDetails') + `: ${activity.name}`),
                        React.createElement("button", { type: "button", onClick: onClose, className: "modal-close-button" }, React.createElement("span", { className: "material-symbols-outlined" }, "close"))
                    ),
                    React.createElement("div", { className: "modal-body" },
                        React.createElement("div", { className: "user-form" },
                            React.createElement("div", { className: "form-group" },
                                React.createElement("label", { htmlFor: "cost" }, t('cost')),
                                React.createElement("input", { type: "number", id: "cost", name: "cost", value: formData.cost || '', onChange: handleChange, disabled: activity.isParent })
                            ),
                            React.createElement("div", { className: "form-group" },
                                React.createElement("label", { htmlFor: "manHour" }, t('manHour')),
                                React.createElement("input", { type: "number", id: "manHour", name: "manHour", value: formData.manHour || '', onChange: handleChange, disabled: activity.isParent })
                            ),
                            React.createElement("div", { className: "form-group" },
                                React.createElement("label", { htmlFor: "importance" }, t('importance')),
                                React.createElement("select", { id: "importance", name: "importance", value: formData.importance || 'Medium', onChange: handleChange, disabled: activity.isParent },
                                    React.createElement("option", { value: "Low" }, t('low')),
                                    React.createElement("option", { value: "Medium" }, t('medium')),
                                    React.createElement("option", { value: "High" }, t('high'))
                                )
                            ),
                            React.createElement("div", { className: "form-group" },
                                React.createElement("label", { htmlFor: "complexity" }, t('complexity')),
                                React.createElement("select", { id: "complexity", name: "complexity", value: formData.complexity || 'Medium', onChange: handleChange, disabled: activity.isParent },
                                    React.createElement("option", { value: "Low" }, t('low')),
                                    React.createElement("option", { value: "Medium" }, t('medium')),
                                    React.createElement("option", { value: "High" }, t('high'))
                                )
                            ),
                             React.createElement("div", { className: "form-group" },
                                React.createElement("label", { htmlFor: "prerequisiteId" }, t('prerequisites')),
                                React.createElement("select", { id: "prerequisiteId", value: formData.prerequisiteId || '', onChange: handlePrereqChange, disabled: activity.isParent },
                                    React.createElement("option", { value: "" }, t('none')),
                                    availablePrerequisites.map(p => React.createElement("option", { key: p.id, value: p.id }, `${p.wbsCode} - ${p.name}`))
                                )
                            ),
                            React.createElement("div", { className: "form-group" },
                                React.createElement("label", { htmlFor: "prerequisiteType" }, t('prerequisiteType')),
                                React.createElement("select", { id: "prerequisiteType", name: "prerequisiteType", value: formData.prerequisiteType || 'FS', onChange: handleChange, disabled: !formData.prerequisiteId || activity.isParent },
                                    React.createElement("option", { value: "FS" }, t('finishToStart')),
                                    React.createElement("option", { value: "SS" }, t('startToStart')),
                                    React.createElement("option", { value: "FF" }, t('finishToFinish')),
                                    React.createElement("option", { value: "SF" }, t('startToFinish'))
                                )
                            ),
                            React.createElement("div", { className: "form-group" },
                                React.createElement("label", { htmlFor: "lag" }, t('lag')),
                                React.createElement("input", { type: "number", id: "lag", name: "lag", value: formData.lag || 0, onChange: handleChange, disabled: !formData.prerequisiteId || activity.isParent })
                            ),
                            React.createElement("div", { className: "form-group" },
                                React.createElement("label", { htmlFor: "wbsCode" }, t('wbsCode')),
                                React.createElement("input", { type: "text", id: "wbsCode", value: activity.wbsCode || '', readOnly: true, className: "readonly-field" })
                            ),
                            React.createElement("div", { className: "form-group" },
                                React.createElement("label", { htmlFor: "calculatedDelay" }, t('scheduleDelay')),
                                React.createElement("input", { type: "text", id: "calculatedDelay", value: calculatedDelay, readOnly: true, className: "readonly-field" })
                            ),
                            React.createElement("div", { className: "form-group full-width form-group-horizontal" },
                                React.createElement("p", null, React.createElement("strong", null, t('totalFloat') + ": "), `${activity.totalFloat || 0} ${t('days')}`),
                                React.createElement("p", null, React.createElement("strong", null, t('freeFloat') + ": "), `${activity.freeFloat || 0} ${t('days')}`),
                                React.createElement("p", null, React.createElement("strong", null, t('critical') + ": "), 
                                    React.createElement("span", { className: `critical-status-badge ${activity.isCritical ? 'is-critical' : 'not-critical'}` },
                                        activity.isCritical ? t('isCriticalText') : t('isNotCriticalText')
                                    )
                                )
                            )
                        )
                    ),
                    React.createElement("div", { className: "modal-footer" },
                        !activity.isParent && React.createElement("button", { type: "submit", className: "save-btn" }, t('save')),
                        React.createElement("button", { type: "button", onClick: onClose, className: "cancel-btn" }, t('cancel'))
                    )
                )
            )
        )
    );
};


export const TaskSubmissionModal = ({ task, progress, onSave, onClose }: {
    task: EnrichedTask | null;
    progress: number;
    onSave: (submissionComment: string, documentName?: string) => void;
    onClose: () => void;
}): ReactElement | null => {
    const { t } = useContext(LocalizationContext);
    const [comment, setComment] = useState('');
    const [fileName, setFileName] = useState('');

    if (!task) return null;
    
    const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files.length > 0) {
            setFileName(e.target.files[0].name);
        } else {
            setFileName('');
        }
    };

    const handleSave = () => {
        onSave(comment, fileName || undefined);
    };

    return (
        React.createElement("div", { className: "modal-overlay", onClick: () => onClose() },
            React.createElement("div", { className: "modal-content", onClick: (e: MouseEvent<HTMLDivElement>) => e.stopPropagation(), style: { maxWidth: '600px' } },
                React.createElement("div", { className: "modal-header" },
                    React.createElement("h3", null, t('submitTaskProgress')),
                    React.createElement("button", { onClick: onClose, className: "modal-close-button" }, React.createElement("span", { className: "material-symbols-outlined" }, "close"))
                ),
                React.createElement("div", { className: "modal-body" },
                    React.createElement("p", null, React.createElement("strong", null, `${t('activityDescription')}:`), ` ${task.name}`),
                    React.createElement("p", null, React.createElement("strong", null, `${t('submittedProgress')}:`), ` ${progress}%`),
                    React.createElement("div", { className: "form-group", style: { marginTop: '1rem' } },
                        React.createElement("label", { htmlFor: "submission-comment" }, t('submissionComment')),
                        React.createElement("textarea", { id: "submission-comment", value: comment, onChange: (e: ChangeEvent<HTMLTextAreaElement>) => setComment(e.target.value), rows: 4 })
                    ),
                    React.createElement("div", { className: "form-group" },
                        React.createElement("label", { htmlFor: "submission-file" }, t('attachFile')),
                        React.createElement("input", { type: "file", id: "submission-file", onChange: handleFileChange })
                    )
                ),
                React.createElement("div", { className: "modal-footer" },
                    React.createElement("button", { onClick: handleSave, className: "save-btn" }, t('submitForApproval')),
                    React.createElement("button", { onClick: onClose, className: "cancel-btn" }, t('cancel'))
                )
            )
        )
    );
};

export const ActivityHistoryModal = ({ activityId, projectId, users, progressUpdates, onClose }: {
    activityId: string;
    projectId: number;
    users: User[];
    progressUpdates: ProgressUpdate[];
    onClose: () => void;
}): ReactElement => {
    const { t, language } = useContext(LocalizationContext);
    const history = useMemo(() =>
        progressUpdates.filter(up => up.activityId === activityId && up.projectId === projectId).sort((a,b) => new Date(b.submissionDate).getTime() - new Date(a.submissionDate).getTime())
    , [progressUpdates, activityId, projectId]);

    const statusTranslations: Record<ProgressUpdateStatus, TranslationKey> = {
        'Pending Approval': 'pendingApproval',
        'Approved': 'approved',
        'Rejected': 'rejected'
    };

    return (
        React.createElement("div", { className: "modal-overlay", onClick: () => onClose() },
            React.createElement("div", { className: "modal-content", onClick: (e: MouseEvent<HTMLDivElement>) => e.stopPropagation(), style: { maxWidth: '900px' } },
                React.createElement("div", { className: "modal-header" },
                    React.createElement("h3", null, t('activityHistory')),
                    React.createElement("button", { onClick: onClose, className: "modal-close-button" }, React.createElement("span", { className: "material-symbols-outlined" }, "close"))
                ),
                React.createElement("div", { className: "modal-body" },
                    history.length === 0 ? (
                        React.createElement("p", null, t('noHistoryFound'))
                    ) : (
                        React.createElement("div", { className: "table-responsive" },
                            React.createElement("table", { className: "users-table" },
                                React.createElement("thead", null,
                                    React.createElement("tr", null,
                                        React.createElement("th", null, t('submissionDate')),
                                        React.createElement("th", null, t('submitter')),
                                        React.createElement("th", null, t('submittedProgress')),
                                        React.createElement("th", null, t('submitterComment')),
                                        React.createElement("th", null, t('file')),
                                        React.createElement("th", null, t('status')),
                                        React.createElement("th", null, t('reviewerComment'))
                                    )
                                ),
                                React.createElement("tbody", null,
                                    history.map(item => {
                                        const submitter = users.find(u => u.id === item.submittedBy);
                                        return (
                                            React.createElement("tr", { key: item.id },
                                                React.createElement("td", null, formatDate(item.submissionDate, language)),
                                                React.createElement("td", null, submitter?.username || 'N/A'),
                                                React.createElement("td", null, `${item.submittedProgress}%`),
                                                React.createElement("td", null, item.submissionComment || '-'),
                                                React.createElement("td", null,
                                                    item.documentName ? (
                                                        React.createElement("button", { className: "link-button", onClick: () => alert(`${t('viewFile')}: ${item.documentName}`) }, item.documentName)
                                                    ) : (
                                                        t('noFileAttached')
                                                    )
                                                ),
                                                React.createElement("td", null,
                                                    `${t(statusTranslations[item.status])}${item.reviewDate ? ` on ${formatDate(item.reviewDate, language)}` : ''}`
                                                ),
                                                React.createElement("td", null, item.reviewComment || '-')
                                            )
                                        )
                                    })
                                )
                            )
                        )
                    )
                )
            )
        )
    );
};

export const KanbanHistoryModal = ({ taskId, projectId, users, progressUpdates, onClose, projects }: {
    taskId: number;
    projectId: number;
    users: User[];
    projects: Project[];
    progressUpdates: ProgressUpdate[];
    onClose: () => void;
}): ReactElement => {
    const { t, language } = useContext(LocalizationContext);
    
    const task = useMemo(() => 
        projects.find(p => p.id === projectId)?.kanbanTasks?.find(t => t.id === taskId)
    , [projects, projectId, taskId]);

    const history = useMemo(() =>
        progressUpdates.filter(up => up.taskId === taskId && up.projectId === projectId).sort((a,b) => new Date(b.submissionDate).getTime() - new Date(a.submissionDate).getTime())
    , [progressUpdates, taskId, projectId]);

    const statusTranslations: Record<ProgressUpdateStatus, TranslationKey> = {
        'Pending Approval': 'pendingApproval',
        'Approved': 'approved',
        'Rejected': 'rejected'
    };
    
    const kanbanStatusTranslations: Record<KanbanStatus, TranslationKey> = { 
        'To-Do': 'toDo', 'Doing': 'doing', 'Done': 'done' 
    };

    return (
        React.createElement("div", { className: "modal-overlay", onClick: () => onClose() },
            React.createElement("div", { className: "modal-content", onClick: (e: MouseEvent<HTMLDivElement>) => e.stopPropagation(), style: { maxWidth: '900px' } },
                React.createElement("div", { className: "modal-header" },
                    React.createElement("h3", null, `${t('activityHistory')}: ${task?.description || history.find(h => h.submittedTask)?.submittedTask?.description || ''}`),
                    React.createElement("button", { onClick: onClose, className: "modal-close-button" }, React.createElement("span", { className: "material-symbols-outlined" }, "close"))
                ),
                React.createElement("div", { className: "modal-body" },
                    history.length === 0 ? (
                        React.createElement("p", null, t('noHistoryFound'))
                    ) : (
                        React.createElement("div", { className: "table-responsive" },
                            React.createElement("table", { className: "users-table" },
                                React.createElement("thead", null,
                                    React.createElement("tr", null,
                                        React.createElement("th", null, t('submissionDate')),
                                        React.createElement("th", null, t('submitter')),
                                        React.createElement("th", null, t('description')),
                                        React.createElement("th", null, t('submitterComment')),
                                        React.createElement("th", null, t('status')),
                                        React.createElement("th", null, t('reviewerComment'))
                                    )
                                ),
                                React.createElement("tbody", null,
                                    history.map(item => {
                                        const submitter = users.find(u => u.id === item.submittedBy);
                                        const updateDescription = item.submittedTask 
                                            ? `${t('createKanbanActivity')}: "${item.submittedTask.description}"`
                                            : item.submittedStatus ? `${t('statusChange')}: ${t(kanbanStatusTranslations[item.currentStatus as KanbanStatus])} -> ${t(kanbanStatusTranslations[item.submittedStatus as KanbanStatus])}` : t('update');

                                        return (
                                            React.createElement("tr", { key: item.id },
                                                React.createElement("td", null, formatDate(item.submissionDate, language)),
                                                React.createElement("td", null, submitter?.username || 'N/A'),
                                                React.createElement("td", null, updateDescription),
                                                React.createElement("td", null, item.submissionComment || '-'),
                                                React.createElement("td", null,
                                                    `${t(statusTranslations[item.status])}${item.reviewDate ? ` ${t('onDate')} ${formatDate(item.reviewDate, language)}` : ''}`
                                                ),
                                                React.createElement("td", null, item.reviewComment || '-')
                                            )
                                        )
                                    })
                                )
                            )
                        )
                    )
                )
            )
        )
    );
};

export const ProjectHistoryModal = ({ project, onClose }: {
    project: Project;
    onClose: () => void;
}): ReactElement => {
    const { t, language } = useContext(LocalizationContext);
    const history = useMemo(() =>
        (project.approvalHistory || []).sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    , [project.approvalHistory]);
    
    const actionTranslations = {
        Submitted: t('submittedProgress'),
        Approved: t('approved'),
        Rejected: t('rejected'),
    };

    return (
        React.createElement("div", { className: "modal-overlay", onClick: () => onClose() },
            React.createElement("div", { className: "modal-content", onClick: (e: MouseEvent<HTMLDivElement>) => e.stopPropagation(), style: { maxWidth: '800px' } },
                React.createElement("div", { className: "modal-header" },
                    React.createElement("h3", null, `${t('projectHistory')}: ${project.name}`),
                    React.createElement("button", { onClick: onClose, className: "modal-close-button" }, React.createElement("span", { className: "material-symbols-outlined" }, "close"))
                ),
                React.createElement("div", { className: "modal-body" },
                     history.length === 0 ? (
                        React.createElement("p", null, t('noHistoryFound'))
                    ) : (
                        React.createElement("div", { className: "table-responsive" },
                            React.createElement("table", { className: "users-table" },
                                React.createElement("thead", null,
                                    React.createElement("tr", null,
                                        React.createElement("th", null, t('decisionDate')),
                                        React.createElement("th", null, t('decision')),
                                        React.createElement("th", null, t('madeBy')),
                                        React.createElement("th", null, t('description'))
                                    )
                                ),
                                React.createElement("tbody", null,
                                    history.map((item, index) => (
                                        React.createElement("tr", { key: index },
                                            React.createElement("td", null, formatDate(item.date, language)),
                                            React.createElement("td", null, actionTranslations[item.action as keyof typeof actionTranslations]),
                                            React.createElement("td", null, item.actor),
                                            React.createElement("td", null, item.comment || '-')
                                        )
                                    ))
                                )
                            )
                        )
                    )
                )
            )
        )
    );
};

export const UserEditModal = ({ user, isOpen, onClose, onSave }: {
  user: User | null;
  isOpen: boolean;
  onClose: () => void;
  onSave: (user: User) => void;
}): ReactElement | null => {
  const { t } = useContext(LocalizationContext);
  const [formData, setFormData] = useState<Partial<User>>({});

  useEffect(() => {
    if (user) {
      // Don't pre-fill password field for security
      const { password, ...userData } = user;
      setFormData(userData);
    }
  }, [user]);

  if (!isOpen || !user) return null;

  const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const dataToSave: User = { ...user, ...formData };
    // If password field is empty string, it means user doesn't want to change it.
    // The original password is not in formData, so we delete the empty `password` key
    // to avoid overwriting the existing one with an empty string.
    if (!formData.password) {
      delete dataToSave.password;
    }
    onSave(dataToSave);
  };
  
  const roleTranslations: Record<UserRole, TranslationKey> = {
      Admin: 'admin',
      'Project Manager': 'projectManagerRole',
      'Project Team': 'projectTeamRole'
  };

  return (
    React.createElement("div", { className: "modal-overlay", onClick: () => onClose() },
      React.createElement("div", { className: "modal-content", onClick: (e: MouseEvent<HTMLDivElement>) => e.stopPropagation() },
        React.createElement("div", { className: "modal-header" },
          React.createElement("h3", null, t('editUser')),
          React.createElement("button", { onClick: onClose, className: "modal-close-button" }, React.createElement("span", { className: "material-symbols-outlined" }, "close"))
        ),
        React.createElement("div", { className: "modal-body" },
          React.createElement("form", { onSubmit: handleSubmit, className: "user-edit-form" },
            React.createElement("div", { className: "form-group" },
              React.createElement("label", { htmlFor: "edit-username" }, t('username') + '*'),
              React.createElement("input", { type: "text", id: "edit-username", name: "username", value: formData.username || '', onChange: handleChange, required: true })
            ),
            React.createElement("div", { className: "form-group" },
              React.createElement("label", { htmlFor: "edit-password" }, t('password')),
              React.createElement("input", { type: "password", id: "edit-password", name: "password", value: formData.password || '', onChange: handleChange, placeholder: t('passwordHint') })
            ),
            React.createElement("div", { className: "form-group" },
              React.createElement("label", { htmlFor: "edit-role" }, t('role')),
              React.createElement("select", { id: "edit-role", name: "role", value: formData.role || '', onChange: handleChange },
                React.createElement("option", { value: "Admin" }, t('admin')),
                React.createElement("option", { value: "Project Manager" }, t('projectManagerRole')),
                React.createElement("option", { value: "Project Team" }, t('projectTeamRole'))
              )
            ),
            React.createElement("div", { className: "form-actions" },
              React.createElement("button", { type: "submit", className: "save-btn" }, t('update')),
              React.createElement("button", { type: "button", onClick: onClose, className: "cancel-btn" }, t('cancel'))
            )
          )
        )
      )
    )
  );
};

export const KanbanTaskModal = ({ isOpen, onClose, onSave, task, teamMembers, sprintCount }: {
    isOpen: boolean;
    onClose: () => void;
    onSave: (task: KanbanTask) => void;
    task: Partial<KanbanTask> | null;
    teamMembers: User[];
    sprintCount: number;
}) => {
    const { t } = useContext(LocalizationContext);
    const [formData, setFormData] = useState<Partial<KanbanTask>>({});

    useEffect(() => {
        if (task) {
            setFormData({
                ...task,
                dueDate: task.dueDate || getISODateString()
            });
        }
    }, [task]);

    if (!isOpen || !task) return null;

    const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        if (name === 'assignedToId' || name === 'sprintNumber') {
            setFormData(prev => ({ ...prev, [name]: value ? parseInt(value) : undefined }));
        } else {
            setFormData(prev => ({ ...prev, [name]: value }));
        }
    };

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        onSave(formData as KanbanTask);
    };

    const isEditing = !!task.id;
    const taskPriorityTranslations: Record<TaskPriority, TranslationKey> = { Low: 'low', Medium: 'medium', High: 'high' };

    return (
        React.createElement("div", { className: "modal-overlay", onClick: () => onClose() },
            React.createElement("div", { className: "modal-content", onClick: (e: MouseEvent<HTMLDivElement>) => e.stopPropagation() },
                React.createElement("form", { onSubmit: handleSubmit },
                    React.createElement("div", { className: "modal-header" },
                        React.createElement("h3", null, isEditing ? t('editKanbanActivity') : t('createKanbanActivity')),
                        React.createElement("button", { type: "button", onClick: onClose, className: "modal-close-button" }, React.createElement("span", { className: "material-symbols-outlined" }, "close"))
                    ),
                    React.createElement("div", { className: "modal-body" },
                        React.createElement("div", { className: "form-group" },
                            React.createElement("label", { htmlFor: "kanban-desc" }, t('kanbanDesc') + '*'),
                            React.createElement("textarea", { id: "kanban-desc", name: "description", value: formData.description || '', onChange: handleChange, required: true, rows: 3 })
                        ),
                        React.createElement("div", { className: "form-group" },
                            React.createElement("label", { htmlFor: "kanban-due" }, t('dueDate')),
                            React.createElement("input", { type: "date", id: "kanban-due", name: "dueDate", value: formData.dueDate || '', onChange: handleChange })
                        ),
                        React.createElement("div", { className: "form-group" },
                            React.createElement("label", { htmlFor: "kanban-priority" }, t('importance')),
                            React.createElement("select", { id: "kanban-priority", name: "priority", value: formData.priority || 'Medium', onChange: handleChange },
                                Object.keys(taskPriorityTranslations).map(p => React.createElement("option", { key: p, value: p }, t(taskPriorityTranslations[p as TaskPriority])))
                            )
                        ),
                        React.createElement("div", { className: "form-group" },
                            React.createElement("label", { htmlFor: "kanban-sprint" }, t('sprintNumber')),
                            React.createElement("input", { type: "number", id: "kanban-sprint", name: "sprintNumber", value: formData.sprintNumber || '', onChange: handleChange, min: "1", max: sprintCount })
                        ),
                        React.createElement("div", { className: "form-group" },
                            React.createElement("label", { htmlFor: "kanban-assigned" }, t('assignedTo')),
                            React.createElement("select", { id: "kanban-assigned", name: "assignedToId", value: formData.assignedToId || '', onChange: handleChange },
                                React.createElement("option", { value: "" }, t('unassigned')),
                                teamMembers.map(m => React.createElement("option", { key: m.id, value: m.id }, m.username))
                            )
                        )
                    ),
                    React.createElement("div", { className: "modal-footer" },
                        React.createElement("button", { type: "submit", className: "save-btn" }, t('saveTask')),
                        React.createElement("button", { type: "button", onClick: onClose, className: "cancel-btn" }, t('cancel'))
                    )
                )
            )
        )
    );
};

export const RiskModal = ({ isOpen, onClose, onSave, risk, isEditing }: {
    isOpen: boolean;
    onClose: () => void;
    onSave: (risk: ProjectRisk | Omit<ProjectRisk, 'id'>) => void;
    risk: ProjectRisk | Omit<ProjectRisk, 'id'> | null;
    isEditing: boolean;
}): ReactElement | null => {
    const { t } = useContext(LocalizationContext);
    const [formData, setFormData] = useState<Partial<ProjectRisk>>({});

    useEffect(() => {
        if (isOpen) {
            setFormData(risk || {
                description: '',
                probability: 'Low',
                impact: 'Low',
                responsePlan: '',
                assignedTo: ''
            });
        }
    }, [risk, isOpen]);

    if (!isOpen) return null;

    const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData(prev => prev ? { ...prev, [name]: value } : null);
    };

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        if (formData.description && formData.responsePlan && formData.assignedTo) {
            onSave(formData as (ProjectRisk | Omit<ProjectRisk, 'id'>));
        } else {
            alert(t('fillRiskFields'));
        }
    };

    const probabilityOptions: ProjectRisk['probability'][] = ['Low', 'Medium', 'High'];
    const impactOptions: ProjectRisk['impact'][] = ['Low', 'Medium', 'High'];
    const levelTranslations: Record<ProjectRisk['probability'], string> = { Low: t('low'), Medium: t('medium'), High: t('high') };

    return (
        React.createElement("div", { className: "modal-overlay", onClick: onClose },
            React.createElement("div", { className: "modal-content", onClick: (e: MouseEvent<HTMLDivElement>) => e.stopPropagation() },
                React.createElement("form", { onSubmit: handleSubmit },
                    React.createElement("div", { className: "modal-header" },
                        React.createElement("h3", null, isEditing ? t('editRisk') : t('addNewRisk')),
                        React.createElement("button", { type: "button", onClick: onClose, className: "modal-close-button" }, React.createElement("span", { className: "material-symbols-outlined" }, "close"))
                    ),
                    React.createElement("div", { className: "modal-body" },
                        React.createElement("div", { className: "form-group" },
                            React.createElement("label", { htmlFor: "risk-desc" }, t('riskDescription')),
                            React.createElement("textarea", { id: "risk-desc", name: "description", value: formData.description || '', onChange: handleChange, required: true, rows: 3 })
                        ),
                        React.createElement("div", { className: "form-group" },
                            React.createElement("label", { htmlFor: "risk-prob" }, t('probability')),
                            React.createElement("select", { id: "risk-prob", name: "probability", value: formData.probability, onChange: handleChange },
                                probabilityOptions.map(p => React.createElement("option", { key: p, value: p }, levelTranslations[p]))
                            )
                        ),
                        React.createElement("div", { className: "form-group" },
                            React.createElement("label", { htmlFor: "risk-impact" }, t('impact')),
                            React.createElement("select", { id: "risk-impact", name: "impact", value: formData.impact, onChange: handleChange },
                                impactOptions.map(i => React.createElement("option", { key: i, value: i }, levelTranslations[i]))
                            )
                        ),
                        React.createElement("div", { className: "form-group" },
                            React.createElement("label", { htmlFor: "risk-response" }, t('responsePlan')),
                            React.createElement("input", { type: "text", id: "risk-response", name: "responsePlan", value: formData.responsePlan || '', onChange: handleChange, required: true })
                        ),
                        React.createElement("div", { className: "form-group" },
                            React.createElement("label", { htmlFor: "risk-assigned" }, t('assignedTo')),
                            React.createElement("input", { type: "text", id: "risk-assigned", name: "assignedTo", value: formData.assignedTo || '', onChange: handleChange, required: true })
                        )
                    ),
                    React.createElement("div", { className: "modal-footer" },
                        React.createElement("button", { type: "submit", className: "save-btn" }, isEditing ? t('updateRisk') : t('addRisk')),
                        React.createElement("button", { type: "button", onClick: onClose, className: "cancel-btn" }, t('cancel'))
                    )
                )
            )
        )
    );
};

export const StatusUpdateModal = ({ isOpen, onClose, onSave, statusUpdate }: {
    isOpen: boolean;
    onClose: () => void;
    onSave: (description: string) => void;
    statusUpdate: Partial<ProjectStatusUpdate> | null;
}): ReactElement | null => {
    const { t } = useContext(LocalizationContext);
    const [description, setDescription] = useState('');

    useEffect(() => {
        if (isOpen) {
            setDescription(statusUpdate?.description || '');
        }
    }, [statusUpdate, isOpen]);

    if (!isOpen) return null;

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        onSave(description);
    };

    const isEditing = !!statusUpdate?.id;

    return (
        React.createElement("div", { className: "modal-overlay", onClick: onClose },
            React.createElement("div", { className: "modal-content", onClick: (e: MouseEvent<HTMLDivElement>) => e.stopPropagation() },
                React.createElement("form", { onSubmit: handleSubmit },
                    React.createElement("div", { className: "modal-header" },
                        React.createElement("h3", null, isEditing ? t('updateStatus') : t('addStatus')),
                        React.createElement("button", { type: "button", onClick: onClose, className: "modal-close-button" }, React.createElement("span", { className: "material-symbols-outlined" }, "close"))
                    ),
                    React.createElement("div", { className: "modal-body" },
                        React.createElement("div", { className: "form-group" },
                            React.createElement("label", { htmlFor: "status-desc" }, t('enterNewStatus')),
                            React.createElement("textarea", { id: "status-desc", value: description, onChange: (e: ChangeEvent<HTMLTextAreaElement>) => setDescription(e.target.value), required: true, rows: 4, autoFocus: true })
                        )
                    ),
                    React.createElement("div", { className: "modal-footer" },
                        React.createElement("button", { type: "submit", className: "save-btn" }, isEditing ? t('updateStatus') : t('addStatus')),
                        React.createElement("button", { type: "button", onClick: onClose, className: "cancel-btn" }, t('cancel'))
                    )
                )
            )
        )
    );
};

export const DocumentModal = ({ isOpen, onClose, onSave }: {
    isOpen: boolean;
    onClose: () => void;
    onSave: (doc: Omit<ProjectDocument, 'id'>) => void;
}): ReactElement | null => {
    const { t } = useContext(LocalizationContext);
    const [description, setDescription] = useState('');
    const [type, setType] = useState<ProjectDocument['type']>('Report');
    const [file, setFile] = useState<File | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        if (isOpen) {
            setDescription('');
            setType('Report');
            setFile(null);
            if (fileInputRef.current) {
                fileInputRef.current.value = '';
            }
        }
    }, [isOpen]);

    if (!isOpen) return null;

    const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files.length > 0) {
            setFile(e.target.files[0]);
        }
    };

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        if (file && description) {
            onSave({
                name: file.name,
                description,
                type,
            });
        } else {
            alert(t('selectFileAndDesc'));
        }
    };
    
    const docTypeTranslations: Record<ProjectDocument['type'], TranslationKey> = {
        Report: 'report',
        Letter: 'letter',
        'Meeting Minutes': 'meetingMinutes',
        Other: 'other'
    };

    return (
        React.createElement("div", { className: "modal-overlay", onClick: onClose },
            React.createElement("div", { className: "modal-content", onClick: (e: MouseEvent<HTMLDivElement>) => e.stopPropagation() },
                React.createElement("form", { onSubmit: handleSubmit },
                    React.createElement("div", { className: "modal-header" },
                        React.createElement("h3", null, t('addDocument')),
                        React.createElement("button", { type: "button", onClick: onClose, className: "modal-close-button" }, React.createElement("span", { className: "material-symbols-outlined" }, "close"))
                    ),
                    React.createElement("div", { className: "modal-body" },
                        React.createElement("div", { className: "form-group" },
                            React.createElement("label", { htmlFor: "doc-desc" }, t('docDescription') + '*'),
                            React.createElement("input", { type: "text", id: "doc-desc", value: description, onChange: (e: ChangeEvent<HTMLInputElement>) => setDescription(e.target.value), required: true })
                        ),
                        React.createElement("div", { className: "form-group" },
                            React.createElement("label", { htmlFor: "doc-type" }, t('docType')),
                            React.createElement("select", { id: "doc-type", value: type, onChange: (e: ChangeEvent<HTMLSelectElement>) => setType(e.target.value as any) },
                                Object.keys(docTypeTranslations).map(key => React.createElement("option", { key: key, value: key }, t(docTypeTranslations[key as ProjectDocument['type']])))
                            )
                        ),
                        React.createElement("div", { className: "form-group" },
                            React.createElement("label", { htmlFor: "doc-file" }, t('docFile') + '*'),
                            React.createElement("input", { type: "file", id: "doc-file", onChange: handleFileChange, required: true, ref: fileInputRef })
                        )
                    ),
                    React.createElement("div", { className: "modal-footer" },
                        React.createElement("button", { type: "submit", className: "save-btn" }, t('addDocument')),
                        React.createElement("button", { type: "button", onClick: onClose, className: "cancel-btn" }, t('cancel'))
                    )
                )
            )
        )
    );
};

export const ActionHistoryModal = ({ actionId, users, progressUpdates, actions, onClose }: {
    actionId: number;
    users: User[];
    progressUpdates: ProgressUpdate[];
    actions: ActionItem[];
    onClose: () => void;
}): ReactElement => {
    const { t, language } = useContext(LocalizationContext);
    const action = useMemo(() => actions.find(a => a.id === actionId), [actions, actionId]);
    const history = useMemo(() =>
        progressUpdates.filter(up => up.actionId === actionId).sort((a,b) => new Date(b.submissionDate).getTime() - new Date(a.submissionDate).getTime())
    , [progressUpdates, actionId]);

    const statusTranslations: Record<ProgressUpdateStatus, TranslationKey> = {
        'Pending Approval': 'pendingApproval',
        'Approved': 'approved',
        'Rejected': 'rejected'
    };
    
    const workStatusTranslations: Record<WorkStatus, TranslationKey> = { 
        'Planning': 'planning', 
        'In Progress': 'inProgress', 
        'On Hold': 'onHold', 
        'Completed': 'completed' 
    };

    return (
        React.createElement("div", { className: "modal-overlay", onClick: () => onClose() },
            React.createElement("div", { className: "modal-content", onClick: (e: MouseEvent<HTMLDivElement>) => e.stopPropagation(), style: { maxWidth: '900px' } },
                React.createElement("div", { className: "modal-header" },
                    React.createElement("h3", null, `${t('activityHistory')}: ${action?.title || ''}`),
                    React.createElement("button", { onClick: onClose, className: "modal-close-button" }, React.createElement("span", { className: "material-symbols-outlined" }, "close"))
                ),
                React.createElement("div", { className: "modal-body" },
                    history.length === 0 ? (
                        React.createElement("p", null, t('noHistoryFound'))
                    ) : (
                        React.createElement("div", { className: "table-responsive" },
                            React.createElement("table", { className: "users-table" },
                                React.createElement("thead", null,
                                    React.createElement("tr", null,
                                        React.createElement("th", null, t('submissionDate')),
                                        React.createElement("th", null, t('submitter')),
                                        React.createElement("th", null, t('description')),
                                        React.createElement("th", null, t('submitterComment')),
                                        React.createElement("th", null, t('status')),
                                        React.createElement("th", null, t('reviewerComment'))
                                    )
                                ),
                                React.createElement("tbody", null,
                                    history.map(item => {
                                        const submitter = users.find(u => u.id === item.submittedBy);
                                        const updateDescription = `${t('statusChange')}: ${t(workStatusTranslations[item.currentStatus as WorkStatus])} -> ${t(workStatusTranslations[item.submittedStatus as WorkStatus])}`;

                                        return (
                                            React.createElement("tr", { key: item.id },
                                                React.createElement("td", null, formatDate(item.submissionDate, language)),
                                                React.createElement("td", null, submitter?.username || 'N/A'),
                                                React.createElement("td", null, updateDescription),
                                                React.createElement("td", null, item.submissionComment || '-'),
                                                React.createElement("td", null,
                                                    `${t(statusTranslations[item.status])}${item.reviewDate ? ` ${t('onDate')} ${formatDate(item.reviewDate, language)}` : ''}`
                                                ),
                                                React.createElement("td", null, item.reviewComment || '-')
                                            )
                                        )
                                    })
                                )
                            )
                        )
                    )
                )
            )
        )
    );
};

export const ProjectListModal = ({ provinceName, projects, users, onClose, onNavigate, fromPage }: {
    provinceName: string;
    projects: EnrichedProject[];
    users: User[];
    onClose: () => void;
    onNavigate: (page: string, context: any) => void;
    fromPage: string;
}): ReactElement => {
    const { t, language } = useContext(LocalizationContext);
    
    const workStatusTranslations: Record<WorkStatus, TranslationKey> = {
        'Planning': 'planning', 'In Progress': 'inProgress', 'On Hold': 'onHold', 'Completed': 'completed'
    };

    return (
        React.createElement("div", { className: "modal-overlay", onClick: onClose },
            React.createElement("div", { className: "modal-content project-list-modal", onClick: (e: MouseEvent<HTMLDivElement>) => e.stopPropagation(), style: { maxWidth: '80vw', maxHeight: '80vh' } },
                React.createElement("div", { className: "modal-header" },
                    React.createElement("h3", null, `${t('projects')} in ${provinceName}`),
                    React.createElement("button", { onClick: onClose, className: "modal-close-button" }, React.createElement("span", { className: "material-symbols-outlined" }, "close"))
                ),
                React.createElement("div", { className: "modal-body" },
                    React.createElement("div", { className: "table-responsive" },
                        React.createElement("table", { className: "users-table" },
                            React.createElement("thead", null,
                                React.createElement("tr", null,
                                    React.createElement("th", null, t('projectName')),
                                    React.createElement("th", null, t('startDate')),
                                    React.createElement("th", null, t('endDate')),
                                    React.createElement("th", null, t('projectManager')),
                                    React.createElement("th", null, t('status')),
                                    React.createElement("th", null, t('actions'))
                                )
                            ),
                            React.createElement("tbody", null,
                                projects.map(p => {
                                    const manager = users.find(u => u.id === p.projectManagerId);
                                    return (
                                        React.createElement("tr", { key: p.id },
                                            React.createElement("td", null, p.name),
                                            React.createElement("td", null, formatDate(p.startDate, language)),
                                            React.createElement("td", null, formatDate(p.endDate, language)),
                                            React.createElement("td", null, manager?.username || 'N/A'),
                                            React.createElement("td", null, React.createElement("span", { className: `project-status-badge status-${p.status.toLowerCase().replace(/ /g, '-')}` }, t(workStatusTranslations[p.status]))),
                                            React.createElement("td", { className: "action-cell" },
                                                React.createElement("button", { 
                                                    onClick: () => {
                                                        onClose();
                                                        onNavigate('project_dashboard_details', { project: p, from: fromPage });
                                                    },
                                                    className: "action-icon view", 
                                                    "aria-label": t('viewProject') 
                                                }, React.createElement("span", { className: "material-symbols-outlined" }, "visibility"))
                                            )
                                        )
                                    )
                                })
                            )
                        )
                    )
                )
            )
        )
    );
};

export const KanbanStatusUpdateModal = ({ isOpen, onClose, task, onSubmit }: {
    isOpen: boolean;
    onClose: () => void;
    task: EnrichedKanbanTask;
    onSubmit: (taskId: number, newStatus: KanbanStatus, comment: string) => void;
}) => {
    const { t } = useContext(LocalizationContext);
    const [newStatus, setNewStatus] = useState<KanbanStatus>(task.status);
    const [comment, setComment] = useState('');
    
    if (!isOpen) return null;

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        onSubmit(task.id, newStatus, comment);
    };

    const statusOptions: KanbanStatus[] = ['To-Do', 'Doing', 'Done'];
    const kanbanStatusTranslations: Record<KanbanStatus, TranslationKey> = { 'To-Do': 'toDo', 'Doing': 'doing', 'Done': 'done' };

    return (
        React.createElement("div", { className: "modal-overlay", onClick: () => onClose() },
            React.createElement("div", { className: "modal-content", onClick: (e: MouseEvent<HTMLDivElement>) => e.stopPropagation() },
                React.createElement("form", { onSubmit: handleSubmit },
                    React.createElement("div", { className: "modal-header" },
                        React.createElement("h3", null, t('changeStatusAction')),
                        React.createElement("button", { type: "button", onClick: onClose, className: "modal-close-button" }, React.createElement("span", { className: "material-symbols-outlined" }, "close"))
                    ),
                    React.createElement("div", { className: "modal-body" },
                        React.createElement("p", null, React.createElement("strong", null, t('activityDescription') + ": "), task.description),
                        React.createElement("p", null, React.createElement("strong", null, t('currentStatus') + ": "), t(kanbanStatusTranslations[task.status])),
                        React.createElement("div", { className: "form-group" },
                            React.createElement("label", { htmlFor: "new-status" }, t('statusChange')),
                            React.createElement("select", { id: "new-status", value: newStatus, onChange: (e: ChangeEvent<HTMLSelectElement>) => setNewStatus(e.target.value as KanbanStatus) },
                                statusOptions.map(s => (
                                    React.createElement("option", { key: s, value: s, disabled: s === task.status }, t(kanbanStatusTranslations[s]))
                                ))
                            )
                        ),
                        React.createElement("div", { className: "form-group" },
                            React.createElement("label", { htmlFor: "status-comment" }, t('submissionComment')),
                            React.createElement("textarea", { id: "status-comment", value: comment, onChange: (e: ChangeEvent<HTMLTextAreaElement>) => setComment(e.target.value), rows: 3 })
                        )
                    ),
                    React.createElement("div", { className: "modal-footer" },
                        React.createElement("button", { type: "submit", className: "save-btn", disabled: newStatus === task.status }, t('send')),
                        React.createElement("button", { type: "button", onClick: onClose, className: "cancel-btn" }, t('cancel'))
                    )
                )
            )
        )
    );
};

export const ActionStatusUpdateModal = ({ isOpen, onClose, action, onSubmit }: {
    isOpen: boolean;
    onClose: () => void;
    action: ActionItem;
    onSubmit: (actionId: number, newStatus: WorkStatus, currentStatus: WorkStatus, comment: string) => void;
}) => {
    const { t } = useContext(LocalizationContext);
    const [newStatus, setNewStatus] = useState<WorkStatus>(action.status);
    const [comment, setComment] = useState('');
    
    if (!isOpen) return null;

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        onSubmit(action.id, newStatus, action.status, comment);
    };

    const statusOptions: WorkStatus[] = ['Planning', 'In Progress', 'On Hold', 'Completed'];
    const workStatusTranslations: Record<WorkStatus, TranslationKey> = { 'Planning': 'planning', 'In Progress': 'inProgress', 'On Hold': 'onHold', 'Completed': 'completed' };

    return (
        React.createElement("div", { className: "modal-overlay", onClick: () => onClose() },
            React.createElement("div", { className: "modal-content", onClick: (e: MouseEvent<HTMLDivElement>) => e.stopPropagation() },
                React.createElement("form", { onSubmit: handleSubmit },
                    React.createElement("div", { className: "modal-header" },
                        React.createElement("h3", null, t('actionStatusChange')),
                        React.createElement("button", { type: "button", onClick: onClose, className: "modal-close-button" }, React.createElement("span", { className: "material-symbols-outlined" }, "close"))
                    ),
                    React.createElement("div", { className: "modal-body" },
                        React.createElement("p", null, React.createElement("strong", null, t('actionTitle') + ": "), action.title),
                        React.createElement("p", null, React.createElement("strong", null, t('currentStatus') + ": "), t(workStatusTranslations[action.status])),
                        React.createElement("div", { className: "form-group" },
                            React.createElement("label", { htmlFor: "new-status" }, t('statusChange')),
                            React.createElement("select", { id: "new-status", value: newStatus, onChange: (e: ChangeEvent<HTMLSelectElement>) => setNewStatus(e.target.value as WorkStatus) },
                                statusOptions.map(s => (
                                    React.createElement("option", { key: s, value: s, disabled: s === action.status }, t(workStatusTranslations[s]))
                                ))
                            )
                        ),
                        React.createElement("div", { className: "form-group" },
                            React.createElement("label", { htmlFor: "status-comment" }, t('submissionComment')),
                            React.createElement("textarea", { id: "status-comment", value: comment, onChange: (e: ChangeEvent<HTMLTextAreaElement>) => setComment(e.target.value), rows: 3 })
                        )
                    ),
                    React.createElement("div", { className: "modal-footer" },
                        React.createElement("button", { type: "submit", className: "save-btn", disabled: newStatus === action.status }, t('send')),
                        React.createElement("button", { type: "button", onClick: onClose, className: "cancel-btn" }, t('cancel'))
                    )
                )
            )
        )
    );
};

export const ApprovalHistoryModal = ({ progressUpdates, projects, actions, users, allProcessedActivities, onClose }: {
    progressUpdates: ProgressUpdate[];
    projects: Project[];
    actions: ActionItem[];
    users: User[];
    allProcessedActivities: Map<string, ProjectActivity>;
    onClose: () => void;
}) => {
    const { t, language } = useContext(LocalizationContext);
    const [activeTab, setActiveTab] = useState('activities');

    const reviewedUpdates = useMemo(() =>
        progressUpdates.filter(up => up.status !== 'Pending Approval').sort((a,b) => new Date(b.reviewDate!).getTime() - new Date(a.reviewDate!).getTime())
    , [progressUpdates]);

    const reviewedProjectApprovals = useMemo(() => {
        const history: any[] = [];
        projects.forEach(p => {
            if (p.approvalHistory) {
                p.approvalHistory.forEach(h => {
                    if (h.action !== 'Submitted') {
                        history.push({ ...h, projectName: p.name, id: `${p.id}-${h.date}` });
                    }
                });
            }
        });
        return history.sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    }, [projects]);

    const decisionTranslations: Record<string, TranslationKey> = {
        'Approved': 'approved',
        'Rejected': 'rejected',
    };
    
    const renderActivitiesHistory = () => {
        const activityUpdates = reviewedUpdates.filter(up => up.activityId || up.taskId || up.actionId);
        if (activityUpdates.length === 0) return React.createElement("p", null, t('noHistoryFound'));
        return React.createElement("div", { className: "table-responsive" },
            React.createElement("table", { className: "users-table" },
                React.createElement("thead", null, React.createElement("tr", null,
                    React.createElement("th", null, t('decisionDate')),
                    React.createElement("th", null, t('projectNameColumn')),
                    React.createElement("th", null, t('activityDescription')),
                    React.createElement("th", null, t('submitter')),
                    React.createElement("th", null, t('decision')),
                    React.createElement("th", null, t('reviewerComment'))
                )),
                React.createElement("tbody", null,
                    activityUpdates.map(up => {
                        const project = projects.find(p => p.id === up.projectId);
                        const action = actions.find(a => a.id === up.actionId);
                        const submitter = users.find(u => u.id === up.submittedBy);
                        let name = '';
                        if (up.activityId) name = allProcessedActivities.get(up.activityId)?.name || 'N/A';
                        else if (up.taskId) name = project?.kanbanTasks?.find(t => t.id === up.taskId)?.description || 'N/A';
                        else if (up.actionId) name = action?.title || 'N/A';

                        return React.createElement("tr", { key: up.id },
                            React.createElement("td", null, formatDate(up.reviewDate!, language)),
                            React.createElement("td", null, project?.name || action?.title || 'N/A'),
                            React.createElement("td", null, name),
                            React.createElement("td", null, submitter?.username || 'N/A'),
                            React.createElement("td", null, t(decisionTranslations[up.status])),
                            React.createElement("td", null, up.reviewComment || '-')
                        )
                    })
                )
            )
        );
    };

    const renderProjectsHistory = () => {
        if (reviewedProjectApprovals.length === 0) return React.createElement("p", null, t('noHistoryFound'));
        return React.createElement("div", { className: "table-responsive" },
            React.createElement("table", { className: "users-table" },
                React.createElement("thead", null, React.createElement("tr", null,
                    React.createElement("th", null, t('decisionDate')),
                    React.createElement("th", null, t('projectNameColumn')),
                    React.createElement("th", null, t('madeBy')),
                    React.createElement("th", null, t('decision')),
                    React.createElement("th", null, t('reviewerComment'))
                )),
                React.createElement("tbody", null,
                    reviewedProjectApprovals.map(h => (
                        React.createElement("tr", { key: h.id },
                            React.createElement("td", null, formatDate(h.date, language)),
                            React.createElement("td", null, h.projectName),
                            React.createElement("td", null, h.actor),
                            React.createElement("td", null, t(decisionTranslations[h.action])),
                            React.createElement("td", null, h.comment || '-')
                        )
                    ))
                )
            )
        );
    }
    
    return (
        React.createElement("div", { className: "modal-overlay", onClick: onClose },
            React.createElement("div", { className: "modal-content", onClick: (e: MouseEvent<HTMLDivElement>) => e.stopPropagation(), style: { width: '80vw', maxWidth: '1200px' } },
                React.createElement("div", { className: "modal-header" },
                    React.createElement("h3", null, t('history')),
                    React.createElement("button", { onClick: onClose, className: "modal-close-button" }, React.createElement("span", { className: "material-symbols-outlined" }, "close"))
                ),
                React.createElement("div", { className: "modal-body" },
                    React.createElement("nav", { className: "tabs-nav" },
                        React.createElement("button", { className: `tab-item ${activeTab === 'activities' ? 'active' : ''}`, onClick: () => setActiveTab('activities') }, t('activitiesPendingApproval')),
                        React.createElement("button", { className: `tab-item ${activeTab === 'projects' ? 'active' : ''}`, onClick: () => setActiveTab('projects') }, t('projectsPendingApproval'))
                    ),
                    React.createElement("div", { className: "tab-content", style: { paddingTop: '1rem' } },
                        activeTab === 'activities' ? renderActivitiesHistory() : renderProjectsHistory()
                    )
                )
            )
        )
    );
};

export const HolidayReasonModal = ({ date, onSave, onClose }: { date: string, onSave: (reason: string) => void, onClose: () => void }) => {
    const { t } = useContext(LocalizationContext);
    const [reason, setReason] = useState('');
    return (
        React.createElement("div", { className: "modal-overlay", onClick: onClose },
            React.createElement("div", { className: "modal-content", onClick: (e: MouseEvent<HTMLDivElement>) => e.stopPropagation(), style: { maxWidth: '400px' } },
                React.createElement("div", { className: "modal-header" },
                    React.createElement("h3", null, `${t('add')} ${t('holidays')} ${t('onDate')} ${date}`),
                    React.createElement("button", { onClick: onClose, className: "modal-close-button" }, React.createElement("span", { className: "material-symbols-outlined" }, "close"))
                ),
                React.createElement("div", { className: "modal-body" },
                    React.createElement("div", { className: "form-group" },
                        React.createElement("label", { htmlFor: "holiday-reason" }, t('holidayReason')),
                        React.createElement("input", { type: "text", id: "holiday-reason", value: reason, onChange: (e) => setReason(e.target.value), autoFocus: true })
                    )
                ),
                React.createElement("div", { className: "modal-footer" },
                    React.createElement("button", { onClick: () => onSave(reason), className: "save-btn" }, t('save')),
                    React.createElement("button", { onClick: onClose, className: "cancel-btn" }, t('cancel'))
                )
            )
        )
    );
};

export const SpecificHolidaysListModal = ({ holidays, onClose }: { holidays: SpecificHoliday[], onClose: () => void }) => {
    const { t, language } = useContext(LocalizationContext);
    return (
        React.createElement("div", { className: "modal-overlay", onClick: onClose },
            React.createElement("div", { className: "modal-content", onClick: (e: MouseEvent<HTMLDivElement>) => e.stopPropagation(), style: { maxWidth: '600px' } },
                React.createElement("div", { className: "modal-header" },
                    React.createElement("h3", null, t('specificHolidaysList')),
                    React.createElement("button", { onClick: onClose, className: "modal-close-button" }, React.createElement("span", { className: "material-symbols-outlined" }, "close"))
                ),
                React.createElement("div", { className: "modal-body" },
                    holidays.length > 0 ? (
                        React.createElement("div", { className: "table-responsive" },
                            React.createElement("table", { className: "users-table" },
                                React.createElement("thead", null, React.createElement("tr", null, React.createElement("th", null, t('startDate')), React.createElement("th", null, t('reason')))),
                                React.createElement("tbody", null,
                                    [...holidays].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()).map(h => (
                                        React.createElement("tr", { key: h.date },
                                            React.createElement("td", null, formatDate(h.date, language)),
                                            React.createElement("td", null, h.reason || '-')
                                        )
                                    ))
                                )
                            )
                        )
                    ) : React.createElement("p", null, t('noHolidaysDefined'))
                )
            )
        )
    );
};

export const GanttChartModal = ({ activities, project, onClose }: {
    activities: ProjectActivity[];
    project: Project;
    onClose: () => void;
}) => {
    const { t, language } = useContext(LocalizationContext);
    const isShamsi = language === 'fa';
    const shamsiMonths = useMemo(() => ['فروردین', 'اردیبهشت', 'خرداد', 'تیر', 'مرداد', 'شهریور', 'مهر', 'آبان', 'آذر', 'دی', 'بهمن', 'اسفند'], []);

    const dayDiff = (d1: Date, d2: Date): number => {
        return Math.round((d2.getTime() - d1.getTime()) / (1000 * 3600 * 24));
    };

    const { flatTasks, startDate, endDate, totalDuration } = useMemo(() => {
        const list: ProjectActivity[] = [];
        const dive = (nodes: ProjectActivity[] | undefined, level: number) => {
            if(!nodes) return;
            nodes.forEach(node => {
                list.push({ ...node, level });
                if (node.isParent && node.children) dive(node.children, level + 1);
            });
        };
        dive(activities, 0);

        const validStartDates = list.map(t => t.startDate).filter(d => d) as Date[];
        const validEndDates = list.map(t => t.endDate).filter(d => d) as Date[];
        
        if (validStartDates.length === 0) return { flatTasks: list, startDate: new Date(project.startDate), endDate: new Date(project.endDate), totalDuration: 1};

        const sDate = new Date(Math.min(...validStartDates.map(d => d.getTime())));
        const eDate = new Date(Math.max(...validEndDates.map(d => d.getTime())));

        const duration = dayDiff(sDate, eDate);

        return { flatTasks: list, startDate: sDate, endDate: eDate, totalDuration: Math.max(duration, 0) };
    }, [activities, project.startDate, project.endDate]);

    const timeUnit = useMemo(() => {
        if (totalDuration <= 10) return 'day';
        if (totalDuration <= 60) return 'week';
        return 'month';
    }, [totalDuration]);

    const dateHeaders = useMemo(() => {
        if (!startDate || !endDate) return [];
        
        const headers: {label: string, startDate: Date, endDate: Date}[] = [];
        let currentDate = new Date(startDate);
        currentDate.setHours(0,0,0,0);
        const finalEndDate = new Date(endDate);
        finalEndDate.setHours(0,0,0,0);

        if (timeUnit === 'day') {
            while (currentDate <= finalEndDate) {
                const { jd, jm } = toJalali(currentDate.getFullYear(), currentDate.getMonth() + 1, currentDate.getDate());
                headers.push({
                    label: isShamsi ? `${jd}/${jm}` : `${currentDate.getDate()}/${currentDate.getMonth() + 1}`,
                    startDate: new Date(currentDate),
                    endDate: new Date(currentDate)
                });
                currentDate.setDate(currentDate.getDate() + 1);
            }
        } else if (timeUnit === 'week') {
            const weekStartDay = isShamsi ? 6 : 0; // Saturday for Shamsi
            let weekStartDate = new Date(startDate);
            const dayOfWeek = weekStartDate.getDay();
            const diff = (dayOfWeek - weekStartDay + 7) % 7;
            weekStartDate.setDate(weekStartDate.getDate() - diff);

            while (weekStartDate <= finalEndDate) {
                const weekEndDate = new Date(weekStartDate);
                weekEndDate.setDate(weekEndDate.getDate() + 6);
                
                const { jd, jm } = toJalali(weekStartDate.getFullYear(), weekStartDate.getMonth() + 1, weekStartDate.getDate());
                const label = isShamsi ? `هفته ${jd}/${jm}` : `Week of ${weekStartDate.toLocaleDateString()}`;

                headers.push({
                    label,
                    startDate: new Date(weekStartDate),
                    endDate: weekEndDate
                });
                weekStartDate.setDate(weekStartDate.getDate() + 7);
            }
        } else { // month
            let monthStartDate = new Date(startDate.getFullYear(), startDate.getMonth(), 1);
            
            while(monthStartDate <= finalEndDate) {
                const monthEndDate = new Date(monthStartDate.getFullYear(), monthStartDate.getMonth() + 1, 0);
                const { jy, jm } = toJalali(monthStartDate.getFullYear(), monthStartDate.getMonth() + 1, 1);
                
                const label = isShamsi ? `${shamsiMonths[jm - 1]} ${jy}` : monthStartDate.toLocaleString('default', { month: 'short', year: 'numeric' });

                headers.push({
                    label,
                    startDate: new Date(monthStartDate),
                    endDate: monthEndDate
                });
                monthStartDate.setMonth(monthStartDate.getMonth() + 1);
            }
        }
        return headers;
    }, [startDate, endDate, timeUnit, isShamsi, shamsiMonths]);

    const getBarPosition = useCallback((taskStartDate?: Date, taskEndDate?: Date) => {
        if (!taskStartDate || !taskEndDate || dateHeaders.length === 0) {
            return { gridColumnStart: 2, gridColumnEnd: 'span 1', display: 'none' };
        }
    
        let startIndex = -1, endIndex = -1;
    
        for (let i = 0; i < dateHeaders.length; i++) {
            const header = dateHeaders[i];
            if (startIndex === -1 && taskStartDate <= header.endDate) {
                startIndex = i;
            }
            if (taskEndDate <= header.endDate) {
                endIndex = i;
                break;
            }
        }
        
        if (endIndex === -1) {
            endIndex = dateHeaders.length - 1;
        }
        
        if (startIndex === -1) {
            return { gridColumnStart: 2, gridColumnEnd: 'span 1', display: 'none' };
        }
    
        const span = Math.max(1, (endIndex - startIndex) + 1);
    
        return {
            gridColumnStart: startIndex + 2,
            gridColumnEnd: `span ${span}`
        };
    }, [dateHeaders]);
    
    return (
        React.createElement("div", { className: "modal-overlay", onClick: onClose },
            React.createElement("div", { className: "modal-content gantt-modal", onClick: (e: MouseEvent<HTMLDivElement>) => e.stopPropagation() },
                React.createElement("div", { className: "modal-header" },
                    React.createElement("h3", null, t('ganttChartTitle', { project: project.name })),
                    React.createElement("button", { onClick: onClose, className: "modal-close-button" }, React.createElement("span", { className: "material-symbols-outlined" }, "close"))
                ),
                React.createElement("div", { className: "modal-body" },
                    React.createElement("div", { className: "gantt-chart-container-new" },
                        React.createElement("div", { 
                            className: "gantt-chart", 
                            style: { 
                                gridTemplateColumns: `minmax(250px, 1fr) repeat(${dateHeaders.length}, minmax(80px, 1fr))`,
                                gridTemplateRows: `auto repeat(${flatTasks.length}, 40px)`
                            } 
                        },
                            // Header row for task names and dates
                            React.createElement("div", { className: "gantt-header sticky-col sticky-row" }, t('activityName')),
                            dateHeaders.map((header, i) => (
                                React.createElement("div", { key: i, className: "gantt-header sticky-row" },
                                    header.label
                                )
                            )),
                            
                            // Body rows for each task
                            flatTasks.map((task, index) => (
                                React.createElement(Fragment, { key: task.id },
                                    React.createElement("div", { 
                                        className: `gantt-task-name sticky-col ${task.id === 'project-root' ? 'project-root-name' : ''} ${task.isParent ? 'gantt-summary-name' : ''}`,
                                        style: {
                                            gridRow: index + 2,
                                            gridColumn: 1,
                                            paddingInlineStart: `${(task.level || 0) * 20 + 10}px`
                                        }
                                    }, task.name),
                                    
                                    React.createElement("div", { 
                                        className: "gantt-bar-wrapper", 
                                        style: {
                                            gridRow: index + 2,
                                            ...getBarPosition(task.startDate, task.endDate)
                                        }
                                    },
                                        React.createElement("div", { className: `gantt-bar ${task.isParent ? 'summary' : ''}`, title: `${task.name}\n${formatDate(task.startDate, language)} - ${formatDate(task.endDate, language)}` },
                                            !task.isParent && React.createElement("div", { className: "gantt-bar-progress", style: { width: `${task.actualProgress || 0}%` } }),
                                            task.isParent && React.createElement("div", { className: "summary-bar-progress", style: { width: `${task.actualProgress || 0}%` } })
                                        )
                                    )
                                )
                            ))
                        )
                    )
                )
            )
        )
    );
};

export const WBSModal = ({ root, onClose }: { root: ProjectActivity; onClose: () => void }) => {
    const { t } = useContext(LocalizationContext);
    const [expanded, setExpanded] = useState<Record<string, boolean>>({ [root.id]: true });

    const toggleNode = (node: ProjectActivity) => {
        if (!node.isParent) return;

        const isCurrentlyExpanded = !!expanded[node.id];
        const isTopLevelNode = (root.children || []).some(child => child.id === node.id);

        if (isTopLevelNode) {
            if (isCurrentlyExpanded) {
                // Collapse this top-level node
                setExpanded({ [root.id]: true });
            } else {
                // Expand this top-level node and collapse others
                setExpanded({ [root.id]: true, [node.id]: true });
            }
        } else {
            // For nested nodes, just toggle its state
            setExpanded(prev => ({ ...prev, [node.id]: !isCurrentlyExpanded }));
        }
    };

    const renderWBSNode = (node: ProjectActivity) => {
        const isExpanded = expanded[node.id];

        return React.createElement("li", { key: node.id },
            React.createElement("div", { className: `tree-node ${node.id === 'project-root' ? 'root' : ''}` },
                React.createElement("div", { className: "wbs-node-header" },
                    React.createElement("div", { className: "wbs-node-name" }, node.name),
                    node.wbsCode && React.createElement("div", { className: "wbs-node-code" }, node.wbsCode)
                ),
                React.createElement("div", { className: "wbs-node-body" },
                    React.createElement("div", { className: "wbs-progress-item" },
                        React.createElement("span", { className: "wbs-progress-label" }, t('actualPercent')),
                        React.createElement(ProgressBar, { progress: node.actualProgress || 0, variant: 'actual', showLabel: true })
                    )
                ),
                 node.children && node.children.length > 0 &&
                    React.createElement("button", { 
                        className: "wbs-toggle-btn", 
                        onClick: () => toggleNode(node),
                        "aria-expanded": isExpanded
                    }, 
                        React.createElement("span", { className: "material-symbols-outlined" }, isExpanded ? 'remove' : 'add')
                    )
            ),
            node.children && node.children.length > 0 && isExpanded && (
                React.createElement("ul", null,
                    node.children.map(child => renderWBSNode(child))
                )
            )
        )
    };
    
    return (
        React.createElement("div", { className: "modal-overlay", onClick: onClose },
            React.createElement("div", { className: "modal-content wbs-modal", onClick: (e: MouseEvent<HTMLDivElement>) => e.stopPropagation() },
                React.createElement("div", { className: "modal-header" },
                    React.createElement("h3", null, t('wbsTitle')),
                    React.createElement("button", { onClick: onClose, className: "modal-close-button" }, React.createElement("span", { className: "material-symbols-outlined" }, "close"))
                ),
                React.createElement("div", { className: "modal-body" },
                    React.createElement("div", { className: "org-chart-tree" },
                        React.createElement("ul", null, renderWBSNode(root))
                    )
                )
            )
        )
    );
};

export const OrgChartModal = ({ isOpen, onClose, projects, onNavigate }: {
    isOpen: boolean;
    onClose: () => void;
    projects: Project[];
    onNavigate: (page: string, context: any) => void;
}) => {
    const { t } = useContext(LocalizationContext);
    const [expandedUnitKey, setExpandedUnitKey] = useState<string | null>(null);

    const orgTree = useMemo(() => {
        const groupedByUnit = projects.reduce((acc, p) => {
            if (p.approvalStatus !== 'Approved') return acc;
            const unit = p.owningUnit || t('unassigned');
            if (!acc[unit]) acc[unit] = [];
            acc[unit].push(p);
            return acc;
        }, {} as Record<string, Project[]>);

        return {
            name: t('organization'),
            key: 'root',
            children: Object.entries(groupedByUnit).map(([unitName, unitProjects]) => ({
                name: unitName,
                key: `unit-${unitName}`,
                children: unitProjects.map(p => ({
                    name: p.name,
                    key: `project-${p.id}`,
                    project: p,
                }))
            }))
        };
    }, [projects, t]);

    const handleUnitClick = (unitKey: string) => {
        setExpandedUnitKey(prevKey => (prevKey === unitKey ? null : unitKey));
    };

    const handleProjectClick = (project: Project) => {
        onClose();
        onNavigate('project_dashboard_details', { project: project, from: 'org_distribution' });
    };

    const accordionVariants: MotionProps['variants'] = {
        open: { opacity: 1, height: 'auto', transition: { duration: 0.3, ease: [0.83, 0, 0.17, 1] } },
        collapsed: { opacity: 0, height: 0, transition: { duration: 0.3, ease: [0.83, 0, 0.17, 1] } }
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <motion.div className="modal-overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
                    <motion.div 
                        className="modal-content org-chart-modal" 
                        initial={{ y: -50, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        exit={{ y: -50, opacity: 0 }}
                        transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                        onClick={(e: React.MouseEvent) => e.stopPropagation()}
                    >
                        <div className="modal-header">
                            <h3>{t('organizationalDistribution')}</h3>
                            <button onClick={onClose} className="modal-close-button"><span className="material-symbols-outlined">close</span></button>
                        </div>
                        <div className="modal-body">
                            <div className="org-chart-tree">
                                <ul>
                                    <li>
                                        <div className="tree-node root">
                                            <span className="material-symbols-outlined">corporate_fare</span>
                                            {orgTree.name}
                                        </div>
                                        {orgTree.children && orgTree.children.length > 0 && (
                                            <ul>
                                                {orgTree.children.map(unit => {
                                                    const isExpanded = expandedUnitKey === unit.key;
                                                    return (
                                                        <li key={unit.key}>
                                                            <div 
                                                                className="tree-node unit interactive-node" 
                                                                onClick={() => handleUnitClick(unit.key)} 
                                                                role="button" 
                                                                tabIndex={0} 
                                                                onKeyDown={(e) => e.key === 'Enter' && handleUnitClick(unit.key)}
                                                                aria-expanded={isExpanded}
                                                            >
                                                                <span className="material-symbols-outlined">business_center</span>
                                                                {unit.name}
                                                                <span className="tree-toggle-icon material-symbols-outlined">
                                                                    {isExpanded ? 'remove' : 'add'}
                                                                </span>
                                                            </div>
                                                            <AnimatePresence initial={false}>
                                                                {isExpanded && unit.children && unit.children.length > 0 && (
                                                                    <motion.ul
                                                                        key="content"
                                                                        initial="collapsed"
                                                                        animate="open"
                                                                        exit="collapsed"
                                                                        variants={accordionVariants}
                                                                        style={{ overflow: 'hidden' }}
                                                                    >
                                                                        {unit.children.map(projectNode => (
                                                                            <li key={projectNode.key}>
                                                                                <a href="#" className="tree-node project" onClick={(e) => { e.preventDefault(); handleProjectClick(projectNode.project); }}>
                                                                                    <span className="material-symbols-outlined">assignment</span>
                                                                                    {projectNode.name}
                                                                                </a>
                                                                            </li>
                                                                        ))}
                                                                    </motion.ul>
                                                                )}
                                                            </AnimatePresence>
                                                        </li>
                                                    );
                                                })}
                                            </ul>
                                        )}
                                    </li>
                                </ul>
                            </div>
                        </div>
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>
    );
};