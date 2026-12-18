export const expenseCategories = [
  { id: "FOOD", name: "Food" },
  { id: "SUPPLIES", name: "Supplies" },
  { id: "TRANSPORT", name: "Transport" },
  { id: "LABOUR", name: "Labour" },
  { id: "REPAIR", name: "Repair" },
  { id: "MISC", name: "Other" },
];

export const dateRoles = ["site_manager", "supervisor", "driver", "worker"] as const;
export type ExpensePolicy = {
  requestCapPaise: string;
  supervisorDirectLimitPaise: string;
  requestBackdateDays: number;
  roleBackdateDays: Partial<Record<(typeof dateRoles)[number], number | null>>;
  categories: { id: string; name: string; enabled: boolean }[];
  subcategories: { category: string; name: string }[];
  showNote: boolean;
  showProof: boolean;
  vendorCredit: boolean;
};
