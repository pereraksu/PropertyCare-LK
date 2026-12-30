
import { useRef, useState } from "react";
import type { FormEvent } from "react";

import {
  ClipboardList,
  Save,
  X,
  Loader2,
  AlertTriangle,
  LockKeyhole,
  RefreshCw,
} from "lucide-react";

import { useProperties } from "../../properties/hooks/useProperties";
import { useUnits } from "../../units/hooks/useUnits";
import { useMaintenance } from "../../maintenance/hooks/useMaintenance";
import { useContractors } from "../../contractors/hooks/useContractors";
import { useQuotations } from "../../quotations/hooks/useQuotations";

import { useWorkOrders } from "../hooks/useWorkOrders";

import type {
  WorkOrder,
  WorkOrderFormData,
  WorkOrderPriority,
  WorkOrderStatus,
} from "../types/workOrder.types";

import {
  workOrderPriorities,
  workOrderStatuses,
  formatCurrency,
} from "../types/workOrder.types";

// COMPONENT PROPS

interface WorkOrderFormProps {
  workOrder: WorkOrder | null;

  onSave: (
    data: WorkOrderFormData,
  ) => Promise<boolean>;

  onClose: () => void;

  saving?: boolean;
  error?: string | null;
}

// STYLES

const inputClass =
  "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-[#1D6B55] focus:ring-2 focus:ring-[#1D6B55]/10 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-500";

const labelClass =
  "mb-2 block text-sm font-medium text-slate-700";

const buttonClass =
  "rounded-xl px-5 py-3 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50";

// DATE HELPERS

function getToday(): string {
  const parts = new Intl.DateTimeFormat(
    "en-GB",
    {
      timeZone: "Asia/Colombo",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    },
  ).formatToParts(new Date());

  const year = parts.find(
    (part) => part.type === "year",
  )?.value;

  const month = parts.find(
    (part) => part.type === "month",
  )?.value;

  const day = parts.find(
    (part) => part.type === "day",
  )?.value;

  return `${year}-${month}-${day}`;
}

function isValidDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const date = new Date(
    `${value}T00:00:00.000Z`,
  );

  return (
    Number.isFinite(date.getTime()) &&
    date.toISOString().slice(0, 10) === value
  );
}

// INITIAL FORM DATA

function createInitialData(
  workOrder: WorkOrder | null,
): WorkOrderFormData {
  if (workOrder) {
    return {
      title: workOrder.title,

      propertyId: workOrder.propertyId,
      unitId: workOrder.unitId,
      contractorId: workOrder.contractorId,
      maintenanceRequestId:
        workOrder.maintenanceRequestId,
      quotationId: workOrder.quotationId,

      description: workOrder.description,

      priority: workOrder.priority,
      status: workOrder.status,

      startDate: workOrder.startDate,
      dueDate: workOrder.dueDate,

      estimatedCost: workOrder.estimatedCost,
      actualCost: workOrder.actualCost,
      progress: workOrder.progress,

      notes: workOrder.notes,
    };
  }

  return {
    title: "",

    propertyId: "",
    unitId: null,
    contractorId: null,
    maintenanceRequestId: null,
    quotationId: null,

    description: "",

    priority: "Medium",
    status: "Pending",

    startDate: getToday(),
    dueDate: "",

    estimatedCost: 0,
    actualCost: 0,
    progress: 0,

    notes: "",
  };
}

// FORM COMPONENT

