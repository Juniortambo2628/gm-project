"use client";

import { useState } from "react";
import { Dialog } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Loader2, AlertTriangle } from "lucide-react";

interface ConfirmDeleteDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void | Promise<void>;
  title?: string;
  description?: string;
  confirmText?: string;
}

export function ConfirmDeleteDialog({
  isOpen,
  onClose,
  onConfirm,
  title = "Confirm deletion",
  description = "Are you sure you want to delete this item? This action cannot be undone.",
  confirmText = "Delete",
}: ConfirmDeleteDialogProps) {
  const [isDeleting, setIsDeleting] = useState(false);

  const handleConfirm = async () => {
    setIsDeleting(true);
    try {
      await onConfirm();
    } finally {
      setIsDeleting(false);
      onClose();
    }
  };

  return (
    <Dialog
      isOpen={isOpen}
      onClose={onClose}
      title={title}
      description={description}
      icon={AlertTriangle}
      tone="destructive"
      maxWidth="md"
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={isDeleting} className="rounded-xl px-6 h-11 font-bold" data-autofocus>
            Cancel
          </Button>
          <Button
            onClick={handleConfirm}
            disabled={isDeleting}
            className="rounded-xl px-6 h-11 font-bold bg-destructive text-white hover:bg-destructive/90"
          >
            {isDeleting ? (
              <><Loader2 className="animate-spin mr-2" size={16} /> Deleting...</>
            ) : (
              confirmText
            )}
          </Button>
        </>
      }
    />
  );
}
