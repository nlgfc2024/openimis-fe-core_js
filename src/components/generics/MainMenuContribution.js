import React, { Component, Fragment } from "react";
import * as Icons from "@material-ui/icons";
import PropTypes from "prop-types";
import MuiAccordion from "@material-ui/core/Accordion";
import MuiAccordionDetails from "@material-ui/core/AccordionDetails";
import MuiAccordionSummary from "@material-ui/core/AccordionSummary";
import ExpandMoreIcon from "@material-ui/icons/ExpandMore";
import Typography from "@material-ui/core/Typography";
import { withTheme, withStyles, alpha } from "@material-ui/core/styles";
import clsx from "clsx";
import ListItem from "@material-ui/core/ListItem";
import ListItemIcon from "@material-ui/core/ListItemIcon";
import ListItemText from "@material-ui/core/ListItemText";
import {
  Divider,
  List,
  IconButton,
  MenuList,
  MenuItem,
  Button,
  Popper,
  Grow,
  Paper,
  ClickAwayListener,
  ButtonBase,
  Tooltip,
} from "@material-ui/core";
import withModulesManager from "../../helpers/modules";
import { _historyPush } from "../../helpers/history";
import { menuEntryMatchesLocationPath } from "../../helpers/utils";
import { SidebarContext } from "../SidebarContext";


const styles = (theme) => ({
  panel: {
    margin: "0 !important",
    padding: 0,
  },
  drawerHeading: {
    fontSize: theme.menu.drawer.fontSize,
    fontWeight: theme.menu.drawer.fontWeight,
    color: theme.menu.drawer.textColor,
  },
  drawerDivider: {
    // width: 100
  },
  menuHeading: {
    fontSize: theme.menu.appBar.fontSize,
    color: theme.palette.text.second,
    paddingTop: theme.menu.appBar.fontSize / 2,
    textTransform: "none",
  },
  appBarMenuPaper: {
    borderTopLeftRadius: 0,
    borderTopRightRadius: 0,
  },
  popper: {
    zIndex: 1200,
  },
  railItem: {
    width: "100%",
    height: 56,
    backgroundColor: theme.palette.primary.main,
    color: theme.palette.secondary.main,
    borderBottom: `1px solid ${alpha(theme.palette.secondary.main, 0.12)}`,
    transition: theme.transitions.create(["background-color", "box-shadow"], {
      duration: theme.transitions.duration.shortest,
    }),
    "&:hover, &$railItemOpen, &.Mui-focusVisible": {
      backgroundColor: alpha(theme.palette.primary.main, 0.85),
    },
  },
  railItemActive: {
    boxShadow: `inset 4px 0 0 ${theme.palette.secondary.main}`,
  },
  railItemOpen: {},
  railLetter: {
    fontSize: theme.menu.drawer.fontSize,
    fontWeight: 600,
  },
  railPopper: {
    zIndex: theme.zIndex.modal,
  },
  railFlyout: {
    minWidth: 240,
    marginLeft: theme.spacing(0.5),
    overflow: "hidden",
  },
  railFlyoutHeading: {
    padding: theme.spacing(1.5, 2),
    backgroundColor: theme.palette.primary.main,
    color: theme.palette.secondary.main,
    fontWeight: 600,
  },
  railFlyoutItem: {
    color: theme.palette.primary.main,
  },
});

const Accordion = withStyles({
  root: {
    boxShadow: "none",
    "&:not(:last-child)": {
      borderBottom: 0,
    },
    "&:before": {
      display: "none",
    },
    "&$expanded": {
      margin: "auto",
    },
  },
  expanded: {},
})(MuiAccordion);

const AccordionSummary = withStyles((theme) => ({
  root: {
    backgroundColor: theme.palette.primary.main,
    color: theme.palette.secondary.main,
    minHeight: 56,
    "&$expanded": {
      minHeight: 56,
    },
  },
  content: {
    margin: "0",
    padding: "0",
    alignItems: 'center',
    justifyContent: 'start',
    "&$expanded": {
      margin: "0",
    },
    color: theme.palette.secondary.main
  },
  expanded: {},
}))(MuiAccordionSummary);

const AccordionDetails = withStyles((theme) => ({
  root: {
    padding: theme.spacing(2),
    display: "block",
  },
}))(MuiAccordionDetails);

const getIconComponent = (iconName) => {
  const IconComponent = Icons[iconName];
  if (IconComponent) {
    return <IconComponent />;
  }
  return null;
};

