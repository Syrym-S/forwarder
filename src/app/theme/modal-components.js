import { DialogTransition, DrawerTransition } from "../../shared/ui/modal-transitions";

export const modalComponents = {
  MuiDialog: {
    defaultProps: {
      slots: { transition: DialogTransition },
    },
  },
  MuiDrawer: {
    defaultProps: {
      slots: { transition: DrawerTransition },
    },
  },
};
