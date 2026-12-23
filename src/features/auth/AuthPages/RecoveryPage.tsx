import { Link } from "react-router";
import AuthLayout from "./AuthLayout";
import Input from "../../../shared/components/Input/Input";
import Button from "../../../shared/components/Button/Button";
import { useRecovery } from "../hooks/useRecovery";

export default function RecoveryPage() {
  const { email, setEmail, busy, submit } = useRecovery();

  return (
    <AuthLayout
      title="Recuperar acceso"
      intro="Ingresa tu correo para recibir un enlace de restablecimiento."
    >
      <form className="grid gap-4" onSubmit={submit}>
        <label className="grid gap-1.5 text-xs font-medium text-neutral-700 dark:text-neutral-300">
          Correo electrónico
          <Input
            type="email"
            autoComplete="email"
            inputSize="base"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
        </label>
        <Button
          type="submit"
          size="base"
          disabled={busy}
          className="w-full px-3 py-1.5 text-sm font-medium"
        >
          {busy ? "Enviando…" : "Enviar enlace"}
        </Button>
      </form>
      <Link
        className="w-fit cursor-pointer text-xs text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-neutral-100"
        to="/login"
      >
        Volver al acceso
      </Link>
    </AuthLayout>
  );
}
