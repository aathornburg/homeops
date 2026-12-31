import dayjs from "dayjs";
import { Archive, Ban, Circle, CircleCheck, Lock } from "lucide-react";
import type { TaskModel } from "./types";

const neutral = "bg-(--color-status-neutral-surface) text-(--color-status-neutral)";

function statusFor(task: TaskModel) {
  if (task.archivedAt) {
    return { label: "Archived", Icon: Archive, color: neutral, date: task.archivedAt };
  }
  if (task.status === "cancelled") {
    return { label: "Cancelled", Icon: Ban, color: neutral, date: task.cancelledAt };
  }
  if (task.status === "completed") {
    return {
      label: "Completed", Icon: CircleCheck, date: task.completedAt,
      color: "bg-(--color-status-success-surface) text-(--color-status-success)",
    };
  }

  const waitingOn = (task.prerequisites ?? []).filter(item => !item.isCompleted).map(item => item.title);
  if (task.isBlocked || waitingOn.length) {
    return {
      label: "Blocked", Icon: Lock,
      color: "bg-(--color-status-warning-surface) text-(--color-status-warning)",
      reason: task.isBlocked ? task.blockedDescription : null,
      waitingOn,
    };
  }
  return { label: "Open", Icon: Circle, color: neutral };
}

export function TaskStatusRow({ task }: { task: TaskModel }) {
  const { label, Icon, color, date, reason, waitingOn } = statusFor(task);

  return (
    <dl className="mt-4 mb-5 w-full text-sm">
      <dt className="mb-1.5 text-xs text-(--color-text-muted)">Status</dt>
      <dd className={`m-0 flex w-full flex-wrap items-center gap-x-2 gap-y-1 rounded-lg px-3 py-2 wrap-anywhere ${color}`}>
        <span className="inline-flex items-center gap-1.5 font-semibold">
          <Icon size={16} aria-hidden="true" />
          {label}
        </span>
        {date && dayjs(date).isValid() && (
          <time dateTime={date}>{dayjs(date).format("MMMM D, YYYY")}</time>
        )}
        {reason && <span>{reason}</span>}
        {!!waitingOn?.length && <span>Waiting on {waitingOn.join(", ")}</span>}
      </dd>
    </dl>
  );
}
