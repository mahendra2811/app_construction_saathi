export const roleLabels = {
  owner: "Owner",
  site_manager: "Site Manager",
  accountant: "Accountant",
  supervisor: "Supervisor",
  driver: "Driver",
  worker: "Worker",
};

export type Role = keyof typeof roleLabels;
export type Workspace = {
  grant_id: string;
  company_id: string;
  company_name: string;
  company_username: string;
  role: Role;
  site_id: string | null;
  site_name: string | null;
};
