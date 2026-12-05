import { Toaster as Sonner } from "sonner";
import { useTheme } from "@/components/theme-provider";

function Toaster() {
  const { theme } = useTheme();

  return (
    <Sonner
      theme={theme}
      position="bottom-center"
      closeButton
      offset={20}
      toastOptions={{
        classNames: {
          toast:
            "!rounded-xl !border !border-border !bg-card !text-card-foreground !font-sans !text-[13px] !shadow-card-hover",
          description: "!text-muted-foreground",
          actionButton: "!bg-primary !text-primary-foreground",
          cancelButton: "!bg-muted !text-muted-foreground",
          closeButton: "!border-border !bg-card !text-muted-foreground",
        },
      }}
    />
  );
}

export { Toaster };
