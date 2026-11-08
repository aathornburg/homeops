import { useState } from "react";
import { useAside } from "../../shared/aside/aside-context";
import type { CreateTaskInput } from "./api/types";
import { TaskEditor } from "./task-editor";
import type { TaskEditorValues } from "./task-form-schema";
import { useHousehold } from "../household/household-context";
import { useCreateTask } from "./create-task";

export function CreateTaskDetails() {
  const [createError, setCreateError] = useState<string | null>(null);
  const { householdId } = useHousehold();
  const { closeTask, completeAdd } = useAside();
  const create = useCreateTask();

  const initialFormValues = {
    title: '',
    assigneeId: '',
    projectId: '',
    scheduledDate: '',
    dueDate: '',
    instructions: null
  };

  async function onSubmit(values: TaskEditorValues) {
    setCreateError(null);

    const input: CreateTaskInput = {
      title: values.title,
      assigneeId: values.assigneeId === '' ? null : values.assigneeId,
      projectId: values.projectId === '' ? null : values.projectId,
      scheduledDate:
        values.scheduledDate === '' ? null : values.scheduledDate,
      dueDate: values.dueDate === '' ? null : values.dueDate,
      instructions: values.instructions,
    };

    try {
      await create.mutateAsync({
        householdId,
        input
      });

      completeAdd();
    } catch {
      setCreateError("Couldn't create the task. Try again.");
    }
  }

  return (
    <TaskEditor
      mode="add"
      initialValues={initialFormValues}
      onSubmit={onSubmit}
      onCancel={ () => closeTask() }
      onClose={ () => closeTask() }
      errorMessage={createError}
    />
  );
}
