import { create } from "zustand";
import { ContractFormData, SessionMemberForm } from "@/types/contract";

interface ContractFormStore {
  step: number;
  formData: Partial<ContractFormData>;
  setStep: (step: number) => void;
  setFormData: (data: Partial<ContractFormData>) => void;
  updateMembers: (members: SessionMemberForm[]) => void;
  reset: () => void;
}

const defaultMembers: SessionMemberForm[] = [
  { name: "나 (리더)", instrument: "피아노", pay_amount: 0, tax_type: "3.3", role: "리더" },
];

export const useContractFormStore = create<ContractFormStore>((set) => ({
  step: 1,
  formData: {
    set_count: 2,
    free_cancel_days: 7,
    penalty_rate: 0.3,
    payment_due_option: "same_day",
    members: defaultMembers,
  },
  setStep: (step) => set({ step }),
  setFormData: (data) =>
    set((state) => ({ formData: { ...state.formData, ...data } })),
  updateMembers: (members) =>
    set((state) => ({ formData: { ...state.formData, members } })),
  reset: () =>
    set({
      step: 1,
      formData: {
        set_count: 2,
        free_cancel_days: 7,
        penalty_rate: 0.3,
        payment_due_option: "same_day",
        members: defaultMembers,
      },
    }),
}));