function fetchSubmenuConfig(modulesManager, allEntries, entries, menuId, rights) {
  const menuConfig = modulesManager.getConf("fe-core", "menus", []);
  const isMenuConfigEmpty = !(menuConfig?.length);
  const submenuMapping = {};
  const menuIcons = {};
  const menuNames = {};
  const copyOfEntries = entries;

  if (!isMenuConfigEmpty) {
    menuConfig
      .filter(menu => menu.id == menuId)
      .forEach(menu => {
        (menu.submenus || []).forEach(submenu => {
          submenuMapping[submenu.id] = submenu.position;
          if (submenu.icon) {
            menuIcons[submenu.id] = submenu.icon;
          }
          // A configured name replaces the module's text for that item, as a menu's name does
          if (submenu.name) {
            menuNames[submenu.id] = submenu.name;
          }
        });
      });

    const updatedEntries = allEntries
      .map(entry => {
        const customIcon = menuIcons[entry.id];
        return {
          ...entry,
          position: submenuMapping[entry.id] || null,
          icon: customIcon ? getIconComponent(customIcon) : entry.icon,
          text: menuNames[entry.id] || entry.text,
        };
      })
      .filter(entry => entry.position !== null)
      .sort((a, b) => a.position - b.position);

    const uniqueEntries = new Map();
    updatedEntries.forEach(entry => {
      if (!uniqueEntries.has(entry.id)) {
        uniqueEntries.set(entry.id, entry);
      }
    });

    return Array.from(uniqueEntries.values()).filter(entry => {
      return !entry.filter || entry.filter(rights);
    });
  }

  const uniqueEntriesFallback = new Map();
  copyOfEntries.forEach(entry => {
    if (!uniqueEntriesFallback.has(entry.id)) {
      uniqueEntriesFallback.set(entry.id, entry);
    }
  });

  return Array.from(uniqueEntriesFallback.values()).filter((entry) => (
    !entry.filter || entry.filter(rights)
  ));
}

class MainMenuContribution extends Component {
  constructor(props) {
    super(props);
    this.state = {
      expanded: props.isInitiallyOpen || false,
      anchorRef: React.createRef(),
      railOpen: false,
    };
    this.railAnchorRef = React.createRef();
  }

  static contextType = SidebarContext;

  toggleRail = () => {
    this.setState((state) => ({ railOpen: !state.railOpen }));
  };

  closeRail = (event) => {
    if (event && this.railAnchorRef.current?.contains(event.target)) {
      return;
    }
    this.setState({ railOpen: false });
  };

  handleRailSelect = (e, route) => {
    // keep ctrl/middle click opening a new tab
    if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    this.setState({ railOpen: false });
    this.redirect(route);
  };

  toggleExpanded = (event) => {
    this.setState({ expanded: !this.state.expanded });
  };

  handleMenuClose = (event) => {
    if (this.state.anchorRef.current && this.state.anchorRef.current.contains(event.target)) {
      return;
    }
    this.toggleExpanded(event);
  };

  handleMenuSelect = (e, route) => {
    // block normal href only for left click
    if (e.type === 'click') {
      e.stopPropagation();
      e.preventDefault();
    }
    this.toggleExpanded(e);
    this.redirect(route);
  };

  redirect(route) {
    const { modulesManager, history } = this.props;
    _historyPush(modulesManager, history, route);
  }

  appBarMenu = (entries) => {
    return (
      <Fragment>
        <Button ref={this.state.anchorRef} onClick={this.toggleExpanded} className={this.props.classes.menuHeading}>
          {this.props.header}
          <ExpandMoreIcon />
        </Button>
        <Popper
          className={this.props.classes.popper}
          open={this.state.expanded}
          anchorEl={this.state.anchorRef.current}
          transition
        >
          {({ TransitionProps, placement }) => (
            <Grow
              {...TransitionProps}
              style={{
                transformOrigin: placement === "bottom" ? "center top" : "center bottom",
              }}
            >
              <Paper className={this.props.classes.appBarMenuPaper} id={`${this.props.header}-menu-list`}>
                <ClickAwayListener onClickAway={this.handleMenuClose}>
                  <MenuList>
                    {entries.map((entry, idx) => (
                      <div key={`${this.props.header}_${idx}_menuItem`}>
                        <MenuItem onClick={(e) => this.handleMenuSelect(e, entry.route)}  component="a"  href={`${process.env.PUBLIC_URL || ""}${entry.route}`} passHref>
                          <ListItemIcon>{entry.icon}</ListItemIcon>
                          <ListItemText primary={entry.text}/>

                        </MenuItem>
                        {entry.withDivider && (
                          <Divider
                            key={`${this.props.header}_${idx}_divider`}
                            className={this.props.classes.drawerDivider}
                          />
                        )}
                      </div>
                    ))}
                  </MenuList>
                </ClickAwayListener>
              </Paper>
            </Grow>
          )}
        </Popper>
      </Fragment>
    );
  };

