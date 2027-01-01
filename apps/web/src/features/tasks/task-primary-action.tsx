export function taskPrimaryAction() {
  closeTask(taskId);
  
  const notificationId = crypto.randomUUID();
  notifications.show({
    id: notificationId,
    message: (
      <UndoNoticeComponent
        taskTitle={ taskTitle }
        description="Task completed"
        onUndo={ () => handleUndo(householdId, taskId, result.version, notificationId,  result.project?.projectId) }
        errorMessages={new Map([
          [409, "This task has changed, so this action can no longer be undone"],
        ])}
      />
    ),
    autoClose: false,
    color: 'var(--color-status-success)',
    icon: (
      <Check
        size={18}
        color="var(--color-action-on-primary)"
        aria-hidden="true"
      />
    ),
    radius: 'md',
  });

  return invalidateTaskQueries(householdId, result.project?.projectId)
}
}