import type { FormEvent } from "react";
import Form from "../../../../shared/components/Form/Form";
import Input from "../../../../shared/components/Input/Input";
import Select from "../../../../shared/components/Select/Select";
import { accountRoles } from "../../../auth/roles";
import { GMAIL_PATTERN, GMAIL_TITLE } from "../../../../utils/gmail";

interface InvitationAccountFormProps {
  firstNames: string;
  lastNames: string;
  email: string;
  role: string;
  busy: boolean;
  onFirstNamesChange: (value: string) => void;
  onLastNamesChange: (value: string) => void;
  onEmailChange: (value: string) => void;
  onRoleChange: (value: string) => void;
  onClose: () => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
}

export default function InvitationAccountForm({
  firstNames,
  lastNames,
  email,
  role,
  busy,
  onFirstNamesChange,
  onLastNamesChange,
  onEmailChange,
  onRoleChange,
  onClose,
  onSubmit,
}: InvitationAccountFormProps) {
  const isAdmin = role === "ADMINISTRADOR";

  return (
    <Form
      title="Registrar e invitar"
      submitLabel={isAdmin ? "Registrar e invitar" : "Continuar"}
      submitting={busy}
      onClose={onClose}
      onSubmit={onSubmit}
    >
      <div className="col-span-1 grid gap-1.5">
        <label className="text-xs text-neutral-700 dark:text-neutral-100">
          Nombres
        </label>
        <Input
          autoComplete="given-name"
          required
          maxLength={100}
          value={firstNames}
          onChange={(e) => onFirstNamesChange(e.target.value)}
        />
      </div>
      <div className="col-span-1 grid gap-1.5">
        <label className="text-xs text-neutral-700 dark:text-neutral-100">
          Apellidos
        </label>
        <Input
          autoComplete="family-name"
          required
          maxLength={120}
          value={lastNames}
          onChange={(e) => onLastNamesChange(e.target.value)}
        />
      </div>
      <div className="col-span-1 grid gap-1.5">
        <label className="text-xs text-neutral-700 dark:text-neutral-100">
          Correo electrónico
        </label>
        <Input
          type="email"
          autoComplete="email"
          required
          maxLength={254}
          pattern={GMAIL_PATTERN}
          title={GMAIL_TITLE}
          value={email}
          onChange={(e) => onEmailChange(e.target.value)}
        />
      </div>
      <div className="col-span-1 grid gap-1.5">
        <label className="text-xs text-neutral-700 dark:text-neutral-100">
          Rol global
        </label>
        <Select value={role} onChange={(e) => onRoleChange(e.target.value)}>
          {accountRoles.map((item) => (
            <option value={item.value} key={item.value}>
              {item.label}
            </option>
          ))}
        </Select>
      </div>
    </Form>
  );
}

