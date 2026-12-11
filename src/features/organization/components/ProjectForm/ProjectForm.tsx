import type { ChangeEvent } from "react";
import { useCreateProject } from "./useCreateProject";
import type { DefaultProjectPermission, ProjectFormProps } from "./types";
import Form from "../../../../shared/components/Form/Form";
import Input from "../../../../shared/components/Input/Input";
import Select from "../../../../shared/components/Select/Select";
import BuildingIcon from "../../../../shared/icons/BuildingIcon";
import InfoIcon from "../../../../shared/icons/feedback/InfoIcon";
import UserPlusIcon from "../../../../shared/icons/user/UserPlusIcon";

export default function ProjectForm({ projectId, onClose }: ProjectFormProps) {
  const {
    isAdmin,
    name,
    setName,
    description,
    setDescription,
    areaId,
    setAreaId,
    defaultPermission,
    setDefaultPermission,
    areas,
    submitting,
    isEditing,
    handleSubmit,
  } = useCreateProject(projectId, onClose);

  if (!isAdmin) return null;

  return (
    <Form
      title={isEditing ? "Editar proyecto" : "Crear proyecto"}
      submitLabel={isEditing ? "Guardar cambios" : "Crear proyecto"}
      size="sm"
      submitting={submitting}
      onClose={onClose}
      onSubmit={handleSubmit}
    >
      <div className="col-span-2 grid gap-1.5">
        <label
          htmlFor="project-name"
          className="text-xs font-medium text-neutral-700 dark:text-neutral-200"
        >
          Nombre
        </label>
        <Input
          id="project-name"
          value={name}
          onChange={(e: ChangeEvent<HTMLInputElement>) =>
            setName(e.target.value)
          }
          placeholder="Ej. Migración Cloud 2026"
          required
          autoFocus
        />
      </div>

      <div className="col-span-2 grid gap-1.5">
        <div className="flex items-center justify-between">
          <label
            htmlFor="project-description"
            className="text-xs font-medium text-neutral-700 dark:text-neutral-200"
          >
            Descripción
          </label>
        </div>
        <Input
          id="project-description"
          value={description}
          onChange={(e: ChangeEvent<HTMLInputElement>) =>
            setDescription(e.target.value)
          }
          placeholder="Objetivos o contexto breve"
        />
      </div>

      <div className="col-span-2 grid gap-3 pt-1">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-xs font-medium text-neutral-700 dark:text-neutral-200">
            <BuildingIcon className="size-4 text-neutral-500 dark:text-neutral-400" />
            <label htmlFor="project-area">Área operativa</label>
            <span
              title="Define el área organizacional a la que pertenece el proyecto."
              className="inline-flex items-center text-neutral-400 dark:text-neutral-500"
            >
              <InfoIcon className="size-3.5" />
            </span>
          </div>
          <div className="w-40 shrink-0">
            <Select
              id="project-area"
              value={areaId ?? ""}
              onChange={(e: ChangeEvent<HTMLSelectElement>) =>
                setAreaId(e.target.value ? Number(e.target.value) : null)
              }
              required
            >
              <option value="">Seleccionar...</option>
              {areas.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name}
                </option>
              ))}
            </Select>
          </div>
        </div>

        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-xs font-medium text-neutral-700 dark:text-neutral-200">
            <UserPlusIcon className="size-4 text-neutral-500 dark:text-neutral-400" />
            <label htmlFor="project-permission">Permiso predeterminado</label>
            <span
              title="Establece qué acciones pueden realizar los trabajadores por defecto en este proyecto."
              className="inline-flex items-center text-neutral-400 dark:text-neutral-500"
            >
              <InfoIcon className="size-3.5" />
            </span>
          </div>
          <div className="w-40 shrink-0">
            <Select
              id="project-permission"
              value={defaultPermission}
              onChange={(e: ChangeEvent<HTMLSelectElement>) =>
                setDefaultPermission(e.target.value as DefaultProjectPermission)
              }
            >
              <option value="readonly">Solo lectura</option>
              <option value="contribute">Edición de tareas</option>
            </Select>
          </div>
        </div>
      </div>
    </Form>
  );
}
