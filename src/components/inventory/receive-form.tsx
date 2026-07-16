import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import * as queries from "@/lib/queries";

const schema = z.object({
  quantity: z
    .number({ invalid_type_error: "Must be a whole number greater than 0" })
    .int("Must be a whole number greater than 0")
    .positive("Must be a whole number greater than 0"),
  note: z.string().optional(),
});

type ReceiveFormValues = z.infer<typeof schema>;

interface ReceiveFormProps {
  variantId: string;
  onSuccess?: () => void;
}

export function ReceiveForm({ variantId, onSuccess }: ReceiveFormProps) {
  const mutation = queries.useReceiveStock();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ReceiveFormValues>({
    resolver: zodResolver(schema),
  });

  function onSubmit(values: ReceiveFormValues) {
    mutation.mutate(
      { variantId, data: { quantity: values.quantity, note: values.note } },
      {
        onSuccess: () => {
          toast.success("Stock received");
          reset();
          onSuccess?.();
        },
        onError: (e) => {
          toast.error(e.message);
        },
      },
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} style={{ display: "flex", flexDirection: "column", gap: 13 }}>
      <div className="ff">
        <label className="ff-label">
          Quantity <span className="ff-req">*</span>
        </label>
        <input
          className="ff-input"
          type="number"
          min={1}
          step={1}
          {...register("quantity", { valueAsNumber: true })}
        />
        {errors.quantity && (
          <span style={{ color: "var(--danger)", fontSize: 12 }}>
            {errors.quantity.message}
          </span>
        )}
      </div>

      <div className="ff">
        <label className="ff-label">Note</label>
        <input
          className="ff-input"
          type="text"
          placeholder="e.g. PO-123"
          {...register("note")}
        />
      </div>

      <div>
        <button
          type="submit"
          className="btn btn-primary btn-sm"
          disabled={isSubmitting || mutation.isPending}
        >
          Receive Stock
        </button>
      </div>
    </form>
  );
}
