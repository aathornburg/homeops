export type ProjectApiDto = {
  projectId: string;
  title: string;
};

export type CreateProjectInput = {
  title: string;
  selectedTaskIds: string[];
  dependencies: Record<string, string[]>;
}