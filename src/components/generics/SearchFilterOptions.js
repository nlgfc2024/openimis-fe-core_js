import React from "react";
import { Box, Grid } from "@material-ui/core";

export default function SearchFilterOptions({ children }) {
  return (
    <Grid item xs={12}>
      <Box display="flex" flexWrap="wrap" alignItems="center" px={1}>
        {children}
      </Box>
    </Grid>
  );
}
