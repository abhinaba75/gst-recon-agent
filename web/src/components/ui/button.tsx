import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"
import { Slot } from "radix-ui"

import { LiquidMetalButton } from "./liquid-metal-button"
import { RetroButton } from "./retro-button"

const buttonVariants = cva(
  "group/button inline-flex shrink-0 items-center justify-center text-sm font-medium whitespace-nowrap transition-all outline-none select-none disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default: "",
        liquid: "",
        outline: "",
        secondary: "",
        ghost: "",
        destructive: "",
        link: "text-primary underline-offset-4 hover:underline cursor-pointer",
        darkGray: "",
        white: "",
        lightGray: "",
        gray: "",
      },
      size: {
        default: "min-h-9",
        xs: "min-h-6 text-xs",
        sm: "min-h-7 text-xs",
        lg: "min-h-11 text-sm",
        icon: "size-9",
        "icon-xs": "size-6",
        "icon-sm": "size-7",
        "icon-lg": "size-11",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Button({
  className,
  variant = "default",
  size = "default",
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean
  }) {
  if (variant === "link") {
    const Comp = asChild ? Slot.Root : "button"
    return (
      <Comp
        data-slot="button"
        data-variant={variant}
        data-size={size}
        className={cn(buttonVariants({ variant, size, className }))}
        {...props}
      />
    )
  }

  if (variant === "liquid") {
    return (
      <LiquidMetalButton
        className={className}
        disabled={props.disabled}
        onClick={props.onClick as any}
        type={props.type as any}
        variant={variant as any}
        size={size as any}
        asChild={asChild}
        {...(props as any)}
      >
        {props.children}
      </LiquidMetalButton>
    )
  }

  // All buttons across the app use the RetroButton tactile design!
  return (
    <RetroButton
      className={className}
      disabled={props.disabled}
      onClick={props.onClick}
      type={props.type as any}
      variant={variant as any}
      size={size as any}
      asChild={asChild}
      {...(props as any)}
    >
      {props.children}
    </RetroButton>
  )
}

export { Button, buttonVariants, LiquidMetalButton, RetroButton }

