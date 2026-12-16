import React, { useMemo } from "react";
import withWidth from "@material-ui/core/withWidth";
import { Redirect, useHistory } from "../helpers/history";
import { alpha, useTheme, makeStyles } from "@material-ui/core/styles";
import { useModulesManager } from "../helpers/modules";
import LogoutButton from "./LogoutButton";
import Help from "../pages/Help";
import clsx from "clsx";
import {
  AppBar,
  Toolbar,
  IconButton,
  Typography,
  Drawer,
  Divider,
  Tooltip,
  Button,
  Hidden,
  ClickAwayListener,
} from "@material-ui/core";
import MenuIcon from "@material-ui/icons/Menu";
import ChevronLeft from "@material-ui/icons/ChevronLeft";
import Contributions from "./generics/Contributions";
import FormattedMessage from "./generics/FormattedMessage";
import MainMenuBar from "./MainMenuBar";
import JournalDrawer from "./JournalDrawer";
import { useBoolean, useAuthentication } from "../helpers/hooks";
import LanguageQuickPicker from "../pickers/LanguageQuickPicker";
import FormControlLabel from "@material-ui/core/FormControlLabel";
import { Switch } from "@material-ui/core";
import { useTranslations } from "../helpers/i18n";
import { DEFAULT } from "../constants";
import { configuredAppName } from "../helpers/appName";
import { SidebarContext, useSidebarState, SIDEBAR_COLLAPSED_WIDTH } from "./SidebarContext";

export const APP_BAR_CONTRIBUTION_KEY = "core.AppBar";
export const MAIN_MENU_CONTRIBUTION_KEY = "core.MainMenu";
export const MAIN_SEARCHER_CONTRIBUTION_KEY = "core.MainSearcher";
export const ECONOMIC_UNIT_BUTTON_CONTRIBUTION_KEY = "policyholder.EconomicUnitChangeButton";

