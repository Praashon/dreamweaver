"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Trash2, TriangleAlert } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { CautionDialog } from "@/components/dream/caution-dialog";
import { deleteAllDreams } from "@/app/actions/dreams";
import { useT } from "@/lib/i18n/client";

export function DangerZone() {
  const t = useT();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);

  async function onDeleteAll() {
    setBusy(true);
    const result = await deleteAllDreams();
    setBusy(false);
    setOpen(false);
    if (result.ok) {
      toast.success(t("danger.deleted", { n: result.deleted ?? 0 }));
      router.refresh();
    } else {
      toast.error(result.error ?? t("danger.failed"));
    }
  }

  return (
    <>
      <div className="mt-6 flex items-center justify-between gap-4 rounded-xl border border-destructive/30 bg-destructive/5 p-4">
        <div className="flex items-start gap-3">
          <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-destructive/10 text-destructive">
            <TriangleAlert className="size-4" />
          </span>
          <div>
            <p className="text-sm font-medium">{t("danger.title")}</p>
            <p className="text-xs leading-relaxed text-muted-foreground">
              {t("danger.body")}
            </p>
          </div>
        </div>
        <Button
          variant="destructive"
          size="sm"
          onClick={() => setOpen(true)}
          className="shrink-0"
        >
          <Trash2 className="size-4" /> {t("danger.button")}
        </Button>
      </div>

      <CautionDialog
        open={open}
        title={t("danger.dialogTitle")}
        message={t("danger.dialogMessage")}
        confirmLabel={t("danger.confirm")}
        onConfirm={onDeleteAll}
        onCancel={() => setOpen(false)}
        busy={busy}
      />
    </>
  );
}
