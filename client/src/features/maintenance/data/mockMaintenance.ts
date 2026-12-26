
import type {
  MaintenanceRequest,
} from "../types/maintenance.types";

export const mockMaintenance: MaintenanceRequest[] = [
  {
    id: "MNT-001",
    title: "Water leakage",
    property: "Green Valley Residence",
    unit: "Unit A-102",
    category: "Plumbing",
    description: "Water leakage from the bathroom pipe.",
    priority: "High",
    status: "Pending",
    reportedDate: "2026-12-25",
    assignedTo: "",
    estimatedCost: 15000,
  },
  {
    id: "MNT-002",
    title: "Electrical socket repair",
    property: "Ocean View Villa",
    unit: "Main Unit",
    category: "Electrical",
    description: "Replace damaged electrical sockets.",
    priority: "Urgent",
    status: "In Progress",
    reportedDate: "2026-12-24",
    assignedTo: "ABC Electrical Services",
    estimatedCost: 8500,
  },
  {
    id: "MNT-003",
    title: "Wall painting",
    property: "City Centre Plaza",
    unit: "Unit C-101",
    category: "Painting",
    description: "Repaint the interior office walls.",
    priority: "Low",
    status: "Completed",
    reportedDate: "2026-12-20",
    assignedTo: "Lanka Painting Services",
    estimatedCost: 35000,
  },
  {
    id: "MNT-004",
    title: "Roof inspection",
    property: "Palm Garden House",
    unit: "Main Unit",
    category: "Structural",
    description: "Inspect roof damage after heavy rain.",
    priority: "High",
    status: "Pending",
    reportedDate: "2026-12-23",
    assignedTo: "",
    estimatedCost: 45000,
  },
  {
    id: "MNT-005",
    title: "Air conditioner servicing",
    property: "Metro Business Centre",
    unit: "Unit M-201",
    category: "HVAC",
    description: "Routine air conditioning maintenance.",
    priority: "Medium",
    status: "In Progress",
    reportedDate: "2026-12-22",
    assignedTo: "Cool Air Engineering",
    estimatedCost: 12000,
  },
  {
    id: "MNT-006",
    title: "Common area cleaning",
    property: "Sunset Apartments",
    unit: "Common Area",
    category: "Cleaning",
    description: "Deep cleaning of shared corridors.",
    priority: "Low",
    status: "Completed",
    reportedDate: "2026-12-19",
    assignedTo: "Clean Lanka Services",
    estimatedCost: 6500,
  },
];

export const propertyUnits: Record<string, string[]> = {
  "Green Valley Residence": [
    "Unit A-101",
    "Unit A-102",
    "Common Area",
  ],
  "Ocean View Villa": ["Main Unit"],
  "City Centre Plaza": [
    "Unit C-101",
    "Unit C-102",
    "Common Area",
  ],
  "Palm Garden House": ["Main Unit"],
  "Metro Business Centre": [
    "Unit M-201",
    "Unit M-202",
    "Common Area",
  ],
  "Sunset Apartments": [
    "Unit S-101",
    "Unit S-102",
    "Common Area",
  ],
};

export const maintenanceCategories = [
  "Plumbing",
  "Electrical",
  "Structural",
  "Painting",
  "Cleaning",
  "HVAC",
  "Other",
] as const;

export const maintenancePriorities = [
  "Low",
  "Medium",
  "High",
  "Urgent",
] as const;

export const maintenanceStatuses = [
  "Pending",
  "In Progress",
  "Completed",
] as const;

export const statusColors = {
  Pending: "bg-amber-50 text-amber-700",
  "In Progress": "bg-blue-50 text-blue-700",
  Completed: "bg-emerald-50 text-emerald-700",
};

export const priorityColors = {
  Low: "bg-slate-100 text-slate-600",
  Medium: "bg-blue-50 text-blue-700",
  High: "bg-orange-50 text-orange-700",
  Urgent: "bg-red-50 text-red-700",
};
