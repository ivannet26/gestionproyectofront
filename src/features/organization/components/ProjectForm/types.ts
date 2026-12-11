export type DefaultProjectPermission = "readonly" | "contribute";

export interface ProjectFormProps {
  projectId?: number;
  onClose: () => void;
}
