import { AlertCircle, CheckCircle2, Info } from "lucide-react";
import type { ReactNode } from "react";

type AlertVariant = "success" | "error" | "info";

const variantClass: Record<AlertVariant, string> = {
  success: "alert-success",
  error: "alert-error",
  info: "alert-info",
};

const icons: Record<AlertVariant, typeof Info> = {
  success: CheckCircle2,
  error: AlertCircle,
  info: Info,
};

type AlertBannerProps = {
  variant: AlertVariant;
  children: ReactNode;
  className?: string;
};

export function AlertBanner({ variant, children, className }: AlertBannerProps) {
  const Icon = icons[variant];
  return (
    <div
      role={variant === "error" ? "alert" : "status"}
      className={`alert ${variantClass[variant]} text-sm ${className ?? ""}`}
    >
      <Icon className="h-5 w-5 shrink-0" aria-hidden />
      <span>{children}</span>
    </div>
  );
}
