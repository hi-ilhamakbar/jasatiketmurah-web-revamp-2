import { forwardRef } from "react";
import { Button, type ButtonProps } from "@/components/arc/button/button";

/** The uiarc Button in the JasaTiketMurah palette. */
export const BrandButton = forwardRef<HTMLButtonElement, ButtonProps & { block?: boolean }>(function BrandButton({ className, block, ...props }, ref) {
  return <Button ref={ref} size="lg" className={["jtm-button", block ? "is-block" : "", className].filter(Boolean).join(" ")} {...props} />;
});
