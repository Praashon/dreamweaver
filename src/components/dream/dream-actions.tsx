"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Copy, Heart, Share2, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { CautionDialog } from "@/components/dream/caution-dialog";
import { deleteDream, toggleFavorite } from "@/app/actions/dreams";
import { cn } from "@/lib/utils";
import { useT } from "@/lib/i18n/client";

export function DreamActions({
  dreamId,
  initialFavorite,
  description,
}: {
  dreamId: string;
  initialFavorite: boolean;
  description: string;
}) {
  const t = useT();
  const router = useRouter();
  const [favorite, setFavorite] = useState(initialFavorite);
  const [deleting, setDeleting] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);

  async function onToggleFavorite() {
    const result = await toggleFavorite(dreamId);
    if (result.ok && typeof result.favorite === "boolean") {
      setFavorite(result.favorite);
    } else {
      toast.error(result.error ?? t("act.favoriteFail"));
    }
  }

  async function onCopy() {
    try {
      await navigator.clipboard.writeText(description);
      toast.success(t("act.copied"));
    } catch {
      toast.error(t("act.clipboardFail"));
    }
  }

  async function onShare() {
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({ title: t("act.shareTitle"), url });
        return;
      } catch {
        // user closed the share sheet
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      toast.success(t("act.linkCopied"));
    } catch {
      toast.error(t("act.linkFail"));
    }
  }

  async function onDelete() {
    setDeleting(true);
    const result = await deleteDream(dreamId);
    if (result.ok) {
      toast.success(t("act.deleted"));
      router.push("/dashboard");
    } else {
      setDeleting(false);
      toast.error(result.error ?? t("act.deleteFail"));
    }
  }

  return (
    <>
      <div className="mt-10 flex flex-wrap items-center justify-center gap-2 border-t border-border pt-6">
        <Button
          variant="outline"
          size="sm"
          onClick={onToggleFavorite}
          className={cn(favorite && "border-primary text-primary")}
        >
          <Heart className={cn("size-4", favorite && "fill-current")} />
          {favorite ? t("act.favorited") : t("act.favorite")}
        </Button>
        <Button variant="outline" size="sm" onClick={onCopy}>
          <Copy className="size-4" /> {t("act.copy")}
        </Button>
        <Button variant="outline" size="sm" onClick={onShare}>
          <Share2 className="size-4" /> {t("act.share")}
        </Button>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setConfirmOpen(true)}
          className="text-destructive hover:bg-destructive/10"
        >
          <Trash2 className="size-4" /> {t("act.delete")}
        </Button>
      </div>

      <CautionDialog
        open={confirmOpen}
        title={t("act.dialogTitle")}
        message={t("act.dialogMessage")}
        confirmLabel={t("act.dialogConfirm")}
        onConfirm={onDelete}
        onCancel={() => setConfirmOpen(false)}
        busy={deleting}
      />
    </>
  );
}
