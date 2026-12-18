export const colors = {
  page: "#f0f4fb",
  surface: "#ffffff",
  sunken: "#e6eaf2",
  border: "#dbe2ee",
  strongBorder: "#bcc6d8",
  ink: "#101828",
  secondary: "#3d4759",
  muted: "#59657e",
  chrome: "#dfe9f7",
  chromeBorder: "#c3d5ec",
  primary: "#1d4e86",
  primaryDark: "#163a63",
  primaryTint: "#dde8f6",
  primaryBorder: "#bcd2ea",
  danger: "#b3261e",
  dangerTint: "#fdecea",
  dangerBorder: "#f3c4c0",
  pending: "#8a5200",
  pendingTint: "#fdf3e3",
  pendingBorder: "#f2d6a4",
  success: "#356418",
  successTint: "#eef5e7",
  successBorder: "#c9dfb2",
  moneyIn: "#1c7b64",
} as const;

export const categories = {
  fleet: { ink: "#1d4e86", background: "#dfe6ee", border: "#b2c3d6", icon: "truck" },
  fuel: { ink: "#865f09", background: "#eee9dd", border: "#d6c9ab", icon: "gas-pump" },
  materials: { ink: "#aa451a", background: "#f3e5df", border: "#e2c0b1", icon: "package" },
  progress: { ink: "#356418", background: "#e3e9df", border: "#bacab0", icon: "clipboard-text" },
  khata: { ink: "#63459a", background: "#e9e5f1", border: "#cac0dd", icon: "notebook" },
  money: { ink: "#9c2350", background: "#f1e0e6", border: "#ddb4c4", icon: "wallet" },
  vendors: { ink: "#68411f", background: "#eae4e0", border: "#ccbeb3", icon: "storefront" },
  people: { ink: "#0c6b85", background: "#ddeaee", border: "#accdd6", icon: "users" },
  complaints: { ink: "#96380f", background: "#f0e3dd", border: "#dbbbad", icon: "warning-circle" },
  sites: { ink: "#45516b", background: "#e5e7ea", border: "#c0c4cd", icon: "buildings" },
  reports: { ink: "#7d4a00", background: "#ede6db", border: "#d3c1a8", icon: "chart-bar" },
} as const;

export type Category = keyof typeof categories;
export const font = {
  regular: "SaathiInter",
  medium: "SaathiInterMedium",
  semibold: "SaathiInterSemibold",
  bold: "SaathiInterBold",
} as const;
