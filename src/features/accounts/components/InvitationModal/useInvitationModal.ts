import { useState } from "react";
import type { FormEvent } from "react";
import { ApiError, errorText } from "../../../../core/api/httpClient";
import { createInvitation } from "../../../../core/services/authService";
import type { DetailResult } from "../../../../core/interfaces/auth.interface";
import { useToast } from "../../../../hooks/useToast";

interface UseInvitationModalArgs {
  onClose: () => void;
  onUpdate: () => void | Promise<void>;
}

function pendingMessage(result: DetailResult): string {
  return result.detail || "Cuenta creada. La invitación quedará pendiente.";
}

export function useInvitationModal({ onClose, onUpdate }: UseInvitationModalArgs) {
  const { addToast } = useToast();
  const [firstNames, setFirstNames] = useState("");
  const [lastNames, setLastNames] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("TRABAJADOR");
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    try {
      const result = await createInvitation({
        first_names: firstNames,
        last_names: lastNames,
        email,
        role,
        area_ids: [],
      });
      const sent = result.delivery_status === "sent";
      addToast({
        icon: sent ? "success" : "alert",
        title: sent ? "Invitación enviada" : "Cuenta registrada",
        message: pendingMessage(result),
      });
      onClose();
    } catch (failure) {
      const accountCreated =
        failure instanceof ApiError && Boolean(failure.payload?.account_id);
      if (accountCreated) {
        addToast({
          icon: "alert",
          title: "Cuenta registrada",
          message: errorText(failure),
        });
        onClose();
      } else {
        addToast({
          icon: "error",
          title: "No se pudo registrar",
          message: errorText(failure),
        });
      }
    } finally {
      await onUpdate();
      setBusy(false);
    }
  }

  return {
    busy,
    values: { firstNames, lastNames, email, role },
    actions: {
      setFirstNames,
      setLastNames,
      setEmail,
      setRole,
      onSubmit: submit,
    },
  };
}
