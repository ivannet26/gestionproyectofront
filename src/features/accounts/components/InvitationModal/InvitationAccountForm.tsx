import type { FormEvent } from "react";
import Form from "../../../../shared/components/Form/Form";
import Input from "../../../../shared/components/Input/Input";
import Select from "../../../../shared/components/Select/Select";
import { accountRoles } from "../../../auth/roles";
import { GMAIL_PATTERN } from "../../../../utils/gmail";

interface InvitationAccountFormProps {
  values: {
    firstNames: string;
    lastNames: string;
    email: string;
    role: string;
  };
  busy: boolean;
  actions: {
    setFirstNames: (value: string) => void;
    setLastNames: (value: string) => void;
    setEmail: (value: string) => void;
    setRole: (value: string) => void;
    onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  };
  onClose: () => void;
}

export default function InvitationAccountForm({
  values,
  busy,
  actions,
  onClose,
}: InvitationAccountFormProps) {
  return (
    <Form
      title="Registrar e invitar"
      submitLabel="Registrar"
      submitting={busy}
      onClose={onClose}
      onSubmit={actions.onSubmit}
    >
      <div className="col-span-1 grid gap-1.5">
        <label className="text-xs text-neutral-700 dark:text-neutral-100">
          Nombres
        </label>
        <Input
          required
          maxLength={100}
          value={values.firstNames}
          onChange={(e) => actions.setFirstNames(e.target.value)}
        />
      </div>
      <div className="col-span-1 grid gap-1.5">
        <label className="text-xs text-neutral-700 dark:text-neutral-100">
          Apellidos
        </label>
        <Input
          required
          maxLength={120}
          value={values.lastNames}
          onChange={(e) => actions.setLastNames(e.target.value)}
        />
      </div>
      <div className="col-span-1 grid gap-1.5">
        <label className="text-xs text-neutral-700 dark:text-neutral-100">
          Correo electrónico
        </label>
        <Input
          type="email"
          required
          maxLength={254}
          pattern={GMAIL_PATTERN}
          value={values.email}
          onChange={(e) => actions.setEmail(e.target.value)}
        />
      </div>
      <div className="col-span-1 grid gap-1.5">
        <label className="text-xs text-neutral-700 dark:text-neutral-100">
          Rol global
        </label>
        <Select
          value={values.role}
          onChange={(e) => actions.setRole(e.target.value)}
        >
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
