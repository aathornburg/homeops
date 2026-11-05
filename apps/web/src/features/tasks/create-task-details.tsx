import { useAside } from "../../shared/aside/aside-context";
import { TaskEditor } from "./task-editor";
import type { TaskEditorValues } from "./task-form-schema";

export function CreateTaskDetails() {
  const { closeTask } = useAside();

  const initialFormValues = {
    title: '',
    assigneeId: '',
    projectId: '',
    scheduledDate: '',
    dueDate: '',
    instructions: null
  };

  async function onSubmit(values: TaskEditorValues) {
    console.log(values);
  }

  return (
    <TaskEditor
      mode="add"
      initialValues={initialFormValues}
      onSubmit={onSubmit}
      onCancel={closeTask}
      onClose={closeTask}
    />
  );
}
