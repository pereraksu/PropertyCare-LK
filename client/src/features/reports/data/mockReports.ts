import type {
  ReportRecord,
  ChartItem,
  ContractorPerformanceRecord,
} from "../types/report.types";

export const mockReports: ReportRecord[] = [
  {
    id: "EXP-001",
    title: "Water Leakage Repair",
    property: "Green Valley Residence",
    contractor: "Lanka Plumbing Solutions",
    category: "Plumbing",
    date: "2026-12-25",
    amount: 15000,
    status: "Pending",
  },
  {
    id: "EXP-002",
    title: "Electrical Socket Repair",
    property: "Ocean View Villa",
    contractor: "ABC Electrical Services",
    category: "Electrical",
    date: "2026-12-24",
    amount: 4000,
    status: "Paid",
  },
  {
    id: "EXP-003",
    title: "Interior Wall Painting",
    property: "City Centre Plaza",
    contractor: "Lanka Painting Services",
    category: "Painting",
    date: "2026-12-23",
    amount: 34000,
    status: "Paid",
  },
  {
    id: "EXP-004",
    title: "Roof Inspection",
    property: "Palm Garden House",
    contractor: "ABC Construction Services",
    category: "Construction",
    date: "2026-12-18",
    amount: 5000,
    status: "Overdue",
  },
  {
    id: "EXP-005",
    title: "Air Conditioner Servicing",
    property: "Metro Business Centre",
    contractor: "Cool Air Engineering",
    category: "Maintenance",
    date: "2026-12-22",
    amount: 6000,
    status: "Pending",
  },
  {
    id: "EXP-006",
    title: "Common Area Cleaning",
    property: "Sunset Apartments",
    contractor: "Clean Lanka Services",
    category: "Cleaning",
    date: "2026-12-19",
    amount: 6500,
    status: "Paid",
  },
];

export const mockOccupancy: ChartItem[] = [
  {
    name: "Occupied",
    value: 4,
    color: "#1D6B55",
  },
  {
    name: "Vacant",
    value: 3,
    color: "#3B82F6",
  },
  {
    name: "Under Maintenance",
    value: 1,
    color: "#F59E0B",
  },
];

export const mockMaintenanceStatus: ChartItem[] = [
  {
    name: "Pending",
    value: 2,
    color: "#F59E0B",
  },
  {
    name: "In Progress",
    value: 2,
    color: "#3B82F6",
  },
  {
    name: "Completed",
    value: 2,
    color: "#1D6B55",
  },
];

export const mockContractorPerformance:
  ContractorPerformanceRecord[] = [
    {
      id: "CON-001",
      name: "Kasun Perera",
      specialization: "Electrical",
      completedJobs: 24,
      totalJobs: 28,
      rating: 4.8,
    },
    {
      id: "CON-002",
      name: "Nimal Fernando",
      specialization: "Plumbing",
      completedJobs: 38,
      totalJobs: 40,
      rating: 4.9,
    },
    {
      id: "CON-003",
      name: "Amal Silva",
      specialization: "Painting",
      completedJobs: 19,
      totalJobs: 22,
      rating: 4.5,
    },
    {
      id: "CON-004",
      name: "Ruwan Jayasinghe",
      specialization: "HVAC",
      completedJobs: 32,
      totalJobs: 36,
      rating: 4.7,
    },
    {
      id: "CON-005",
      name: "Saman Kumara",
      specialization: "Cleaning",
      completedJobs: 42,
      totalJobs: 45,
      rating: 4.6,
    },
    {
      id: "CON-006",
      name: "Dinesh Bandara",
      specialization: "Construction",
      completedJobs: 51,
      totalJobs: 55,
      rating: 4.8,
    },
  ];