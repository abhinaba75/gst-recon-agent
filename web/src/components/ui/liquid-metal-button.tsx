"use client";

import { liquidMetalFragmentShader, ShaderMount } from "@paper-design/shaders";
import { Sparkles } from "lucide-react";
import React, { useEffect, useMemo, useRef, useState } from "react";

export interface LiquidMetalButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  label?: string;
  onClick?: (e?: React.MouseEvent<HTMLButtonElement>) => void;
  viewMode?: "text" | "icon";
  children?: React.ReactNode;
  width?: number;
  height?: number;
  className?: string;
  type?: "button" | "submit" | "reset";
  disabled?: boolean;
  href?: string;
  variant?: string;
  size?: string;
  asChild?: boolean;
}

export function LiquidMetalButton({
  label,
  onClick,
  viewMode,
  children,
  width: customWidth,
  height: customHeight,
  className = "",
  type = "button",
  disabled = false,
  href,
  variant = "default",
  size = "default",
  asChild = false,
  ...restProps
}: LiquidMetalButtonProps) {
  const [isHovered, setIsHovered] = useState(false);
  const [isPressed, setIsPressed] = useState(false);
  const [ripples, setRipples] = useState<Array<{ x: number; y: number; id: number }>>([]);
  const shaderRef = useRef<HTMLDivElement>(null);
  // biome-ignore lint/suspicious/noExplicitAny: External library without types
  const shaderMount = useRef<any>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const rippleId = useRef(0);

  // Handle asChild props if child is a valid React element
  let effectiveChildren = children;
  let effectiveHref = href;
  let effectiveOnClick = onClick;

  if (asChild && React.isValidElement(children)) {
    const childProps = (children as any).props || {};
    if (childProps.href) effectiveHref = childProps.href;
    effectiveChildren = childProps.children;
    if (childProps.onClick) {
      const origChildClick = childProps.onClick;
      effectiveOnClick = (e) => {
        origChildClick(e);
        onClick?.(e);
      };
    }
  }

  const isFullWidth = className.includes("w-full");
  const isIcon =
    viewMode === "icon" ||
    size?.toString().includes("icon") ||
    (!effectiveChildren && !label && !isFullWidth);

  const dims = useMemo(() => {
    // Heights mirror the RetroButton scale (36/28/24/44) so mixed rows align.
    let h = 36;
    let fontSize = "13px";
    let padding = "0 16px";

    if (size === "lg") {
      h = 44;
      fontSize = "14px";
      padding = "0 20px";
    } else if (size === "sm" || size === "icon-sm") {
      h = 28;
      fontSize = "12px";
      padding = "0 12px";
    } else if (size === "xs" || size === "icon-xs") {
      h = 24;
      fontSize = "11px";
      padding = "0 8px";
    }

    if (customHeight) h = customHeight;
    if (isIcon) padding = "0";

    const w = isIcon ? h : customWidth;

    return { height: h, width: w, fontSize, padding };
  }, [size, isIcon, customHeight, customWidth]);

  useEffect(() => {
    const styleId = "shader-canvas-style-exploded";
    if (typeof document !== "undefined" && !document.getElementById(styleId)) {
      const style = document.createElement("style");
      style.id = styleId;
      style.textContent = `
        .shader-container-exploded canvas {
          width: 100% !important;
          height: 100% !important;
          display: block !important;
          position: absolute !important;
          top: 0 !important;
          left: 0 !important;
          border-radius: 100px !important;
        }
        @keyframes ripple-animation {
          0% {
            transform: translate(-50%, -50%) scale(0);
            opacity: 0.6;
          }
          100% {
            transform: translate(-50%, -50%) scale(4);
            opacity: 0;
          }
        }
      `;
      document.head.appendChild(style);
    }

    const loadShader = async () => {
      try {
        if (typeof window === "undefined") return;
        if (!shaderRef.current) return;

        if (shaderMount.current?.destroy) {
          shaderMount.current.destroy();
          shaderMount.current = null;
        }

        shaderMount.current = new ShaderMount(
          shaderRef.current,
          liquidMetalFragmentShader,
          {
            u_repetition: 4,
            u_softness: 0.5,
            u_shiftRed: 0.3,
            u_shiftBlue: 0.3,
            u_distortion: 0,
            u_contour: 0,
            u_angle: 45,
            u_scale: 8,
            u_shape: 1,
            u_offsetX: 0.1,
            u_offsetY: -0.1,
          },
          undefined,
          0.6,
        );
      } catch (error) {
        // Fallback gracefully without breaking the UI if WebGL contexts are exhausted
      }
    };

    loadShader();

    return () => {
      if (shaderMount.current?.destroy) {
        shaderMount.current.destroy();
        shaderMount.current = null;
      }
    };
  }, []);

  const handleMouseEnter = () => {
    if (disabled) return;
    setIsHovered(true);
    shaderMount.current?.setSpeed?.(1.2);
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    setIsPressed(false);
    shaderMount.current?.setSpeed?.(0.6);
  };

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (disabled) return;
    if (shaderMount.current?.setSpeed) {
      shaderMount.current.setSpeed(2.4);
      setTimeout(() => {
        if (isHovered) {
          shaderMount.current?.setSpeed?.(1.2);
        } else {
          shaderMount.current?.setSpeed?.(0.6);
        }
      }, 300);
    }

    if (buttonRef.current) {
      const rect = buttonRef.current.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const ripple = { x, y, id: rippleId.current++ };

      setRipples((prev) => [...prev, ripple]);
      setTimeout(() => {
        setRipples((prev) => prev.filter((r) => r.id !== ripple.id));
      }, 600);
    }

    if (effectiveHref) {
      if (effectiveHref.startsWith("#")) {
        const target = document.querySelector(effectiveHref);
        if (target) {
          target.scrollIntoView({ behavior: "smooth" });
        }
      } else {
        window.location.href = effectiveHref;
      }
    }

    effectiveOnClick?.(e);
  };

  const isDestructive = variant === "destructive";
  const isSecondary = variant === "secondary";

  return (
    <div
      className={`relative inline-flex ${isFullWidth ? "w-full" : ""} ${className}`}
      style={{ verticalAlign: "middle" }}
    >
      <div
        style={{
          perspective: "1000px",
          perspectiveOrigin: "50% 50%",
          width: isFullWidth ? "100%" : "auto",
          display: isFullWidth ? "block" : "inline-block",
        }}
      >
        <div
          style={{
            position: "relative",
            width: isFullWidth ? "100%" : dims.width ? `${dims.width}px` : "auto",
            minWidth: isIcon ? `${dims.height}px` : dims.width ? `${dims.width}px` : "fit-content",
            height: `${dims.height}px`,
            transformStyle: "preserve-3d",
            transition: "all 0.8s cubic-bezier(0.34, 1.56, 0.64, 1)",
          }}
        >
          {/* Layer 1: Content (determines auto dimensions) */}
          <div
            style={{
              position: "relative",
              width: "100%",
              height: "100%",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "6px",
              padding: dims.padding,
              transformStyle: "preserve-3d",
              transition: "all 0.8s cubic-bezier(0.34, 1.56, 0.64, 1)",
              transform: "translateZ(20px)",
              zIndex: 30,
              pointerEvents: "none",
              color: "#eceef2",
              fontSize: dims.fontSize,
              fontWeight: 500,
              textShadow: "0px 1px 2px rgba(0, 0, 0, 0.8)",
              whiteSpace: "nowrap",
            }}
          >
            {isIcon ? (
              effectiveChildren ?? <Sparkles size={16} style={{ color: "#d4d4d8" }} />
            ) : (
              <span
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: "6px",
                  width: "100%",
                }}
              >
                {effectiveChildren ?? label ?? "Button"}
              </span>
            )}
          </div>

          {/* Layer 2: Inner Pill Gradient */}
          <div
            style={{
              position: "absolute",
              inset: 0,
              transformStyle: "preserve-3d",
              transition: "all 0.8s cubic-bezier(0.34, 1.56, 0.64, 1)",
              transform: `translateZ(10px) ${isPressed ? "translateY(1px) scale(0.98)" : "translateY(0) scale(1)"}`,
              zIndex: 20,
              padding: "2px",
              pointerEvents: "none",
            }}
          >
            <div
              style={{
                width: "100%",
                height: "100%",
                borderRadius: "100px",
                background: isDestructive
                  ? "linear-gradient(180deg, #3f0909 0%, #150303 100%)"
                  : isSecondary
                    ? "linear-gradient(180deg, #27272a 0%, #141416 100%)"
                    : "linear-gradient(180deg, #202020 0%, #000000 100%)",
                boxShadow: isPressed
                  ? "inset 0px 2px 4px rgba(0, 0, 0, 0.6), inset 0px 1px 2px rgba(0, 0, 0, 0.5)"
                  : "none",
                transition:
                  "all 0.8s cubic-bezier(0.34, 1.56, 0.64, 1), box-shadow 0.15s cubic-bezier(0.4, 0, 0.2, 1)",
              }}
            />
          </div>

          {/* Layer 3: Base Shader Layer */}
          <div
            style={{
              position: "absolute",
              inset: 0,
              transformStyle: "preserve-3d",
              transition: "all 0.8s cubic-bezier(0.34, 1.56, 0.64, 1)",
              transform: `translateZ(0px) ${isPressed ? "translateY(1px) scale(0.98)" : "translateY(0) scale(1)"}`,
              zIndex: 10,
              pointerEvents: "none",
            }}
          >
            <div
              style={{
                height: "100%",
                width: "100%",
                borderRadius: "100px",
                boxShadow: isPressed
                  ? "0px 0px 0px 1px rgba(0, 0, 0, 0.5), 0px 1px 2px 0px rgba(0, 0, 0, 0.3)"
                  : isHovered
                    ? "0px 0px 0px 1px rgba(255, 255, 255, 0.25), 0px 12px 6px 0px rgba(0, 0, 0, 0.1), 0px 4px 4px 0px rgba(0, 0, 0, 0.2)"
                    : "0px 0px 0px 1px rgba(0, 0, 0, 0.4), 0px 4px 8px 0px rgba(0, 0, 0, 0.25)",
                transition:
                  "all 0.8s cubic-bezier(0.34, 1.56, 0.64, 1), box-shadow 0.15s cubic-bezier(0.4, 0, 0.2, 1)",
                background: "linear-gradient(135deg, #52525b 0%, #27272a 50%, #09090b 100%)",
                overflow: "hidden",
              }}
            >
              <div
                ref={shaderRef}
                className="shader-container-exploded"
                style={{
                  borderRadius: "100px",
                  overflow: "hidden",
                  position: "relative",
                  width: "100%",
                  height: "100%",
                }}
              />
            </div>
          </div>

          {/* Layer 4: Interactive Button */}
          <button
            ref={buttonRef}
            data-slot="button"
            data-variant={variant}
            data-size={size}
            type={type}
            disabled={disabled}
            onClick={handleClick}
            onMouseEnter={handleMouseEnter}
            onMouseLeave={handleMouseLeave}
            onMouseDown={() => !disabled && setIsPressed(true)}
            onMouseUp={() => !disabled && setIsPressed(false)}
            style={{
              position: "absolute",
              inset: 0,
              width: "100%",
              height: "100%",
              background: "transparent",
              border: "none",
              cursor: disabled ? "not-allowed" : "pointer",
              outline: "none",
              zIndex: 40,
              transformStyle: "preserve-3d",
              transform: "translateZ(25px)",
              transition: "all 0.8s cubic-bezier(0.34, 1.56, 0.64, 1)",
              overflow: "hidden",
              borderRadius: "100px",
              opacity: disabled ? 0.5 : 1,
            }}
            aria-label={typeof label === "string" ? label : undefined}
            {...restProps}
          >
            {ripples.map((ripple) => (
              <span
                key={ripple.id}
                style={{
                  position: "absolute",
                  left: `${ripple.x}px`,
                  top: `${ripple.y}px`,
                  width: "20px",
                  height: "20px",
                  borderRadius: "50%",
                  background:
                    "radial-gradient(circle, rgba(255, 255, 255, 0.5) 0%, rgba(255, 255, 255, 0) 70%)",
                  pointerEvents: "none",
                  animation: "ripple-animation 0.6s ease-out",
                }}
              />
            ))}
          </button>
        </div>
      </div>
    </div>
  );
}
