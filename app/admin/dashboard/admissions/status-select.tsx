"use client";

type AdmissionStatus = "NEW" | "CONTACTED" | "APPROVED" | "REJECTED";

type StatusSelectProps = {
  action: (formData: FormData) => void | Promise<void>;
  currentStatus: AdmissionStatus;
  studentName: string;
};

export default function StatusSelect({
  action,
  currentStatus,
  studentName,
}: StatusSelectProps) {
  return (
    <form action={action}>
      <select
        name="status"
        defaultValue={currentStatus}
        aria-label={`Change status for ${studentName}`}
        className="max-w-32 rounded-lg border border-slate-200 bg-white px-2 py-2 text-xs font-medium text-slate-700 outline-none focus:border-[#14532D]"
        onChange={(event) => {
          event.currentTarget.form?.requestSubmit();
        }}
      >
        <option value="NEW">New</option>
        <option value="CONTACTED">Contacted</option>
        <option value="APPROVED">Approved</option>
        <option value="REJECTED">Rejected</option>
      </select>
    </form>
  );
}