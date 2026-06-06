import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-40 select-none",
  {
    variants: {
      variant: {
        /* Primary — black pill */
        default:
          "bg-[--ink] text-[--canvas] hover:bg-[--ink-deep] rounded-full focus-visible:ring-[--ink]",
        /* Secondary — outline pill */
        outline:
          "bg-[--canvas] text-[--ink] border border-[--hairline-strong] hover:border-[--charcoal] rounded-full focus-visible:ring-[--ink]",
        /* Ghost — no border */
        ghost:
          "bg-transparent text-[--body] hover:bg-[--surface-soft] hover:text-[--ink] rounded-full",
        /* On dark — white pill inside dark card */
        "on-dark":
          "bg-[--canvas] text-[--ink] rounded-full hover:opacity-90 focus-visible:ring-white",
        /* Destructive */
        destructive:
          "bg-red-600 text-white hover:bg-red-700 rounded-full focus-visible:ring-red-500",
        /* Link */
        link: "bg-transparent text-[--ink] underline underline-offset-4 hover:opacity-70 rounded-none p-0 h-auto",
      },
      size: {
        default: "h-9 px-5 py-2",
        sm: "h-8 px-4 text-xs",
        lg: "h-11 px-7 text-base",
        xl: "h-12 px-8 text-base",
        icon: "h-9 w-9 p-0",
        "icon-sm": "h-8 w-8 p-0",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export { Button, buttonVariants };
