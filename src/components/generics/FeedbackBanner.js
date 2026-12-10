import React from "react";
import PropTypes from "prop-types";
import { IconButton, Paper, Typography } from "@material-ui/core";
import { fade, makeStyles } from "@material-ui/core/styles";
import CheckCircleOutlineIcon from "@material-ui/icons/CheckCircleOutline";
import CloseIcon from "@material-ui/icons/Close";
import ErrorOutlineIcon from "@material-ui/icons/ErrorOutline";
import InfoOutlinedIcon from "@material-ui/icons/InfoOutlined";
import WarningOutlinedIcon from "@material-ui/icons/WarningOutlined";

const icons = {
  error: ErrorOutlineIcon,
  info: InfoOutlinedIcon,
  success: CheckCircleOutlineIcon,
  warning: WarningOutlinedIcon,
};

const useStyles = makeStyles((theme) => ({
  root: ({ severity, onClose }) => {
    const palette = theme.palette[severity] || theme.palette.info;
    return {
      alignItems: "flex-start",
      backgroundColor: fade(palette.main, 0.12),
      borderRadius: theme.shape.borderRadius,
      color: palette.dark,
      display: "flex",
      gap: theme.spacing(1),
      padding: theme.spacing(1.5),
      paddingRight: onClose ? theme.spacing(0.5) : theme.spacing(1.5),
    };
  },
  icon: { marginTop: 2 },
  title: { fontWeight: 600 },
  content: { flex: 1 },
  closeButton: {
    alignSelf: "flex-start",
    height: 44,
    marginTop: theme.spacing(-0.75),
    width: 44,
  },
}));

const FeedbackBanner = ({ children, onClose, severity = "info", title }) => {
  const classes = useStyles({ severity, onClose });
  const Icon = icons[severity] || icons.info;

  return (
    <Paper
      aria-live={severity === "error" ? "assertive" : "polite"}
      className={classes.root}
      elevation={0}
      role={severity === "error" ? "alert" : "status"}
    >
      <Icon className={classes.icon} fontSize="small" />
      <div className={classes.content}>
        {title && <Typography className={classes.title}>{title}</Typography>}
        {children && (typeof children === "string" ? <Typography variant="body2">{children}</Typography> : children)}
      </div>
      {onClose && (
        <IconButton aria-label="Close" className={classes.closeButton} onClick={onClose} size="small">
          <CloseIcon />
        </IconButton>
      )}
    </Paper>
  );
};

FeedbackBanner.defaultProps = {
  children: null,
  onClose: null,
  severity: "info",
  title: null,
};

FeedbackBanner.propTypes = {
  children: PropTypes.node,
  onClose: PropTypes.func,
  severity: PropTypes.oneOf(["error", "info", "success", "warning"]),
  title: PropTypes.string,
};

export default FeedbackBanner;
