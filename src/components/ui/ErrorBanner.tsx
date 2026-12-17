import { AlertCircle, CheckCircle2 } from "lucide-react";

interface ErrorBannerProps {
  message?: string | null;
  type?: "error" | "success";
}

export function ErrorBanner({ message, type = "error" }: ErrorBannerProps) {
  if (!message) return null;

  return (
    <div
      className={`pp-alert ${type === "success" ? "pp-alert-ok" : "pp-alert-err"}`}
      role={type === "error" ? "alert" : "status"}
    >
      {type === "success" ? (
        <CheckCircle2 className="icon" />
      ) : (
        <AlertCircle className="icon" />
      )}
      <span>{message}</span>
    </div>
  );
}
