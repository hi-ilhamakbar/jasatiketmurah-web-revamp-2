import { forwardRef } from "react";
import { Button, type ButtonProps } from "@/components/arc/button/button";

/**
 * The uiarc Button in the JasaTiketMurah palette. Keeps the legacy
 * `primary-button` class so existing layout rules still place it.
 */
export const BrandButton = forwardRef<HTMLButtonElement, ButtonProps & { block?: boolean }>(function BrandButton(
  { className, block, ...props },
  ref,
) {
  return <Button ref={ref} className={["primary-button", "jtm-button", block ? "is-block" : "", className].filter(Boolean).join(" ")} {...props} />;
});
