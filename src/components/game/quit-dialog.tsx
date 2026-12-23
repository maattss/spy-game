import { useEffect, useRef } from "react";
import type { AppText } from "../../copy";
import { Button } from "../ui/button";

type QuitDialogProps = {
  text: AppText;
  onCancel: () => void;
  onConfirm: () => void;
};

/** Mount to open. The native dialog handles focus trapping and Escape. */
export function QuitDialog({ text, onCancel, onConfirm }: QuitDialogProps) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    // Safari draws a focus ring on the first button otherwise, even after a tap
    dialog?.focus();
    return () => dialog?.close();
  }, []);

  return (
    <dialog
      ref={ref}
      className="dialog"
      tabIndex={-1}
      aria-labelledby="quit-title"
      onCancel={(event) => {
        event.preventDefault();
        onCancel();
      }}
    >
      <h2 id="quit-title" className="dialog__title">
        {text.quitTitle}
      </h2>
      <p className="dialog__body">{text.quitBody}</p>
      <div className="dialog__actions">
        <Button type="button" size="full" onClick={onCancel}>
          {text.quitCancel}
        </Button>
        <Button type="button" size="full" variant="quiet" onClick={onConfirm}>
          {text.quitConfirm}
        </Button>
      </div>
    </dialog>
  );
}
