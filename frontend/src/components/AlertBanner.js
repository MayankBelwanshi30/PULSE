import React from "react";
import { AlertTriangle, X } from "lucide-react";
import { ic } from "../utils";

export default function AlertBanner({ message, onDismiss }) {
  if (!message) return null;
  return (
    <div className="prm-alert">
      <AlertTriangle size={ic(16)} />
      <span>{message}</span>
      <button onClick={onDismiss}><X size={ic(15)} /></button>
    </div>
  );
}
