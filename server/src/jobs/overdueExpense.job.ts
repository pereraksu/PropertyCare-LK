import Expense from "../modules/expenses/expense.model.js";
import { notifyManagement } from "../modules/notifications/notification.events.js";

const INTERVAL_MS = 15 * 60 * 1000;

let timer: ReturnType<typeof setInterval> | undefined;
let running: Promise<void> | undefined;
let stopping = false;

// Expenses store calendar dates as UTC midnight, so compare against
// the Sri Lankan calendar day represented in the same format.
function getToday(): Date {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Colombo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());

  const year = parts.find((part) => part.type === "year")?.value;
  const month = parts.find((part) => part.type === "month")?.value;
  const day = parts.find((part) => part.type === "day")?.value;

  if (!year || !month || !day) {
    throw new Error("Failed to calculate the current date.");
  }

  return new Date(`${year}-${month}-${day}T00:00:00.000Z`);
}

async function checkOverdueExpenses(): Promise<void> {
  const today = getToday();
  let checked = 0;

  const cursor = Expense.find({
    paymentStatus: "Pending",
    dueDate: { $type: "date", $lt: today },
  }).select("_id dueDate").cursor();

  try {
    for await (const expense of cursor) {
      if (stopping) break;
      if (!expense.dueDate) continue;

      // Recheck the current record in case it was paid, deleted,
      // or rescheduled while the scan was running.
      const current = await Expense.findOne({
        _id: expense._id,
        paymentStatus: "Pending",
        dueDate: expense.dueDate,
      }).select("_id title amount dueDate");

      if (stopping) break;
      if (!current?.dueDate) continue;

      const expenseId = current._id.toString();
      const dueDate = current.dueDate.toISOString().slice(0, 10);
      checked++;

      // Same event key used by expense.service.ts. The notification
      // service and unique index deduplicate per recipient, including
      // notifications delivered by create/update expense operations.
      await notifyManagement({
        title: "Expense payment overdue",
        message: `"${current.title}" is overdue. Amount: Rs. ${current.amount.toLocaleString("en-LK")}. Due date: ${dueDate}.`,
        category: "Expense",
        priority: "High",
        entityId: expenseId,
        entityType: "Expense",
        eventKey: `expense:${expenseId}:overdue:${dueDate}`,
      });
    }
  } finally {
    await cursor.close();
  }

  console.log(
    `[Overdue Expense Job] Checked ${checked} overdue expense(s).`,
  );
}

function runCheck(): void {
  if (stopping || running) return;

  running = checkOverdueExpenses()
    .catch((error: unknown) => {
      console.error("[Overdue Expense Job] Check failed:", error);
    })
    .finally(() => {
      running = undefined;
    });
}

export function startOverdueExpenseJob(): void {
  if (timer || running) return;

  stopping = false;
  timer = setInterval(runCheck, INTERVAL_MS);
  timer.unref();

  console.log("[Overdue Expense Job] Started (every 15 minutes).");
  runCheck();
}

export async function stopOverdueExpenseJob(): Promise<void> {
  stopping = true;

  if (timer) {
    clearInterval(timer);
    timer = undefined;
  }

  // Let the current operation finish before MongoDB disconnects.
  await running;
}