  drawerMenu = (entries) => {
    return (
      <Accordion className={this.props.classes.panel} expanded={this.state.expanded} onChange={this.toggleExpanded}>
        <AccordionSummary expandIcon={<ExpandMoreIcon />} id={`${this.props.header}-header`}>
          <IconButton>{this.props.icon}</IconButton>
          <Typography className={this.props.classes.drawerHeading}>{this.props.header}</Typography>
        </AccordionSummary>
        <AccordionDetails>
          <List component="nav">
            {entries.map((entry, idx) => (
              <Fragment key={`${this.props.header}_${idx}`}>
                <ListItem
                  button
                  key={`${this.props.header}_${idx}_item`}
                  onClick={(e) => {
                    this.redirect(entry.route);
                  }}
                  selected={menuEntryMatchesLocationPath(entry)}
                >
                  {entry.icon && <ListItemIcon>{entry.icon}</ListItemIcon>}
                  <ListItemText primary={entry.text}/>
                </ListItem>
                {entry.withDivider && (
                  <Divider key={`${this.props.header}_${idx}_divider`} className={this.props.classes.drawerDivider} />
                )}
              </Fragment>
            ))}
          </List>
        </AccordionDetails>
      </Accordion>
    );
  };

  // Collapsed sidebar: one icon per menu, its entries in a flyout beside the rail
  railMenu = (entries) => {
    const { classes, header, icon, menuId } = this.props;
    const { railOpen } = this.state;
    const isActive = entries.some(menuEntryMatchesLocationPath);
    const flyoutId = `${menuId}-rail-flyout`;
    return (
      <Fragment>
        <Tooltip title={header} placement="right" disableHoverListener={railOpen} disableFocusListener={railOpen}>
          <ButtonBase
            ref={this.railAnchorRef}
            className={clsx(classes.railItem, isActive && classes.railItemActive, railOpen && classes.railItemOpen)}
            onClick={this.toggleRail}
            aria-label={typeof header === "string" ? header : undefined}
            aria-haspopup="menu"
            aria-expanded={railOpen}
            aria-controls={railOpen ? flyoutId : undefined}
          >
            {icon || (
              <span className={classes.railLetter} aria-hidden>
                {typeof header === "string" ? header.charAt(0).toUpperCase() : "•"}
              </span>
            )}
          </ButtonBase>
        </Tooltip>
        <Popper
          open={railOpen}
          anchorEl={this.railAnchorRef.current}
          placement="right-start"
          className={classes.railPopper}
          modifiers={{ preventOverflow: { boundariesElement: "viewport" } }}
          transition
        >
          {({ TransitionProps }) => (
            <Grow {...TransitionProps} style={{ transformOrigin: "left top" }}>
              <Paper className={classes.railFlyout} elevation={8}>
                <ClickAwayListener onClickAway={this.closeRail}>
                  <div>
                    <Typography variant="subtitle2" className={classes.railFlyoutHeading}>
                      {header}
                    </Typography>
                    <MenuList
                      id={flyoutId}
                      autoFocusItem={railOpen}
                      onKeyDown={(e) => {
                        if (e.key === "Escape" || e.key === "Tab") {
                          this.setState({ railOpen: false });
                          if (e.key === "Escape") this.railAnchorRef.current?.focus();
                        }
                      }}
                    >
                      {entries.map((entry, idx) => (
                        <MenuItem
                          key={`${header}_${idx}_railItem`}
                          component="a"
                          href={`${process.env.PUBLIC_URL || ""}${entry.route}`}
                          className={classes.railFlyoutItem}
                          selected={menuEntryMatchesLocationPath(entry)}
                          divider={!!entry.withDivider}
                          onClick={(e) => this.handleRailSelect(e, entry.route)}
                        >
                          {entry.icon && <ListItemIcon>{entry.icon}</ListItemIcon>}
                          <ListItemText primary={entry.text} />
                        </MenuItem>
                      ))}
                    </MenuList>
                  </div>
                </ClickAwayListener>
              </Paper>
            </Grow>
          )}
        </Popper>
      </Fragment>
    );
  };

  render() {
    const { menuVariant, modulesManager } = this.props;
    const allEntries = modulesManager.getMenuEntries();
    const updatedEntries = fetchSubmenuConfig(
      modulesManager, allEntries, this.props.entries, this.props.menuId, this.props.rights
    );
    if (menuVariant === "AppBar") {
      return this.appBarMenu(updatedEntries);
    } else if (this.context?.collapsed) {
      return this.railMenu(updatedEntries);
    } else {
      return this.drawerMenu(updatedEntries);
    }
  }
}

MainMenuContribution.propTypes = {
  header: PropTypes.string.isRequired,
  entries: PropTypes.array.isRequired,
  history: PropTypes.object.isRequired,
  menuId: PropTypes.object.isRequired,
};

export default withModulesManager(withTheme(withStyles(styles)(MainMenuContribution)));
