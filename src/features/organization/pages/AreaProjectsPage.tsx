import { projectStates } from "../../home/utils/projectState";
import { useNavigate } from "react-router";
import Button from "../../../shared/components/Button/Button";
import SectionHeader from "../../layout/SectionHeader/SectionHeader";
import PlusIcon from "../../../shared/icons/actions/PlusIcon";
import EditIcon from "../../../shared/icons/actions/EditIcon";
import SearchIcon from "../../../shared/icons/actions/SearchIcon";
import Input from "../../../shared/components/Input/Input";
import Select from "../../../shared/components/Select/Select";
import AreaProjectsTable from "../AreaProjects/AreaProjectsTable";
import AreaProjectsModals from "../AreaProjects/AreaProjectsModals";
import {
  useAreaProjectsPage,
  type ProjectSort,
} from "../AreaProjects/useAreaProjectsPage";

export default function AreaProjectsPage() {
  const navigate = useNavigate();
  const {
    isLoading,
    area,
    filteredProjects,
    search,
    setSearch,
    stateFilter,
    setStateFilter,
    sort,
    setSort,
    areaModal,
    setAreaModal,
    projectModal,
    closeProjectModal,
    submitting,
    saveArea,
  } = useAreaProjectsPage();

  const hasFilters = search !== "" || stateFilter !== "" || sort !== "asc";
  const title = area ? `Área de ${area.name}` : "Proyectos del área";

  return (
    <main className="flex h-full min-w-0 flex-col overflow-hidden">
      <SectionHeader
        title={title}
        action={
          <div className="flex items-center gap-2">
            {area && (
              <Button
                type="button"
                variant="secondary"
                onClick={() => setAreaModal({ mode: "edit", area })}
              >
                <EditIcon className="size-4" />
                <span>Editar área</span>
              </Button>
            )}
            <Button type="button" onClick={() => navigate("?modal=proyecto")}>
              <PlusIcon className="size-4" />
              <span>Nuevo proyecto</span>
            </Button>
          </div>
        }
      />

      <div className="min-h-0 flex-1 overflow-y-auto p-3">
        <div className="flex flex-wrap items-center gap-2 mb-4">
          <div className="min-w-44 max-w-xs flex-1">
            <Input
              type="search"
              value={search}
              placeholder="Buscar proyectos..."
              icon={SearchIcon}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                setSearch(e.target.value)
              }
            />
          </div>

          <Select
            value={stateFilter}
            aria-label="Filtrar por estado"
            onChange={(e: React.ChangeEvent<HTMLSelectElement>) =>
              setStateFilter(e.target.value)
            }
          >
            <option value="">Todos los estados</option>
            {projectStates.map(({ code, label }) => (
              <option key={code} value={code}>
                {label}
              </option>
            ))}
          </Select>

          <Select
            value={sort}
            aria-label="Ordenar proyectos"
            onChange={(e: React.ChangeEvent<HTMLSelectElement>) =>
              setSort(e.target.value as ProjectSort)
            }
          >
            <option value="asc">Nombre A-Z</option>
            <option value="desc">Nombre Z-A</option>
            <option value="recent">Más recientes</option>
            <option value="oldest">Más antiguos</option>
          </Select>

          {hasFilters && (
            <button
              type="button"
              onClick={() => {
                setSearch("");
                setStateFilter("");
                setSort("asc");
              }}
              className="text-xs text-neutral-500 hover:text-neutral-700 dark:hover:text-neutral-200 px-2 py-1 rounded-lg hover:bg-neutral-100 dark:hover:bg-neutral-800 cursor-pointer"
            >
              Limpiar
            </button>
          )}

          <span className="ml-auto text-xs text-neutral-400">
            {filteredProjects.length}{" "}
            {filteredProjects.length === 1 ? "proyecto" : "proyectos"}
          </span>
        </div>

        <AreaProjectsTable projects={filteredProjects} isLoading={isLoading} />
      </div>

      <AreaProjectsModals
        areaModal={areaModal}
        onCloseArea={() => setAreaModal(null)}
        onSaveArea={saveArea}
        specialtyModal={false}
        onCloseSpecialty={() => {}}
        onSaveSpecialty={() => {}}
        projectModal={projectModal}
        onCloseProject={closeProjectModal}
        submitting={submitting}
      />
    </main>
  );
}
