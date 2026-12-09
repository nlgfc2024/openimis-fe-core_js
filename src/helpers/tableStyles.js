import { lighten } from "@material-ui/core/styles";

export const tableRowStripeStyles = (theme) => ({
  "& tbody > tr:nth-of-type(even):not(.Mui-selected):not(:hover)": {
    backgroundColor: lighten(theme.palette.primary.main, 0.9),
  },
});
