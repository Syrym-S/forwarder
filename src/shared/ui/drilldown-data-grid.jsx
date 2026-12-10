import { forwardRef, useState } from "react";
import { GridRow } from "@mui/x-data-grid";
import { useTranslation } from "react-i18next";
import ActionTooltip from "./action-tooltip";
import LocalizedDataGrid from "./localized-data-grid";

const isActionTarget = (target) => Boolean(target?.closest?.(
  'a, button, input, select, textarea, [role="button"], [role="checkbox"], [contenteditable="true"], [data-no-row-open], .row-action-cell',
));

const DrilldownRow = forwardRef(function DrilldownRow(props, ref) {
  const { t } = useTranslation();
  const [overAction, setOverAction] = useState(false);

  return (
    <ActionTooltip title={overAction ? "" : t("ui.open_row_hint")} describeChild followCursor disableTouchListener>
      <GridRow
        {...props}
        ref={ref}
        onMouseOver={(event) => {
          setOverAction(isActionTarget(event.target));
          props.onMouseOver?.(event);
        }}
        onMouseLeave={(event) => {
          setOverAction(false);
          props.onMouseLeave?.(event);
        }}
      />
    </ActionTooltip>
  );
});

const DrilldownDataGrid = ({ onOpenRow, slots, slotProps, sx = [], ...props }) => {
  const openRow = ({ row }, event) => {
    if (event.defaultPrevented || event.defaultMuiPrevented || isActionTarget(event.target)) return;
    onOpenRow(row);
  };

  return (
    <LocalizedDataGrid
      {...props}
      slots={{ ...slots, row: DrilldownRow }}
      slotProps={{ ...slotProps, cell: { ...slotProps?.cell, title: undefined } }}
      disableRowSelectionOnClick
      onRowDoubleClick={openRow}
      onCellKeyDown={(params, event) => {
        if (event.key !== "Enter" || isActionTarget(event.target)) return;
        openRow(params, event);
        event.preventDefault();
      }}
      sx={[
        { "& .MuiDataGrid-row": { cursor: "pointer" } },
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
    />
  );
};

export default DrilldownDataGrid;
