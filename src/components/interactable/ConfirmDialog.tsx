"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { AlertTriangle, X } from "lucide-react";

// ============================================================================
// Types
// ============================================================================

export interface ConfirmDialogProps {
  /** The title displayed at the top of the dialog */
  title: string;
  /** The message/description shown in the dialog body */
  message: string;
  /** Callback function when user confirms the action */
  onConfirm: () => void;
  /** Callback function when user cancels the action */
  onCancel: () => void;
  /** Whether the dialog is currently open */
  isOpen: boolean;
  /** Function to control the open state */
  setIsOpen: (open: boolean) => void;
  /** Optional: Label for the confirm button (default: "Confirm") */
  confirmLabel?: string;
  /** Optional: Label for the cancel button (default: "Cancel") */
  cancelLabel?: string;
  /** Optional: Whether this is a destructive action (shows red confirm button) */
  destructive?: boolean;
}

// ============================================================================
// ConfirmDialog Component
// ============================================================================

/**
 * A beautiful, accessible confirmation dialog built with Radix UI.
 * Use this for confirming destructive actions or important decisions.
 */
export function ConfirmDialog({
  title,
  message,
  onConfirm,
  onCancel,
  isOpen,
  setIsOpen,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  destructive = false,
}: ConfirmDialogProps) {
  const handleConfirm = () => {
    onConfirm();
    setIsOpen(false);
  };

  const handleCancel = () => {
    onCancel();
    setIsOpen(false);
  };

  return (
    <Dialog.Root open={isOpen} onOpenChange={setIsOpen}>
      <Dialog.Portal>
        {/* Overlay */}
        <Dialog.Overlay
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm
                     data-[state=open]:animate-in data-[state=closed]:animate-out
                     data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0"
        />

        {/* Content */}
        <Dialog.Content
          className="fixed left-1/2 top-1/2 z-50 w-full max-w-md -translate-x-1/2 -translate-y-1/2
                     rounded-lg border border-slate-700 bg-slate-900 p-6 shadow-xl
                     data-[state=open]:animate-in data-[state=closed]:animate-out
                     data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0
                     data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95
                     data-[state=closed]:slide-out-to-left-1/2 data-[state=closed]:slide-out-to-top-[48%]
                     data-[state=open]:slide-in-from-left-1/2 data-[state=open]:slide-in-from-top-[48%]
                     duration-200"
        >
          {/* Close Button */}
          <Dialog.Close asChild>
            <button
              className="absolute right-4 top-4 rounded-sm p-1 text-slate-400
                         transition-colors hover:bg-slate-800 hover:text-slate-200
                         focus:outline-none focus:ring-2 focus:ring-slate-500 focus:ring-offset-2
                         focus:ring-offset-slate-900"
              aria-label="Close"
              onClick={handleCancel}
            >
              <X className="h-4 w-4" />
            </button>
          </Dialog.Close>

          {/* Header with Icon */}
          <div className="flex items-start gap-4">
            <div
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${
                destructive
                  ? "bg-red-500/10 text-red-500"
                  : "bg-blue-500/10 text-blue-500"
              }`}
            >
              <AlertTriangle className="h-5 w-5" />
            </div>

            <div className="flex-1">
              {/* Title */}
              <Dialog.Title className="text-lg font-semibold text-white">
                {title}
              </Dialog.Title>

              {/* Description */}
              <Dialog.Description className="mt-2 text-sm leading-relaxed text-slate-300">
                {message}
              </Dialog.Description>
            </div>
          </div>

          {/* Actions */}
          <div className="mt-6 flex justify-end gap-3">
            <button
              type="button"
              onClick={handleCancel}
              className="inline-flex items-center justify-center rounded-md px-4 py-2
                         text-sm font-medium text-slate-300
                         bg-slate-800 border border-slate-700
                         transition-colors
                         hover:bg-slate-700 hover:text-white
                         focus:outline-none focus:ring-2 focus:ring-slate-500 focus:ring-offset-2
                         focus:ring-offset-slate-900"
            >
              {cancelLabel}
            </button>

            <button
              type="button"
              onClick={handleConfirm}
              className={`inline-flex items-center justify-center rounded-md px-4 py-2
                         text-sm font-medium text-white
                         transition-colors
                         focus:outline-none focus:ring-2 focus:ring-offset-2
                         focus:ring-offset-slate-900
                         ${
                           destructive
                             ? "bg-red-600 hover:bg-red-500 focus:ring-red-500"
                             : "bg-blue-600 hover:bg-blue-500 focus:ring-blue-500"
                         }`}
            >
              {confirmLabel}
            </button>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

export default ConfirmDialog;
