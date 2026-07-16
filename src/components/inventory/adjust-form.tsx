import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import * as queries from "@/lib/queries";

type AdjustReason = "RECEIPT" | "DAMAGE" | "SHRINKAGE" | "CORRECTION" | "RETURN";

const ADJUST_REASON_LABELS: Record<AdjustReason, string> = {
  RECEIPT: "Opening balance",
  DAMAGE: "Damage",
  SHRINKAGE: "Shrinkage",
  CORRECTION: "Correction",
  RETURN: "Return",
};

const schema = z.object({
  value: z.number({ invalid_type_error: "Enter a whole number" }).int("Enter a whole number"),
  reason: z.enum(["RECEIPT", "DAMAGE", "SHRINKAGE", "CORRECTION", "RETURN"], {
    errorMap: () => ({ message: "Reason is required" }),
  }),
  note: z.string().optional(),
});

type AdjustFormValues = z.infer<typeof schema>;

interface AdjustFormProps {
  variantId: string;
  currentOnHand: number;
  onSuccess?: () => void;
}

export function AdjustForm({ variantId, currentOnHand, onSuccess }: AdjustFormProps) {
  const [mode, setMode] = useState<"delta" | "absolute">("delta");
  const mutation = queries.useAdjustStock();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<AdjustFormValues>({
    resolver: zodResolver(schema),
  });

  function onSubmit(values: AdjustFormValues) {
    const delta = mode === "absolute" ? values.value - currentOnHand : values.value;
    mutation.mutate(
      { variantId, data: { delta, reason: values.reason, note: values.note } },
      {
        onSuccess: () => {
          toast.success("Stock adjusted");
          reset();
          onSuccess?.();
        },
        onError: (e) => {
          if (e.message.includes("409") || e.message.toLowerCase().includes("conflict")) {
            toast.error("Adjustment would drop on-hand below current held quantity");
          } else {
            toast.error(e.message);
          }
        },
      },
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} style={{ display: "flex", flexDirection: "column", gap: 13 }}>
      {/* Mode toggle */}
      <div className="ff">
        <label className="ff-label">Entry mode</label>
        <div style={{ display: "flex", gap: 8 }}>
          {(["delta", "absolute"] as const).map((m) => (
            <label
              key={m}
              style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 13.5, cursor: "pointer" }}
            >
              <input
                type="radio"
                name="mode"
                value={m}
                checked={mode === m}
                onChange={() => setMode(m)}
                style={{ accentColor: "var(--orange)" }}
              />
              {m === "delta" ? "Delta (±)" : "Absolute count"}
            </label>
          ))}
        </div>
      </div>

      <div className="ff">
        <label className="ff-label">
          {mode === "delta" ? "Delta" : "New Count"} <span className="ff-req">*</span>
        </label>
        <input
          className="ff-input"
          type="number"
          step={1}
          {...register("value", { valueAsNumber: true })}
        />
        {errors.value && (
          <span style={{ color: "var(--danger)", fontSize: 12 }}>{errors.value.message}</span>
        )}
      </div>

      <div className="ff">
        <label className="ff-label">
          Reason <span className="ff-req">*</span>
        </label>
        <select className="ff-select" {...register("reason")}>
          <option value="">Select reason…</option>
          {(Object.keys(ADJUST_REASON_LABELS) as AdjustReason[]).map((r) => (
            <option key={r} value={r}>
              {ADJUST_REASON_LABELS[r]}
            </option>
          ))}
        </select>
        {errors.reason && (
          <span style={{ color: "var(--danger)", fontSize: 12 }}>{errors.reason.message}</span>
        )}
      </div>

      <div className="ff">
        <label className="ff-label">Note</label>
        <input className="ff-input" type="text" {...register("note")} />
      </div>

      <div>
        <button
          type="submit"
          className="btn btn-primary btn-sm"
          disabled={isSubmitting || mutation.isPending}
        >
          Adjust Stock
        </button>
      </div>
    </form>
  );
}
