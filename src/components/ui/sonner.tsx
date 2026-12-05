import { Toaster as Sonner } from "sonner";

import { useTheme } from "@/components/theme-provider";

type ToasterProps = React.ComponentProps<typeof Sonner>;

const Toaster = ({ ...props }: ToasterProps) => {
  const { theme } = useTheme();

  return (
    <Sonner
      theme={theme}
      className="toaster group"
      position="bottom-center"
      closeButton
      offset={20}
      toastOptions={{
        classNames: {
          toast:
            "group toast !rounded-xl !border !border-border !bg-card !font-sans !text-[13px] !text-card-foreground !shadow-card-hover",
          description: "!text-muted-foreground",
          actionButton: "!bg-primary !text-primary-foreground",
          cancelButton: "!bg-muted !text-muted-foreground",
          closeButton: "!border-border !bg-card !text-muted-foreground",
        },
      }}
      {...props}
    />
  );
};

export { Toaster };
