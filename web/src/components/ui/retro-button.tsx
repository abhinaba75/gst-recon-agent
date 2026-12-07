import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { Slot } from "radix-ui"
import { cn } from "cn"

const retroButtonVariants = cva(
  "group/button relative inline-flex items-center justify-center border-2 border-transparent rounded-[4px] bg-[#010101] shadow-[1px_1px_1px_rgba(255,255,255,0.5)] transition-transform duration-100 select-none outline-none disabled:pointer-events-none disabled:opacity-50 cursor-pointer font-mono [&_svg]:pointer-events-none [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default: [
          "text-white",
          "[--bg-color:#f97316]",
          "[--bg-color-active:#ea580c]",
          "[--shadow-light:#fdba74]",
          "[--shadow-dark:#c2410c]",
        ],
        darkGray: [
          "text-white",
          "[--bg-color:#262626]",
          "[--bg-color-active:#171717]",
          "[--shadow-light:#525252]",
          "[--shadow-dark:#0a0a0a]",
        ],
        white: [
          "text-black",
          "[--bg-color:#e5e5e5]",
          "[--bg-color-active:#d4d4d4]",
          "[--shadow-light:#ffffff]",
          "[--shadow-dark:#a3a3a3]",
        ],
        lightGray: [
          "text-white",
          "[--bg-color:#737373]",
          "[--bg-color-active:#525252]",
          "[--shadow-light:#a3a3a3]",
          "[--shadow-dark:#404040]",
        ],
        gray: [
          "text-white",
          "[--bg-color:#52525b]",
          "[--bg-color-active:#3f3f46]",
          "[--shadow-light:#71717a]",
          "[--shadow-dark:#27272a]",
        ],
        destructive: [
          "text-white",
          "[--bg-color:#dc2626]",
          "[--bg-color-active:#b91c1c]",
          "[--shadow-light:#f87171]",
          "[--shadow-dark:#991b1b]",
        ],
        secondary: [
          "text-white",
          "[--bg-color:#3f3f46]",
          "[--bg-color-active:#27272a]",
          "[--shadow-light:#71717a]",
          "[--shadow-dark:#18181b]",
        ],
        outline: [
          "text-white",
          "[--bg-color:#18181b]",
          "[--bg-color-active:#09090b]",
          "[--shadow-light:#3f3f46]",
          "[--shadow-dark:#000000]",
        ],
        ghost: [
          "text-white/90 hover:text-white",
          "[--bg-color:#18181b]",
          "[--bg-color-active:#000000]",
          "[--shadow-light:#27272a]",
          "[--shadow-dark:#000000]",
        ],
      },
      size: {
        default: "min-h-9 px-0",
        sm: "min-h-7 px-0",
        xs: "min-h-6 px-0",
        lg: "min-h-11 px-0",
        icon: "size-9 p-0",
        "icon-sm": "size-7 p-0",
        "icon-xs": "size-6 p-0",
        "icon-lg": "size-11 p-0",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

const retroButtonInnerVariants = cva(
  [
    "inline-flex items-center justify-center gap-1.5 w-full h-full rounded-[6px]",
    "uppercase tracking-wider font-semibold text-center whitespace-nowrap",
    "bg-[var(--bg-color)] transition-all duration-150",
    "shadow-[inset_1px_1px_1px_var(--shadow-light),inset_-1px_-1px_1px_var(--shadow-dark),1px_2px_4px_#000]",
    "active:scale-[0.98] active:bg-[var(--bg-color-active)]",
    "active:shadow-[inset_0_0_4px_#000,inset_1px_1px_1px_transparent,inset_-1px_-1px_1px_transparent,1px_1px_2px_transparent]",
  ],
  {
    variants: {
      size: {
        default: "px-3.5 py-1.5 text-xs [&_svg:not([class*='size-'])]:size-4",
        sm: "px-2.5 py-1 text-[0.72rem] [&_svg:not([class*='size-'])]:size-3.5",
        xs: "px-2 py-0.5 text-[0.65rem] [&_svg:not([class*='size-'])]:size-3",
        lg: "px-5 py-2.5 text-[0.82rem] font-bold [&_svg:not([class*='size-'])]:size-4.5",
        icon: "p-0 aspect-square [&_svg:not([class*='size-'])]:size-4",
        "icon-sm": "p-0 aspect-square [&_svg:not([class*='size-'])]:size-3.5",
        "icon-xs": "p-0 aspect-square [&_svg:not([class*='size-'])]:size-3",
        "icon-lg": "p-0 aspect-square [&_svg:not([class*='size-'])]:size-5",
      },
    },
    defaultVariants: {
      size: "default",
    },
  }
)

export interface RetroButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof retroButtonVariants> {
  children?: React.ReactNode
  asChild?: boolean
}

const RetroButton = React.forwardRef<HTMLButtonElement, RetroButtonProps>(
  ({ className, variant = "default", size = "default", children, asChild = false, ...props }, ref) => {
    // If asChild is used (e.g. Radix slot wrapping <a>), extract child and render inner retro styling
    if (asChild && React.isValidElement(children)) {
      const childProps = (children as any).props || {}
      return (
        <Slot.Root
          data-slot="button"
          data-variant={variant}
          data-size={size}
          className={cn(retroButtonVariants({ variant, size, className }))}
          ref={ref as any}
          {...props}
        >
          {React.cloneElement(children, {
            ...childProps,
            className: cn(retroButtonInnerVariants({ size }), childProps.className),
          })}
        </Slot.Root>
      )
    }

    return (
      <button
        data-slot="button"
        data-variant={variant}
        data-size={size}
        className={cn(retroButtonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      >
        <span className={retroButtonInnerVariants({ size })}>{children}</span>
      </button>
    )
  }
)
RetroButton.displayName = "RetroButton"

export { RetroButton, retroButtonVariants, retroButtonInnerVariants }
