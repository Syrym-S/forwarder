import SearchHistoryTextField from "./search-history-text-field.jsx";

const FormInput = ({ field, slotProps, sx, ...props }) => {
  return (
    <SearchHistoryTextField
      {...field}
      {...props}
      searchId={props.searchId || (props.type === "search" ? props.id : undefined)}
      slotProps={{
        ...slotProps,
        inputLabel: {
          shrink: true,
          ...slotProps?.inputLabel,
        },
      }}
      sx={[
        {
          "& .MuiOutlinedInput-root": {
            borderRadius: 2,
          },
        },
        ...(Array.isArray(sx) ? sx : sx ? [sx] : []),
      ]}
    />
  );
};

export default FormInput;
