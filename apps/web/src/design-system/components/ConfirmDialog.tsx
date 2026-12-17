import { useState } from 'react';
import { Button, Field, Modal, inputCls } from '../primitives/ui';

/** Confirms a consequential action. `requireReason` captures a reason for the audit log. */
export function ConfirmDialog({
  title,
  message,
  confirmLabel = 'Confirm',
  tone = 'primary',
  requireReason = false,
  onConfirm,
  onCancel,
}: {
  title: string;
  message: string;
  confirmLabel?: string;
  tone?: 'primary' | 'danger';
  requireReason?: boolean;
  onConfirm: (reason?: string) => void;
  onCancel: () => void;
}) {
  const [reason, setReason] = useState('');
  const blocked = requireReason && reason.trim().length < 5;
  return (
    <Modal title={title} onClose={onCancel}>
      <p className="text-sm text-ink-700">{message}</p>
      {requireReason && (
        <div className="mt-3">
          <Field label="Reason (recorded in the audit log)" hint="At least 5 characters">
            <textarea
              className={inputCls}
              rows={3}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
            />
          </Field>
        </div>
      )}
      <div className="mt-4 flex justify-end gap-2">
        <Button variant="secondary" onClick={onCancel}>
          Cancel
        </Button>
        <Button
          variant={tone}
          disabled={blocked}
          onClick={() => onConfirm(requireReason ? reason.trim() : undefined)}
        >
          {confirmLabel}
        </Button>
      </div>
    </Modal>
  );
}
