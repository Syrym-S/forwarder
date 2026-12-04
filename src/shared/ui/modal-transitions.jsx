import { forwardRef } from "react";
import Fade from "@mui/material/Fade";
import Slide from "@mui/material/Slide";
import useMediaQuery from "@mui/material/useMediaQuery";

export const DialogTransition = forwardRef(function DialogTransition(props, ref) {
  const isMobile = useMediaQuery((theme) => theme.breakpoints.down("sm"));
  const reduceMotion = useMediaQuery("(prefers-reduced-motion: reduce)");

  if (isMobile && !reduceMotion) {
    return <Slide {...props} ref={ref} direction="up" timeout={{ enter: 350, exit: 250 }} />;
  }

  return <Fade {...props} ref={ref} timeout={reduceMotion ? 0 : props.timeout} />;
});

export const DrawerTransition = forwardRef(function DrawerTransition(props, ref) {
  const isMobile = useMediaQuery((theme) => theme.breakpoints.down("sm"));
  const reduceMotion = useMediaQuery("(prefers-reduced-motion: reduce)");

  if (reduceMotion) {
    return <Fade {...props} ref={ref} timeout={0} />;
  }

  return (
    <Slide
      {...props}
      ref={ref}
      direction={isMobile ? "up" : props.direction}
      timeout={isMobile ? { enter: 350, exit: 250 } : props.timeout}
    />
  );
});
