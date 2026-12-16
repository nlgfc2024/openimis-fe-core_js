import React, { createContext, useCallback, useContext, useState } from "react";
import { useTheme } from "@material-ui/core/styles";
import useMediaQuery from "@material-ui/core/useMediaQuery";

const STORAGE_KEY = "openimis.sidebar.collapsed";
export const SIDEBAR_COLLAPSED_WIDTH = 72;

export const SidebarContext = createContext({ collapsed: false, toggle: () => {} });

export const useSidebar = () => useContext(SidebarContext);

const readStored = () => {
  try {
    const value = window.localStorage.getItem(STORAGE_KEY);
    return value === null ? null : value === "true";
  } catch (e) {
    return null;
  }
};

export const useSidebarState = () => {
  const theme = useTheme();
  const isNarrow = useMediaQuery(theme.breakpoints.down("sm"), { noSsr: true });
  const [collapsed, setCollapsed] = useState(() => readStored() ?? isNarrow);

  const toggle = useCallback(() => {
    setCollapsed((prev) => {
      try {
        window.localStorage.setItem(STORAGE_KEY, String(!prev));
      } catch (e) {
        // storage unavailable: keep the in-memory state only
      }
      return !prev;
    });
  }, []);

  return { collapsed, toggle };
};
