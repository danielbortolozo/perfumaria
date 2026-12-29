"use client";

import { CheckIcon, CopyIcon } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

interface CopyPhoneNumberButtonProps {
  phoneNumber: string;
}

const COPY_FEEDBACK_DURATION_IN_MS = 2000;

const CopyPhoneNumberButton = ({
  phoneNumber,
}: CopyPhoneNumberButtonProps) => {
  const [hasCopied, setHasCopied] = useState(false);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  const handleCopyClick = async () => {
    if (!navigator.clipboard) {
      toast.error("Não foi possível copiar o telefone.");
      return;
    }
    try {
      await navigator.clipboard.writeText(phoneNumber);
      setHasCopied(true);
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
      timeoutRef.current = setTimeout(() => {
        setHasCopied(false);
      }, COPY_FEEDBACK_DURATION_IN_MS);
    } catch {
      toast.error("Não foi possível copiar o telefone.");
    }
  };

  return (
    <TooltipProvider delayDuration={200}>
      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            type="button"
            variant="outline"
            size="icon-sm"
            className="text-muted-foreground hover:text-foreground"
            aria-label={
              hasCopied ? "Telefone copiado" : `Copiar telefone ${phoneNumber}`
            }
            onClick={handleCopyClick}
          >
            {hasCopied ? (
              <CheckIcon className="size-3.5 text-emerald-600 dark:text-emerald-400" />
            ) : (
              <CopyIcon className="size-3.5" />
            )}
          </Button>
        </TooltipTrigger>
        <TooltipContent>
          {hasCopied ? "Copiado!" : "Copiar telefone"}
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
};

export default CopyPhoneNumberButton;
