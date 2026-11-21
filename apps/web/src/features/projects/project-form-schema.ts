import z from "zod";

const projectTaskPlanSchema = z.object({
  selectedTaskIds: z.array(z.string()),
  dependencies: z.map(z.string(), z.array(z.string()))
})

export function createProjectFormSchema() {
  return z.object({
    title: z.string().trim().min(1, 'Enter a Project name.'),
    taskPlan: projectTaskPlanSchema
  });
}

export type ProjectTaskPlan =
  z.infer<typeof projectTaskPlanSchema>;

export type ProjectFormValues =
  z.infer<ReturnType<typeof createProjectFormSchema>>;