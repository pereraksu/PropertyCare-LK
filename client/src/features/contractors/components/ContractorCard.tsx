import {
  Users,
  Phone,
  Mail,
  MapPin,
  Briefcase,
  Star,
  CheckCircle2,
  Eye,
  Pencil,
  Trash2,
} from "lucide-react";

import type {
  Contractor,
  ContractorStatus,
} from "../types/contractor.types";

interface ContractorCardProps {
  contractor: Contractor;
  canEdit: boolean;
  canDelete: boolean;
  onView: (contractor: Contractor) => void;
  onEdit: (contractor: Contractor) => void;
  onDelete: (contractor: Contractor) => void;
}

const statusColors: Record<ContractorStatus, string> = {
  Available: "bg-emerald-50 text-emerald-600",
  Busy: "bg-amber-50 text-amber-600",
  Inactive: "bg-slate-100 text-slate-500",
};

export default function ContractorCard({
  contractor,
  canEdit,
  canDelete,
  onView,
  onEdit,
  onDelete,
}: ContractorCardProps) {
  return (
    <article className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:shadow-md">
      {/* Contractor Cover */}
      <div className="flex h-36 items-center justify-center bg-[#E9F4EF]">
        <Users size={44} className="text-[#1D6B55]" />
      </div>

      <div className="p-5">
        {/* ID and Status */}
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-medium text-slate-400">
            #{contractor.id.slice(-8).toUpperCase()}
          </span>

          <span
            className={
              "rounded-full px-3 py-1 text-xs font-semibold " +
              statusColors[contractor.status]
            }
          >
            {contractor.status}
          </span>
        </div>

        {/* Contractor Information */}
        <h3 className="mt-4 text-lg font-bold text-[#123B32]">
          {contractor.name}
        </h3>

        <p className="mt-1 text-sm text-slate-500">
          {contractor.company}
        </p>

        <div className="mt-5 grid grid-cols-2 gap-3">
          <div className="rounded-xl bg-slate-50 p-3">
            <p className="text-xs text-slate-400">
              Specialization
            </p>

            <p className="mt-1 text-sm font-semibold text-slate-700">
              {contractor.specialization}
            </p>
          </div>

          <div className="rounded-xl bg-slate-50 p-3">
            <div className="flex items-center gap-1 text-xs text-slate-400">
              <Briefcase size={14} />
              Experience
            </div>

            <p className="mt-1 text-sm font-semibold text-slate-700">
              {contractor.experience} Years
            </p>
          </div>
        </div>

        {/* Contact Information */}
        <div className="mt-5 space-y-3 text-sm text-slate-500">
          <div className="flex items-center gap-2">
            <Phone size={16} className="shrink-0" />
            <span>{contractor.phone}</span>
          </div>

          <div className="flex items-center gap-2">
            <Mail size={16} className="shrink-0" />
            <span className="wrap-break-word">
              {contractor.email}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <MapPin size={16} className="shrink-0" />
            <span>{contractor.address}</span>
          </div>
        </div>

        {/* Performance */}
        <div className="mt-5 grid grid-cols-2 gap-3">
          <div className="rounded-xl bg-[#F3F8F5] p-3">
            <div className="flex items-center gap-1 text-xs text-[#1D6B55]">
              <CheckCircle2 size={14} />
              Completed Jobs
            </div>

            <p className="mt-2 text-xl font-bold text-[#123B32]">
              {contractor.completedJobs}
            </p>
          </div>

          <div className="rounded-xl bg-amber-50 p-3">
            <div className="flex items-center gap-1 text-xs text-amber-600">
              <Star size={14} />
              Rating
            </div>

            <p className="mt-2 text-xl font-bold text-amber-700">
              {contractor.rating.toFixed(1)}
              <span className="ml-1 text-xs font-normal">
                / 5
              </span>
            </p>
          </div>
        </div>

        {/* Actions */}
        <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
          <button
            type="button"
            onClick={() => onView(contractor)}
            className="flex items-center gap-2 text-sm font-semibold text-[#1D6B55] hover:underline"
          >
            <Eye size={17} />
            View Details
          </button>

          <div className="flex items-center gap-2">
            {canEdit && (
            <button
              type="button"
              aria-label="Edit contractor"
              title="Edit contractor"
              onClick={() => onEdit(contractor)}
              className="rounded-lg p-2 text-blue-600 transition hover:bg-blue-50"
            >
              <Pencil size={17} />
            </button>
            )}

            {canDelete && (
            <button
              type="button"
              aria-label="Delete contractor"
              title="Delete contractor"
              onClick={() => onDelete(contractor)}
              className="rounded-lg p-2 text-red-600 transition hover:bg-red-50"
            >
              <Trash2 size={17} />
            </button>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
