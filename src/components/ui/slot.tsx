import * as React from "react";
import { cn } from "@/lib/utils";

/**
 * Minimal Slot: merges props onto the single child element so a component can
 * render its child instead of itself (`asChild`), Radix-style, no dependency.
 */
const Slot = React.forwardRef<HTMLElement, React.HTMLAttributes<HTMLElement>>(
  ({ children, className, ...props }, ref) => {
    if (React.isValidElement(children)) {
      const child = children as React.ReactElement<Record<string, unknown>> & {
        ref?: React.Ref<HTMLElement>;
      };
      const childProps = child.props;
      return React.cloneElement(child, {
        ...props,
        ...childProps,
        className: cn(className, childProps.className as string | undefined),
        ref: ref
          ? (node: HTMLElement) => {
              const childRef = child.ref;
              if (typeof childRef === "function") childRef(node);
              else if (childRef && typeof childRef === "object")
                (childRef as React.MutableRefObject<HTMLElement | null>).current = node;
              (
                ref as React.MutableRefObject<HTMLElement | null>
              ).current = node;
            }
          : child.ref,
      });
    }
    return null;
  }
);
Slot.displayName = "Slot";

export { Slot };
