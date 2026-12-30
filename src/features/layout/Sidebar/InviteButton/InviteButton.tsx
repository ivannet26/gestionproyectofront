import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import UserPlusIcon from "../../../../shared/icons/user/UserPlusIcon";
import InvitationModal from "../../../accounts/components/InvitationModal/InvitationModal";

interface InviteButtonProps {
  canManage?: boolean;
}

export default function InviteButton({ canManage = false }: InviteButtonProps) {
  const [open, setOpen] = useState(false);
  const queryClient = useQueryClient();

  return (
    <>
      <button
        type="button"
        disabled={!canManage}
        onClick={() => {
          if (!canManage) return;
          setOpen(true);
        }}
        className={`sidebar-item ${
          !canManage ? "cursor-not-allowed opacity-30" : ""
        }`}
      >
        <UserPlusIcon className="size-4.5 shrink-0" />
      </button>

      {open && canManage && (
        <InvitationModal
          onClose={() => setOpen(false)}
          onUpdate={() =>
            queryClient.invalidateQueries({ queryKey: ["accounts"] })
          }
        />
      )}
    </>
  );
}