export default function WorkOrderForm({
  workOrder,
  onSave,
  onClose,
  saving = false,
  error = null,
}: WorkOrderFormProps) {
  const [formData, setFormData] =
    useState<WorkOrderFormData>(() =>
      createInitialData(workOrder),
    );

  const [formError, setFormError] =
    useState("");

  const [submitting, setSubmitting] =
    useState(false);

  const [retrying, setRetrying] =
    useState(false);

  const [orderMode, setOrderMode] =
    useState<"direct" | "quotation">(
      workOrder?.quotationId
        ? "quotation"
        : "direct",
    );

  const submitLock = useRef(false);

  // LOAD REAL REFERENCE DATA

  const {
    properties,
    loading: propertiesLoading,
    error: propertiesError,
    fetchProperties,
  } = useProperties();

  const {
    units,
    loading: unitsLoading,
    queryError: unitsError,
    fetchUnits,
  } = useUnits();

  const {
    requests,
    loading: maintenanceLoading,
    queryError: maintenanceError,
    fetchMaintenance,
  } = useMaintenance();

  const {
    contractors,
    loading: contractorsLoading,
    queryError: contractorsError,
    fetchContractors,
  } = useContractors();

  const {
    quotations,
    loading: quotationsLoading,
    queryError: quotationsError,
    fetchQuotations,
  } = useQuotations();

  const {
    workOrders,
    loading: workOrdersLoading,
    queryError: workOrdersError,
    fetchWorkOrders,
  } = useWorkOrders();

  // DERIVED STATES

  const referenceLoading =
    propertiesLoading ||
    unitsLoading ||
    maintenanceLoading ||
    contractorsLoading ||
    quotationsLoading ||
    workOrdersLoading;

  const referenceError =
    propertiesError ||
    unitsError ||
    maintenanceError ||
    contractorsError ||
    quotationsError ||
    workOrdersError;

  const busy = saving || submitting;

  const formDisabled =
    busy || referenceLoading || retrying;

  const isQuotationBased =
    orderMode === "quotation";

  const isMaintenanceLinked =
    formData.maintenanceRequestId !== null;

  const contractorRequired =
    formData.status === "In Progress" ||
    formData.status === "Completed";

  const progressLocked =
    formData.status === "Pending" ||
    formData.status === "Completed";

  // FILTER RELATIONSHIP OPTIONS

  const filteredUnits = units.filter(
    (unit) =>
      unit.propertyId === formData.propertyId,
  );

  const filteredMaintenance = requests.filter(
    (request) =>
      request.propertyId === formData.propertyId,
  );

  const usedQuotationIds = new Set(
    workOrders
      .filter(
        (item) => item.id !== workOrder?.id,
      )
      .map((item) => item.quotationId)
      .filter(Boolean),
  );

  const availableQuotations =
    quotations.filter(
      (quotation) =>
        quotation.id === workOrder?.quotationId ||
        (
          quotation.status === "Approved" &&
          !usedQuotationIds.has(quotation.id)
        ),
    );

  const selectedQuotation =
    quotations.find(
      (quotation) =>
        quotation.id === formData.quotationId,
    );

  // RETRY REFERENCE REQUESTS

  async function retryReferences() {
    setRetrying(true);

    try {
      await Promise.all([
        fetchProperties(),
        fetchUnits(),
        fetchMaintenance(),
        fetchContractors(),
        fetchQuotations(),
        fetchWorkOrders(),
      ]);
    } finally {
      setRetrying(false);
    }
  }

  // UPDATE GENERIC FIELD

  function updateField<
    K extends keyof WorkOrderFormData,
  >(
    field: K,
    value: WorkOrderFormData[K],
  ) {
    setFormData((previous) => ({
      ...previous,
      [field]: value,
    }));

    setFormError("");
  }

  // CHANGE WORK ORDER MODE

  function handleModeChange(
    mode: "direct" | "quotation",
  ) {
    if (workOrder || busy) return;

    setOrderMode(mode);

    setFormData((previous) => ({
      ...previous,

      propertyId: "",
      unitId: null,
      contractorId: null,
      maintenanceRequestId: null,
      quotationId: null,

      estimatedCost: 0,
    }));

    setFormError("");
  }

  // PROPERTY CHANGE

  function handlePropertyChange(
    propertyId: string,
  ) {
    if (isQuotationBased) return;

    setFormData((previous) => ({
      ...previous,

      propertyId,
      unitId: null,
      maintenanceRequestId: null,
    }));

    setFormError("");
  }

  // MAINTENANCE CHANGE

  function handleMaintenanceChange(
    maintenanceRequestId: string,
  ) {
    if (isQuotationBased) return;

    const request = requests.find(
      (item) =>
        item.id === maintenanceRequestId &&
        item.propertyId === formData.propertyId,
    );

    setFormData((previous) => ({
      ...previous,

      maintenanceRequestId:
        request?.id ?? null,

      unitId: request?.unitId ?? null,
    }));

    setFormError("");
  }

  // QUOTATION CHANGE

  function handleQuotationChange(
    quotationId: string,
  ) {
    if (workOrder || busy) return;

    if (!quotationId) {
      setFormData((previous) => ({
        ...previous,

        quotationId: null,
        propertyId: "",
        unitId: null,
        contractorId: null,
        maintenanceRequestId: null,
        estimatedCost: 0,
      }));

      setFormError("");
      return;
    }

    const quotation =
      availableQuotations.find(
        (item) =>
          item.id === quotationId &&
          item.status === "Approved",
      );

    if (!quotation) {
      setFormError(
        "Please select an available approved quotation.",
      );

      return;
    }

    const request = requests.find(
      (item) =>
        item.id ===
          quotation.maintenanceRequestId &&
        item.propertyId ===
          quotation.propertyId,
    );

    if (!request) {
      setFormError(
        "The maintenance request linked to this quotation could not be found.",
      );

      return;
    }

    setFormData((previous) => ({
      ...previous,

      quotationId: quotation.id,

      propertyId: quotation.propertyId,

      maintenanceRequestId:
        quotation.maintenanceRequestId,

      contractorId: quotation.contractorId,

      unitId: request.unitId,

      estimatedCost: quotation.amount,

      title:
        previous.title.trim() ||
        quotation.title,

      description:
        previous.description.trim() ||
        quotation.description,
    }));

    setFormError("");
  }

  // STATUS AND PROGRESS

  function handleStatusChange(
    status: WorkOrderStatus,
  ) {
    setFormData((previous) => ({
      ...previous,

      status,

      progress:
        status === "Completed"
          ? 100
          : status === "Pending"
            ? 0
            : status === "In Progress"
              ? Math.min(
                  99,
                  Math.max(1, previous.progress),
                )
              : previous.progress,
    }));

    setFormError("");
  }

  // FORM VALIDATION

  function validateForm(): string | null {
    if (referenceLoading || retrying) {
      return "Please wait for reference data to load.";
    }

    if (referenceError) {
      return "Reference data could not be loaded. Please retry.";
    }

    if (!formData.title.trim()) {
      return "Please enter a work order title.";
    }

    if (formData.title.trim().length > 150) {
      return "Title cannot exceed 150 characters.";
    }

    if (
      formData.description.trim().length > 3000
    ) {
      return "Description cannot exceed 3000 characters.";
    }

    if (formData.notes.trim().length > 2000) {
      return "Notes cannot exceed 2000 characters.";
    }

    if (
      !properties.some(
        (property) =>
          property.id === formData.propertyId,
      )
    ) {
      return "Please select a valid property.";
    }

    if (
      formData.unitId !== null &&
      !filteredUnits.some(
        (unit) => unit.id === formData.unitId,
      )
    ) {
      return "Please select a valid unit for this property.";
    }

    if (
      formData.maintenanceRequestId !== null
    ) {
      const request =
        filteredMaintenance.find(
          (item) =>
            item.id ===
            formData.maintenanceRequestId,
        );

      if (!request) {
        return "Please select a valid maintenance request.";
      }

      if (request.unitId !== formData.unitId) {
        return "The unit must match the selected maintenance request.";
      }
    }

    if (
      formData.contractorId !== null &&
      !contractors.some(
        (contractor) =>
          contractor.id ===
          formData.contractorId,
      )
    ) {
      return "Please select a valid contractor.";
    }

    if (
      contractorRequired &&
      !formData.contractorId
    ) {
      return "A contractor is required for in-progress or completed work orders.";
    }

    if (isQuotationBased) {
      if (
        !selectedQuotation ||
        selectedQuotation.status !== "Approved"
      ) {
        return "Please select an approved quotation.";
      }

      if (
        usedQuotationIds.has(
          selectedQuotation.id,
        )
      ) {
        return "A work order already exists for this quotation.";
      }

      if (
        selectedQuotation.propertyId !==
          formData.propertyId ||
        selectedQuotation.maintenanceRequestId !==
          formData.maintenanceRequestId ||
        selectedQuotation.contractorId !==
          formData.contractorId
      ) {
        return "Work order relationships must match the selected quotation.";
      }

      const expectedCost = workOrder
        ? workOrder.estimatedCost
        : selectedQuotation.amount;

      if (
        formData.estimatedCost !== expectedCost
      ) {
        return "The approved estimated cost cannot be changed.";
      }
    }

    if (
      !isValidDate(formData.startDate) ||
      !isValidDate(formData.dueDate)
    ) {
      return "Please enter valid start and due dates.";
    }

    if (
      formData.dueDate < formData.startDate
    ) {
      return "Due date cannot be before the start date.";
    }

    if (
      !Number.isFinite(
        formData.estimatedCost,
      ) ||
      !Number.isFinite(formData.actualCost) ||
      formData.estimatedCost < 0 ||
      formData.actualCost < 0
    ) {
      return "Please enter valid non-negative costs.";
    }

    if (
      !Number.isSafeInteger(
        formData.progress,
      ) ||
      formData.progress < 0 ||
      formData.progress > 100
    ) {
      return "Progress must be a whole number between 0 and 100.";
    }

    if (
      formData.status === "Pending" &&
      formData.progress !== 0
    ) {
      return "Pending work orders must have 0% progress.";
    }

    if (
      formData.status === "In Progress" &&
      (
        formData.progress < 1 ||
        formData.progress > 99
      )
    ) {
      return "In-progress work orders must have progress between 1% and 99%.";
    }

    if (
      formData.status === "Completed" &&
      formData.progress !== 100
    ) {
      return "Completed work orders must have 100% progress.";
    }

    return null;
  }

  // SUBMIT FORM

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    if (busy || submitLock.current) return;

    setFormError("");

    const validationError = validateForm();

    if (validationError) {
      setFormError(validationError);
      return;
    }

    submitLock.current = true;
    setSubmitting(true);

    try {
      const saved = await onSave({
        ...formData,

        title: formData.title.trim(),

        description:
          formData.description.trim(),

        notes: formData.notes.trim(),

        quotationId: isQuotationBased
          ? formData.quotationId
          : null,
      });

      if (!saved) {
        setFormError(
          "Unable to save the work order. Please review the error and try again.",
        );
      }
    } catch (submitError) {
      setFormError(
        submitError instanceof Error
          ? submitError.message
          : "An unexpected error occurred.",
      );
    } finally {
      submitLock.current = false;
      setSubmitting(false);
    }
  }

  // SAFE CLOSE

  function handleClose() {
    if (busy || submitLock.current) return;

    onClose();
  }

  // RENDER

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="work-order-form-title"
        className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
      >
        {/* HEADER */}

        <div className="flex items-center justify-between border-b border-slate-200 p-5 sm:p-6">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-[#E9F4EF] p-3 text-[#1D6B55]">
              <ClipboardList size={23} />
            </div>

            <div>
              <h2
                id="work-order-form-title"
                className="text-lg font-bold text-[#123B32]"
              >
                {workOrder
                  ? "Edit Work Order"
                  : "Add Work Order"}
              </h2>

              <p className="mt-1 text-xs text-slate-500">
                Manage work order details and relationships.
              </p>
            </div>
          </div>

          <button
            type="button"
            disabled={busy}
            onClick={handleClose}
            aria-label="Close form"
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 disabled:opacity-50"
          >
            <X size={21} />
          </button>
        </div>

        {/* FORM */}

        <form
          onSubmit={handleSubmit}
          className="flex min-h-0 flex-1 flex-col"
        >
          <div className="space-y-5 overflow-y-auto p-5 sm:p-6">

            {/* REFERENCE LOADING */}

            {(referenceLoading || retrying) && (
              <div
                role="status"
                className="flex items-center gap-3 rounded-xl bg-[#E9F4EF] p-4 text-sm text-[#1D6B55]"
              >
                <Loader2
                  size={19}
                  className="animate-spin"
                />

                Loading reference data...
              </div>
            )}

            {/* REFERENCE ERROR */}

            {referenceError && (
              <div
                role="alert"
                className="space-y-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
              >
                <div className="flex items-center gap-2">
                  <AlertTriangle size={19} />

                  {referenceError}
                </div>

                <button
                  type="button"
                  disabled={busy || retrying}
                  onClick={() => {
                    void retryReferences();
                  }}
                  className="flex items-center gap-2 font-semibold disabled:opacity-50"
                >
                  <RefreshCw
                    size={16}
                    className={
                      retrying
                        ? "animate-spin"
                        : ""
                    }
                  />

                  Retry
                </button>
              </div>
            )}

            {/* VALIDATION / API ERROR */}

            {(error || formError) && (
              <div
                role="alert"
                className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700"
              >
                {error || formError}
              </div>
            )}

            <fieldset
              disabled={
                formDisabled ||
                Boolean(referenceError)
              }
              className="min-w-0 space-y-5"
            >
              {/* ORDER TYPE */}

              <div>
                <span className={labelClass}>
                  Work Order Type
                </span>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {(
                    [
                      {
                        value: "direct",
                        title: "Direct Work Order",
                        description:
                          "Create without a quotation.",
                      },
                      {
                        value: "quotation",
                        title: "Quotation-based",
                        description:
                          "Create from an approved quotation.",
                      },
                    ] as const
                  ).map((mode) => (
                    <button
                      key={mode.value}
                      type="button"
                      disabled={Boolean(workOrder)}
                      aria-pressed={
                        orderMode === mode.value
                      }
                      onClick={() =>
                        handleModeChange(mode.value)
                      }
                      className={`rounded-xl border p-4 text-left transition disabled:cursor-not-allowed ${
                        orderMode === mode.value
                          ? "border-[#1D6B55] bg-[#E9F4EF]"
                          : "border-slate-200 bg-white hover:bg-slate-50"
                      }`}
                    >
                      <p className="text-sm font-semibold text-[#123B32]">
                        {mode.title}
                      </p>

                      <p className="mt-1 text-xs text-slate-500">
                        {mode.description}
                      </p>
                    </button>
                  ))}
                </div>

                {workOrder && (
                  <p className="mt-2 text-xs text-slate-500">
                    Work order type cannot be changed after creation.
                  </p>
                )}
              </div>

              {/* QUOTATION SELECT */}

              {isQuotationBased && (
                <div className="space-y-3 rounded-xl border border-emerald-200 bg-[#F3F8F5] p-4">
                  <label className="block">
                    <span className={labelClass}>
                      Approved Quotation *
                    </span>

                    <select
                      required
                      disabled={Boolean(workOrder)}
                      value={
                        formData.quotationId ?? ""
                      }
                      onChange={(event) =>
                        handleQuotationChange(
                          event.target.value,
                        )
                      }
                      className={inputClass}
                    >
                      <option value="">
                        Select approved quotation
                      </option>

                      {availableQuotations.map(
                        (quotation) => (
                          <option
                            key={quotation.id}
                            value={quotation.id}
                          >
                            {quotation.title} —{" "}
                            {formatCurrency(
                              quotation.amount,
                            )}
                          </option>
                        ),
                      )}
                    </select>
                  </label>

                  {!workOrder &&
                    availableQuotations.length === 0 && (
                      <p className="text-xs text-amber-700">
                        No unused approved quotations are available.
                      </p>
                    )}

                  {selectedQuotation && (
                    <div className="space-y-1 text-xs text-slate-600">
                      <p>
                        Property:{" "}
                        {selectedQuotation.property}
                      </p>

                      <p>
                        Contractor:{" "}
                        {selectedQuotation.contractor}
                      </p>

                      <p>
                        Approved amount:{" "}
                        <strong className="text-[#123B32]">
                          {formatCurrency(
                            selectedQuotation.amount,
                          )}
                        </strong>
                      </p>
                    </div>
                  )}

                  <div className="flex items-start gap-2 text-xs text-[#1D6B55]">
                    <LockKeyhole
                      size={15}
                      className="shrink-0"
                    />

                    Property, maintenance, unit,
                    contractor and estimated cost
                    are controlled by the quotation.
                  </div>
                </div>
              )}

              {/* TITLE */}

              <label className="block">
                <span className={labelClass}>
                  Work Order Title *
                </span>

                <input
                  required
                  maxLength={150}
                  value={formData.title}
                  onChange={(event) =>
                    updateField(
                      "title",
                      event.target.value,
                    )
                  }
                  placeholder="Enter work order title"
                  className={inputClass}
                />
              </label>

              {/* PROPERTY / UNIT */}

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <label>
                  <span className={labelClass}>
                    Property *
                  </span>

                  <select
                    required
                    disabled={isQuotationBased}
                    value={formData.propertyId}
                    onChange={(event) =>
                      handlePropertyChange(
                        event.target.value,
                      )
                    }
                    className={inputClass}
                  >
                    <option value="">
                      Select property
                    </option>

                    {properties.map((property) => (
                      <option
                        key={property.id}
                        value={property.id}
                      >
                        {property.name}
                      </option>
                    ))}
                  </select>
                </label>

                <label>
                  <span className={labelClass}>
                    Unit
                  </span>

                  <select
                    disabled={
                      !formData.propertyId ||
                      isQuotationBased ||
                      isMaintenanceLinked
                    }
                    value={formData.unitId ?? ""}
                    onChange={(event) =>
                      updateField(
                        "unitId",
                        event.target.value || null,
                      )
                    }
                    className={inputClass}
                  >
                    <option value="">
                      Common Area
                    </option>

                    {filteredUnits.map((unit) => (
                      <option
                        key={unit.id}
                        value={unit.id}
                      >
                        {unit.unitNumber}
                      </option>
                    ))}
                  </select>

                  {isMaintenanceLinked && (
                    <p className="mt-1 text-xs text-slate-500">
                      Unit is determined by the maintenance request.
                    </p>
                  )}
                </label>
              </div>

              {/* MAINTENANCE */}

              <label className="block">
                <span className={labelClass}>
                  Maintenance Request
                </span>

                <select
                  disabled={
                    !formData.propertyId ||
                    isQuotationBased
                  }
                  value={
                    formData.maintenanceRequestId ??
                    ""
                  }
                  onChange={(event) =>
                    handleMaintenanceChange(
                      event.target.value,
                    )
                  }
                  className={inputClass}
                >
                  <option value="">
                    No maintenance request
                  </option>

                  {filteredMaintenance.map(
                    (request) => (
                      <option
                        key={request.id}
                        value={request.id}
                      >
                        {request.title} —{" "}
                        {request.unit}
                      </option>
                    ),
                  )}
                </select>
              </label>

              {/* CONTRACTOR */}

              <label className="block">
                <span className={labelClass}>
                  Assigned Contractor
                  {contractorRequired ? " *" : ""}
                </span>

                <select
                  required={contractorRequired}
                  disabled={isQuotationBased}
                  value={
                    formData.contractorId ?? ""
                  }
                  onChange={(event) =>
                    updateField(
                      "contractorId",
                      event.target.value || null,
                    )
                  }
                  className={inputClass}
                >
                  <option value="">
                    Not assigned
                  </option>

                  {contractors.map(
                    (contractor) => (
                      <option
                        key={contractor.id}
                        value={contractor.id}
                      >
                        {contractor.name} —{" "}
                        {contractor.company} (
                        {contractor.status})
                      </option>
                    ),
                  )}
                </select>
              </label>

              {/* DESCRIPTION */}

              <label className="block">
                <span className={labelClass}>
                  Description
                </span>

                <textarea
                  rows={3}
                  maxLength={3000}
                  value={formData.description}
                  onChange={(event) =>
                    updateField(
                      "description",
                      event.target.value,
                    )
                  }
                  placeholder="Describe the required work"
                  className={inputClass}
                />
              </label>

              {/* PRIORITY / STATUS */}

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <label>
                  <span className={labelClass}>
                    Priority
                  </span>

                  <select
                    value={formData.priority}
                    onChange={(event) =>
                      updateField(
                        "priority",
                        event.target
                          .value as WorkOrderPriority,
                      )
                    }
                    className={inputClass}
                  >
                    {workOrderPriorities.map(
                      (priority) => (
                        <option
                          key={priority}
                          value={priority}
                        >
                          {priority}
                        </option>
                      ),
                    )}
                  </select>
                </label>

                <label>
                  <span className={labelClass}>
                    Status
                  </span>

                  <select
                    value={formData.status}
                    onChange={(event) =>
                      handleStatusChange(
                        event.target
                          .value as WorkOrderStatus,
                      )
                    }
                    className={inputClass}
                  >
                    {workOrderStatuses.map(
                      (status) => (
                        <option
                          key={status}
                          value={status}
                        >
                          {status}
                        </option>
                      ),
                    )}
                  </select>
                </label>
              </div>

              {/* DATES */}

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <label>
                  <span className={labelClass}>
                    Start Date *
                  </span>

                  <input
                    required
                    type="date"
                    value={formData.startDate}
                    onChange={(event) =>
                      updateField(
                        "startDate",
                        event.target.value,
                      )
                    }
                    className={inputClass}
                  />
                </label>

                <label>
                  <span className={labelClass}>
                    Due Date *
                  </span>

                  <input
                    required
                    type="date"
                    min={formData.startDate}
                    value={formData.dueDate}
                    onChange={(event) =>
                      updateField(
                        "dueDate",
                        event.target.value,
                      )
                    }
                    className={inputClass}
                  />
                </label>
              </div>

              {/* COSTS */}

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <label>
                  <span className={labelClass}>
                    Estimated Cost (Rs.)
                  </span>

                  <input
                    required
                    type="number"
                    min={0}
                    step="any"
                    readOnly={isQuotationBased}
                    value={formData.estimatedCost}
                    onChange={(event) =>
                      updateField(
                        "estimatedCost",
                        Number(event.target.value),
                      )
                    }
                    className={`${inputClass} ${
                      isQuotationBased
                        ? "bg-slate-100"
                        : ""
                    }`}
                  />

                  {isQuotationBased && (
                    <span className="mt-1 flex items-center gap-1 text-xs text-[#1D6B55]">
                      <LockKeyhole size={13} />

                      Approved quotation amount
                    </span>
                  )}
                </label>

                <label>
                  <span className={labelClass}>
                    Actual Cost (Rs.)
                  </span>

                  <input
                    required
                    type="number"
                    min={0}
                    step="any"
                    value={formData.actualCost}
                    onChange={(event) =>
                      updateField(
                        "actualCost",
                        Number(event.target.value),
                      )
                    }
                    className={inputClass}
                  />
                </label>
              </div>

              {/* PROGRESS */}

              <div className="rounded-xl bg-[#F3F8F5] p-4">
                <label>
                  <span className="mb-3 flex items-center justify-between text-sm font-semibold text-[#123B32]">
                    Work Progress

                    <span>
                      {formData.progress}%
                    </span>
                  </span>

                  <input
                    type="range"
                    min={
                      formData.status ===
                      "In Progress"
                        ? 1
                        : 0
                    }
                    max={
                      formData.status ===
                      "In Progress"
                        ? 99
                        : 100
                    }
                    step={1}
                    disabled={progressLocked}
                    value={formData.progress}
                    onChange={(event) =>
                      updateField(
                        "progress",
                        Number(event.target.value),
                      )
                    }
                    className="w-full accent-[#1D6B55] disabled:cursor-not-allowed disabled:opacity-60"
                  />
                </label>

                <div className="mt-2 flex justify-between text-xs text-slate-400">
                  <span>0%</span>
                  <span>50%</span>
                  <span>100%</span>
                </div>

                <p className="mt-3 text-xs text-slate-500">
                  {formData.status === "Pending"
                    ? "Pending work orders automatically use 0% progress."
                    : formData.status === "Completed"
                      ? "Completed work orders automatically use 100% progress."
                      : formData.status === "In Progress"
                        ? "Set progress between 1% and 99%."
                        : "Record progress at the time of cancellation."}
                </p>
              </div>

              {/* NOTES */}

              <label className="block">
                <span className={labelClass}>
                  Additional Notes
                </span>

                <textarea
                  rows={3}
                  maxLength={2000}
                  value={formData.notes}
                  onChange={(event) =>
                    updateField(
                      "notes",
                      event.target.value,
                    )
                  }
                  placeholder="Enter additional notes"
                  className={inputClass}
                />
              </label>
            </fieldset>
          </div>

          {/* FOOTER */}

          <div className="flex flex-wrap justify-end gap-3 border-t border-slate-200 bg-white p-5">
            <button
              type="button"
              disabled={busy}
              onClick={handleClose}
              className={`${buttonClass} border border-slate-200 text-slate-600 hover:bg-slate-50`}
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={
                formDisabled ||
                Boolean(referenceError) ||
                (
                  isQuotationBased &&
                  !formData.quotationId
                )
              }
              className={`${buttonClass} flex items-center gap-2 bg-[#123B32] text-white hover:bg-[#1D6B55]`}
            >
              {busy ? (
                <Loader2
                  size={17}
                  className="animate-spin"
                />
              ) : (
                <Save size={17} />
              )}

              {busy
                ? "Saving..."
                : workOrder
                  ? "Update Work Order"
                  : "Save Work Order"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
