import { Paper, Table, TableContainer } from "@mui/material";
import DrilldownDataGrid from "./drilldown-data-grid";
import LocalizedDataGrid from "./localized-data-grid";

const tableStyles = {
  border: 0,
  boxShadow: 0,
  minWidth: 0,
  "& .MuiDataGrid-columnHeader, & .MuiTableCell-head": {
    bgcolor: "background.default",
    fontSize: 12,
    color: "text.secondary",
  },
  "& .MuiDataGrid-columnHeaderTitle, & .MuiTableCell-head": { fontWeight: 600 },
  "& .MuiDataGrid-cell, & .MuiTableCell-body": { fontSize: 13 },
  "& .MuiDataGrid-row:nth-of-type(even), & .MuiTableBody-root .MuiTableRow-root:nth-of-type(even)": {
    bgcolor: "background.default",
  },
  "& .MuiDataGrid-row:nth-of-type(odd), & .MuiTableBody-root .MuiTableRow-root:nth-of-type(odd)": {
    bgcolor: "background.paper",
  },
};

// Grid props (columns, sorting, slots, apiRef, etc.) pass through unchanged.
// Use variant="static" with TableHead/TableBody children for small plain tables.
const AppTable = ({
  variant = "grid",
  onOpenRow,
  containerRef,
  containerSx = [],
  sx = [],
  children,
  ...props
}) => {
  const isStatic = variant === "static";
  const Grid = onOpenRow ? DrilldownDataGrid : LocalizedDataGrid;
  const contentStyles = [tableStyles, ...(Array.isArray(sx) ? sx : [sx])];

  return (
    <Paper
      ref={containerRef}
      variant="outlined"
      sx={[
        {
          my: "10px",
          width: "100%",
          minWidth: 0,
          borderRadius: 3,
          overflow: "hidden",
        },
        !isStatic && {
          height: { xs: "min(560px, 70dvh)", md: "min(720px, 75dvh)" },
          minHeight: 320,
        },
        ...(Array.isArray(containerSx) ? containerSx : [containerSx]),
      ]}
    >
      {isStatic ? (
        <TableContainer>
          <Table
            {...props}
            sx={[
              ...contentStyles,
              {
                "& .MuiTableCell-root": { borderColor: "divider" },
                "& .MuiTableCell-head": { height: 48, py: 0 },
                "& .MuiTableCell-body": { height: 60, boxSizing: "border-box" },
                "& .MuiTableRow-root:last-child .MuiTableCell-body": { borderBottom: 0 },
              },
            ]}
          >
            {children}
          </Table>
        </TableContainer>
      ) : (
        <Grid
          hideFooter
          disableRowSelectionOnClick
          rowHeight={60}
          columnHeaderHeight={48}
          {...props}
          {...(onOpenRow ? { onOpenRow } : {})}
          sx={[{ minHeight: 0 }, ...contentStyles]}
        />
      )}
    </Paper>
  );
};

export default AppTable;
