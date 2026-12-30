import InvitationAccountForm from "./InvitationAccountForm";
import { useInvitationModal } from "./useInvitationModal";

interface InvitationModalProps {
  onClose: () => void;
  onUpdate: () => void | Promise<void>;
}

export default function InvitationModal({ onClose, onUpdate }: InvitationModalProps) {
  const modal = useInvitationModal({ onClose, onUpdate });

  return (
    <InvitationAccountForm
      values={modal.values}
      busy={modal.busy}
      actions={modal.actions}
      onClose={onClose}
    />
  );
}
