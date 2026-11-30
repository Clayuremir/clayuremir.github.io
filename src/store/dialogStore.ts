"use client";

import { create } from "zustand";

/** The studio's modal dialogs: the quotation request and "Start a new design". */
export type StudioDialog = "quote" | "new" | null;

interface DialogState {
  dialog: StudioDialog;
  setDialog: (dialog: StudioDialog) => void;
}

export const useDialogStore = create<DialogState>()((set) => ({
  dialog: null,
  setDialog: (dialog) => set({ dialog }),
}));
