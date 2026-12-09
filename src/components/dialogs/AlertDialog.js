import React, { Component } from "react";
import { bindActionCreators } from "redux";
import { injectIntl } from "react-intl";
import { connect } from "react-redux";
import {
  Dialog,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Typography,
  Grid,
  IconButton,
  Tooltip,
} from "@material-ui/core";
import ArrowDropDownIcon from "@material-ui/icons/ArrowDropDown";
import ArrowRightIcon from "@material-ui/icons/ArrowRight";
import CloseIcon from "@material-ui/icons/Close";
import { clearAlert } from "../../actions";
import { formatMessage } from "../../helpers/i18n";
import { ensureArray } from "../../helpers/utils";
import FeedbackBanner from "../generics/FeedbackBanner";

class AlertDialog extends Component {
  state = {
    expanded: false,
  };

  toggleOpen = () => {
    this.setState({ expanded: !this.state.expanded });
  };

  dismissAlert = () => {
    const { clearAlert } = this.props;
    clearAlert();
  };

  render() {
    const { intl, alert } = this.props;
    const isSuccess = alert?.severity === "success";
    return (
      <Dialog
        open={Boolean(alert)}
        onClose={this.dismissAlert}
      >
        {alert && (
          <>
            <Tooltip title={formatMessage(intl, "core", "close")}>
              <IconButton
                aria-label={formatMessage(intl, "core", "close")}
                onClick={this.dismissAlert}
                style={{ height: 44, position: "absolute", right: 8, top: 8, width: 44, zIndex: 1 }}
              >
                <CloseIcon />
              </IconButton>
            </Tooltip>
            {!isSuccess && <DialogTitle style={{ paddingRight: 64 }}>{alert.title ?? formatMessage(intl, "core", "FatalError.title")}</DialogTitle>}
            <DialogContent>
              {isSuccess ? (
                <FeedbackBanner severity="success" title={alert.title}>
                  {ensureArray(alert.message).map((message, i) => (
                    <DialogContentText key={`message-${i}`} style={{ color: "inherit", marginBottom: 0 }}>{message}</DialogContentText>
                  ))}
                </FeedbackBanner>
              ) : (
                <Grid container>
                  <Grid item onClick={this.toggleOpen}>
                    {alert.detail && this.state.expanded && <ArrowDropDownIcon />}
                    {alert.detail && !this.state.expanded && <ArrowRightIcon />}
                  </Grid>
                  <Grid item>
                    <Grid container onClick={this.toggleOpen}>
                      {ensureArray(alert.message ?? formatMessage(intl, "core", "FatalError.message")).map(
                        (message, i) => (
                          <Grid key={`message-${i}`} item>
                            <DialogContentText>{message}</DialogContentText>
                          </Grid>
                        ),
                      )}
                    </Grid>
                    {alert.detail && (
                      <Typography style={{ visibility: this.state.expanded ? "visible" : "hidden" }}>
                        {alert.detail}
                      </Typography>
                    )}
                  </Grid>
                </Grid>
              )}
            </DialogContent>
          </>
        )}
      </Dialog>
    );
  }
}

const mapDispatchToProps = (dispatch) => {
  return bindActionCreators(
    {
      clearAlert,
    },
    dispatch,
  );
};

export default injectIntl(connect((state) => ({ alert: state.core.alert }), mapDispatchToProps)(AlertDialog));
