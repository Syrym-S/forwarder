import { useLayoutEffect, useRef } from "react";
import { Box, useMediaQuery } from "@mui/material";
import { useLocation, useMatches, useNavigationType } from "react-router-dom";

export default function MobilePageTransition({ children }) {
  const { pathname } = useLocation();
  const matches = useMatches();
  const navigationType = useNavigationType();
  const routeDirection =
    [...matches].reverse().find((match) => match.handle?.mobilePageTransition)
      ?.handle.mobilePageTransition ?? "right";
  const direction = navigationType === "POP" ? "left" : routeDirection;
  const isMobile = useMediaQuery((theme) => theme.breakpoints.down("sm"));
  const reduceMotion = useMediaQuery("(prefers-reduced-motion: reduce)");
  const previousPath = useRef(pathname);
  const viewportRef = useRef(null);
  const contentRef = useRef(null);

  useLayoutEffect(() => {
    const pathChanged = previousPath.current !== pathname;
    previousPath.current = pathname;

    if (!pathChanged || !isMobile || reduceMotion) return;

    const viewport = viewportRef.current;
    const content = contentRef.current;
    const previousOverflow = viewport.style.overflow;
    const restoreOverflow = () => {
      viewport.style.overflow = previousOverflow;
    };
    // Clip both axes so a bottom entrance cannot extend the scrollable page.
    viewport.style.overflow = CSS.supports("overflow", "clip") ? "clip" : "hidden";

    const animation = content.animate(
      [
        {
          transform: direction === "bottom"
            ? "translateY(100vh)"
            : direction === "left"
              ? "translateX(-100%)"
              : "translateX(100%)",
        },
        { transform: "translate(0, 0)" },
      ],
      { duration: 500, easing: "cubic-bezier(0.22, 0.61, 0.36, 1)" },
    );
    animation.onfinish = restoreOverflow;

    return () => {
      animation.cancel();
      restoreOverflow();
    };
  }, [pathname, direction, isMobile, reduceMotion]);

  return (
    <Box
      ref={viewportRef}
      sx={{ minWidth: 0, overflowX: { xs: "clip", sm: "visible" } }}
    >
      <Box ref={contentRef}>{children}</Box>
    </Box>
  );
}