const useStyles = makeStyles((theme) => ({
  root: {
    display: "flex",
  },
  grow: {
    flexGrow: 1,
  },
  logo: {
    verticalAlign: "middle",
    margin: theme.typography.title.fontSize / 2,
    maxHeight: theme.typography.title.fontSize * 2,
  },
  appBar: {
    paddingRight: theme.jrnlDrawer.close.width,
    transition: theme.transitions.create(["margin", "width"], {
      easing: theme.transitions.easing.sharp,
      duration: theme.transitions.duration.leavingScreen,
    }),
  },
  appBarDrawer: {
    margin: theme.spacing(-1, 0, -1, 0),
    paddingRight: theme.jrnlDrawer.close.width,
    transition: theme.transitions.create(["margin", "width"], {
      easing: theme.transitions.easing.sharp,
      duration: theme.transitions.duration.leavingScreen,
    }),
    backgroundColor: theme.palette.secondary.second,
    color: theme.palette.text.primary,
  },

  toolbarDrawerLogout: {
    color: theme.palette.text.primary,
    button: {
      margin: theme.spacing(2),
      color: theme.palette.text.primary,
    },
  },

  appBarShift: {
    width: `calc(100% - ${theme.menu.drawer.width})`,
    marginLeft: theme.menu.drawer.width,
    transition: theme.transitions.create(["margin", "width"], {
      easing: theme.transitions.easing.easeOut,
      duration: theme.transitions.duration.enteringScreen,
    }),
  },
  menuButton: {
    margin: theme.spacing(0, 1, 0, 1),
    padding: 0,
  },
  autoHideMenuButton: {
    [theme.breakpoints.up("md")]: {
      display: "none",
    },
  },
  toolbar: {
    ...theme.mixins.toolbar,
    marginTop: theme.spacing(2),
  },
  drawer: {
    [theme.breakpoints.up("sm")]: {
      width: theme.menu.drawer.width,
      flexShrink: 0,
    },
    backgroundColor: theme.menu.drawer.backgroundColor,
  },
  drawerHeader: {
    ...theme.mixins.toolbar,
    margin: theme.spacing(1, 0, 1, 0),
    backgroundColor: theme.menu.drawer.backgroundColor,
  },
  drawerPaper: {
    width: theme.menu.drawer.width,
    backgroundColor: theme.menu.drawer.backgroundColor,
  },
  content: {
    flexGrow: 1,
    paddingRight: theme.jrnlDrawer.close.width - theme.spacing(1),
    transition: theme.transitions.create("margin", {
      easing: theme.transitions.easing.sharp,
      duration: theme.transitions.duration.leavingScreen,
    }),
  },
  contentShift: {
    transition: theme.transitions.create("margin", {
      easing: theme.transitions.easing.easeOut,
      duration: theme.transitions.duration.enteringScreen,
    }),
    marginLeft: theme.menu.drawer.width,
  },
  appName: {
    color: theme.palette.secondary.main,
    textTransform: "none",
    fontSize: theme.typography.title.fontSize,
  },
  appVersionsBox: {
    padding: 0,
    margin: 0,
    minWidth: theme.typography.title.fontSize / 2,
  },
  appVersions: {
    color: theme.palette.secondary.main,
    fontSize: theme.typography.title.fontSize / 2,
    verticalAlign: "text-bottom",
    marginRight: theme.spacing(2),
  },
  search: {
    position: "relative",
    borderRadius: theme.shape.borderRadius,
    backgroundColor: alpha(theme.palette.common.white, 0.15),
    "&:hover": {
      backgroundColor: alpha(theme.palette.common.white, 0.25),
    },
    marginLeft: 0,
    width: "100%",
    [theme.breakpoints.up("sm")]: {
      marginLeft: theme.spacing(1),
      width: "auto",
    },
  },
  searchIcon: {
    width: theme.spacing(9),
    height: "100%",
    position: "absolute",
    pointerEvents: "none",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  inputRoot: {
    color: "inherit",
    width: "100%",
  },
  inputInput: {
    padding: theme.spacing(1, 1, 1, 10),
    transition: theme.transitions.create("width"),
    width: "100%",
    [theme.breakpoints.up("sm")]: {
      width: 120,
      "&:focus": {
        width: 200,
      },
    },
  },
  drawer: {
    ...theme.mixins.toolbar,
    width: theme.menu.drawer.width,
    flexShrink: 0,
  },
  drawerPaper: {
    width: theme.menu.drawer.width,
    backgroundColor: theme.menu.drawer.backgroundColor,
  },
  drawerContainer: {
    overflow: "auto",
  },
  contentShiftLeftSideMenu: {
    transition: theme.transitions.create("margin", {
      easing: theme.transitions.easing.easeOut,
      duration: theme.transitions.duration.enteringScreen,
    }),
    marginLeft: theme.menu.drawer.width,
    marginRight: theme.jrnlDrawer.close.width,
  },
  sidebarPaper: {
    overflowX: "hidden",
    transition: theme.transitions.create("width", {
      easing: theme.transitions.easing.sharp,
      duration: theme.transitions.duration.enteringScreen,
    }),
  },
  sidebarPaperCollapsed: {
    width: theme.menu.drawer.collapsedWidth ?? SIDEBAR_COLLAPSED_WIDTH,
    transition: theme.transitions.create("width", {
      easing: theme.transitions.easing.sharp,
      duration: theme.transitions.duration.leavingScreen,
    }),
  },
  sidebarHeader: {
    display: "flex",
    alignItems: "center",
    flexShrink: 0,
  },
  sidebarHeaderCollapsed: {
    flexDirection: "column",
    paddingBottom: theme.spacing(1),
  },
  sidebarHome: {
    flexGrow: 1,
    minWidth: 0,
    whiteSpace: "nowrap",
  },
  sidebarToggle: {
    color: theme.palette.secondary.main,
    marginRight: theme.spacing(1),
    flexShrink: 0,
  },
  sidebarToggleCollapsed: {
    marginRight: 0,
  },
  contentSidebarCollapsed: {
    marginLeft: theme.menu.drawer.collapsedWidth ?? SIDEBAR_COLLAPSED_WIDTH,
    transition: theme.transitions.create("margin", {
      easing: theme.transitions.easing.sharp,
      duration: theme.transitions.duration.leavingScreen,
    }),
  },
  appBarNoJournal: {
    paddingRight: 0,
  },
  contentNoJournal: {
    marginRight: 0,
  },
}));

const RequireAuth = (props) => {
  const {
    children,
    logo,
    disableTextLogo,
    redirectTo,
    isSecondaryCalendar,
    setSecondaryCalendar,
    onEconomicDialogOpen,
    ...others
  } = props;
  const [isOpen, setOpen] = useBoolean();
  const [isDrawerOpen, setDrawerOpen] = useBoolean();
  const theme = useTheme();
  const classes = useStyles();
  const history = useHistory();
  const modulesManager = useModulesManager();
  const auth = useAuthentication();
  const sidebar = useSidebarState();
  const { formatMessage: formatCoreMessage } = useTranslations("core", modulesManager);
  // TODO: deprecate openimis-fe-core_js as a module config key
  const menuLeft =
    modulesManager.getConf("openimis-fe-core_js", "menuLeft") || modulesManager.getConf("fe-core", "menuLeft") || false;
  const calendarSwitch = modulesManager.getConf("fe-core", "allowSecondCalendar", false);
  const isWorker = modulesManager.getConf("fe-core", "isWorker", DEFAULT.IS_WORKER);
  const showJournalSidebar = modulesManager.getConf("fe-core", "showJournalSidebar", DEFAULT.SHOW_JOURNAL_SIDEBAR);
  // `appName` from the backend ModuleConfiguration wins; otherwise keep the
  // existing translation-driven label.
  const appNameFromConfig = configuredAppName(modulesManager);
  const appNameLabel = appNameFromConfig ?? (
    <FormattedMessage module="core" id="appName" defaultMessage={<FormattedMessage id="root.appName" />} />
  );

  const isAppBarMenu = useMemo(() => theme.menu.variant.toUpperCase() === "APPBAR", [theme.menu.variant]);

  if (!auth.isAuthenticated) {
    return <Redirect to={redirectTo} />;
  }

  if (menuLeft) {
    return (
      <>
        <AppBar
          position="fixed"
          className={clsx(classes.appBarDrawer, { [classes.appBarNoJournal]: !showJournalSidebar })}
        >
          <Toolbar className={classes.toolbarDrawer}>
            <Contributions {...others} contributionKey={APP_BAR_CONTRIBUTION_KEY}>
              <div className={classes.grow} />
            </Contributions>
            <LogoutButton className={classes.toolbarDrawerLogout} />
            <Help />
          </Toolbar>
        </AppBar>
        <Drawer
          className={classes.drawer}
          variant="permanent"
          classes={{
            paper: clsx(classes.drawerPaper, classes.sidebarPaper, sidebar.collapsed && classes.sidebarPaperCollapsed),
          }}
          anchor="left"
          PaperProps={{ component: "nav", id: "main-sidebar", "aria-label": formatCoreMessage("sidebar.label") }}
        >
          <div className={clsx(classes.sidebarHeader, sidebar.collapsed && classes.sidebarHeaderCollapsed)}>
            <Button
              className={clsx(classes.appName, classes.sidebarHome)}
              onClick={(e) => (window.location.href = "/front")}
            >
              {(isAppBarMenu || sidebar.collapsed) && <img className={classes.logo} src={logo} alt="Logo of openIMIS" />}
              {!sidebar.collapsed && !disableTextLogo && appNameLabel}
              {!sidebar.collapsed && (
                <Hidden smDown implementation="css">
                  <Tooltip title={modulesManager.getModulesVersions().join(", ")}>
                    <Typography variant="caption" className={classes.appVersions}>
                      {modulesManager.getOpenIMISVersion()}
                    </Typography>
                  </Tooltip>
                </Hidden>
              )}
            </Button>
            <Tooltip
              title={formatCoreMessage(sidebar.collapsed ? "sidebar.expand" : "sidebar.collapse")}
              placement="right"
            >
              <IconButton
                className={clsx(classes.sidebarToggle, sidebar.collapsed && classes.sidebarToggleCollapsed)}
                onClick={sidebar.toggle}
                aria-controls="main-sidebar"
                aria-expanded={!sidebar.collapsed}
                aria-label={formatCoreMessage(sidebar.collapsed ? "sidebar.expand" : "sidebar.collapse")}
              >
                {sidebar.collapsed ? <MenuIcon /> : <ChevronLeft />}
              </IconButton>
            </Tooltip>
          </div>
          <SidebarContext.Provider value={sidebar}>
            <MainMenuBar {...others} menuVariant="Drawer" contributionKey={MAIN_MENU_CONTRIBUTION_KEY}>
              <Divider />
            </MainMenuBar>
          </SidebarContext.Provider>
        </Drawer>
        {showJournalSidebar && <JournalDrawer open={isDrawerOpen} handleDrawer={setDrawerOpen.toggle} />}
        <main
          className={clsx(classes.contentShiftLeftSideMenu, {
            [classes.contentSidebarCollapsed]: sidebar.collapsed,
            [classes.contentNoJournal]: !showJournalSidebar,
          })}
        >
          {children}
        </main>
      </>
    );
  }
  const { formatMessage } = useTranslations(module, modulesManager);
  return (
    <>
      <AppBar
        position="fixed"
        className={clsx({
          [classes.appBarShift]: isOpen && theme.breakpoints.up("md"),
          [classes.appBar]: showJournalSidebar,
        })}
      >
        <Toolbar>
          <IconButton
            color="inherit"
            onClick={setOpen.toggle}
            className={clsx(classes.menuButton, isAppBarMenu && classes.autoHideMenuButton, isOpen && classes.hide)}
          >
            <MenuIcon />
          </IconButton>
          <Button className={classes.appName} onClick={(e) => history.push("/")}>
            {isAppBarMenu && (
              <Hidden smDown implementation="css">
                <img className={classes.logo} src={logo} alt="Logo of openIMIS" />
              </Hidden>
            )}
            {!disableTextLogo && appNameLabel}
          </Button>
          <Hidden smDown implementation="css">
            <Tooltip title={modulesManager.getModulesVersions().join(", ")}>
              <Typography variant="caption" className={classes.appVersions}>
                {modulesManager.getOpenIMISVersion()}
              </Typography>
            </Tooltip>
          </Hidden>
          {isAppBarMenu && (
            <Hidden smDown implementation="css">
              <MainMenuBar {...others} menuVariant="AppBar" contributionKey={MAIN_MENU_CONTRIBUTION_KEY}>
                <div onClick={setOpen.off} />
              </MainMenuBar>
            </Hidden>
          )}
          {isWorker ? (
            <div className={classes.grow} />
          ) : (
            <Contributions {...others} contributionKey={APP_BAR_CONTRIBUTION_KEY}>
              <div className={classes.grow} />
            </Contributions>
          )}
          {!!calendarSwitch && (
            <FormControlLabel
              control={
                <Switch color="secondary" checked={isSecondaryCalendar} onChange={setSecondaryCalendar.toggle} />
              }
              label={formatMessage("core.calendarSwitcher")}
              labelPlacement="start"
            />
          )}
          <LanguageQuickPicker />
          <Contributions
            contributionKey={ECONOMIC_UNIT_BUTTON_CONTRIBUTION_KEY}
            onEconomicDialogOpen={onEconomicDialogOpen}
          />
          <LogoutButton />
          <Help />
        </Toolbar>
      </AppBar>
      {isOpen && (
        <ClickAwayListener onClickAway={setOpen.off}>
          <nav className={classes.drawer}>
            <Drawer
              className={classes.drawer}
              variant="persistent"
              anchor="left"
              open={isOpen}
              classes={{
                paper: classes.drawerPaper,
              }}
            >
              <MainMenuBar {...others} menuVariant="Drawer" contributionKey={MAIN_MENU_CONTRIBUTION_KEY}>
                <Divider />
              </MainMenuBar>
            </Drawer>
          </nav>
        </ClickAwayListener>
      )}
      {showJournalSidebar && <JournalDrawer open={isDrawerOpen} handleDrawer={setDrawerOpen.toggle} />}
      <div className={classes.toolbar} />
      <main
        className={clsx({
          [classes.jrnlContentShift]: isDrawerOpen,
          [classes.content]: showJournalSidebar,
        })}
      >
        {children}
      </main>
    </>
  );
};

export default withWidth()(RequireAuth);
