import React, { useEffect, useState } from "react";
import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableRow,
  Tabs,
  Typography,
} from "@material-ui/core";
import { makeStyles } from "@material-ui/core/styles";

import { baseApiUrl } from "../../actions";
import { useModulesManager } from "../../helpers/modules";
import { useTranslations } from "../../helpers/i18n";

const useStyles = makeStyles((theme) => ({
  cell: { border: `1px solid ${theme.palette.divider}` },
  frame: { width: "100%", height: "100%", border: 0 },
  image: { maxWidth: "100%", maxHeight: "100%" },
}));

const IMAGE_TYPES = ["image/png", "image/jpeg", "image/gif", "image/webp"];

// How a file of this type is shown in the viewer: "pdf", "image", or null when it can only be downloaded
export function documentPreviewKind(mimetype) {
  if (mimetype === "application/pdf") return "pdf";
  if (IMAGE_TYPES.includes(mimetype)) return "image";
  return null;
}

// Loads a document with the user's session and keeps it as a local object URL, so it is shown in the page
function useDocumentFile(document, enabled) {
  const [file, setFile] = useState({ url: null, error: false, loading: false });
  useEffect(() => {
    if (!document || !enabled) {
      setFile({ url: null, error: false, loading: false });
      return undefined;
    }
    const controller = new AbortController();
    let url = null;
    setFile({ url: null, error: false, loading: true });
    fetch(`${baseApiUrl}/${document.url}`, { credentials: "same-origin", signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error(`${response.status}`);
        return response.blob();
      })
      .then((blob) => {
        // Typed as the caller expects, so the frame never renders what the server sniffed it to be.
        url = URL.createObjectURL(new Blob([blob], { type: document.mimetype }));
        setFile({ url, error: false, loading: false });
      })
      .catch((error) => {
        if (error.name !== "AbortError") setFile({ url: null, error: true, loading: false });
      });
    return () => {
      controller.abort();
      if (url) URL.revokeObjectURL(url);
    };
  }, [document?.id, enabled]);
  return file;
}

// A spreadsheet's sheets as rows, read by the server from the stored file
function useDocumentTable(document) {
  const [table, setTable] = useState({ sheets: null, error: false, loading: false });
  useEffect(() => {
    if (!document?.tableUrl) {
      setTable({ sheets: null, error: false, loading: false });
      return undefined;
    }
    const controller = new AbortController();
    setTable({ sheets: null, error: false, loading: true });
    fetch(`${baseApiUrl}/${document.tableUrl}`, { credentials: "same-origin", signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error(`${response.status}`);
        return response.json();
      })
      .then((data) => setTable({ sheets: data.sheets || [], error: false, loading: false }))
      .catch((error) => {
        if (error.name !== "AbortError") setTable({ sheets: null, error: true, loading: false });
      });
    return () => controller.abort();
  }, [document?.id]);
  return table;
}

// Fetches the original file and saves it, for files shown as a table or not shown at all
async function downloadDocument(document) {
  const response = await fetch(`${baseApiUrl}/${document.url}`, { credentials: "same-origin" });
  if (!response.ok) throw new Error(`${response.status}`);
  const url = URL.createObjectURL(await response.blob());
  const link = window.document.createElement("a");
  link.href = url;
  link.download = document.filename || "document";
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 0);
}

function SheetTable({ sheet, formatMessage }) {
  const classes = useStyles();
  if (!sheet.rows.length) return <Typography variant="body2">{formatMessage("documentViewer.emptySheet")}</Typography>;
  return (
    <>
      <Table size="small">
        <TableBody>
          {sheet.rows.map((row, rowIndex) => (
            <TableRow key={rowIndex}>
              {row.map((value, columnIndex) => (
                <TableCell key={columnIndex} className={classes.cell}>
                  {value}
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
      {sheet.truncated && (
        <Box mt={1}>
          <Typography variant="body2" color="textSecondary">
            {formatMessage("documentViewer.truncated")}
          </Typography>
        </Box>
      )}
    </>
  );
}

/**
 * Shows stored documents in a dialog: PDFs and images in the page, spreadsheets as tables, anything else for
 * download. Closed while `index` is null.
 *
 * documents: [{ id, url, filename, label, mimetype, tableUrl }], where `url` (the file) and the optional
 *   `tableUrl` (a spreadsheet's sheets as JSON: { sheets: [{ name, rows, truncated }] }) are paths under the API,
 *   without a leading slash, fetched with the user's session.
 * index / onIndexChange: the document shown, and moving between documents when there are several.
 * actions: optional (document) => buttons shown next to Download, such as review actions.
 */
function DocumentViewer({ documents, index, onIndexChange, onClose, actions }) {
  const classes = useStyles();
  const modulesManager = useModulesManager();
  const { formatMessage, formatMessageWithValues } = useTranslations("core", modulesManager);
  const [sheetIndex, setSheetIndex] = useState(0);
  const [downloadFailed, setDownloadFailed] = useState(false);
  const document = index === null || index === undefined ? null : documents[index];
  const kind = document ? documentPreviewKind(document.mimetype) : null;
  const file = useDocumentFile(document, !!kind);
  const table = useDocumentTable(document);
  useEffect(() => {
    setSheetIndex(0);
    setDownloadFailed(false);
  }, [document?.id]);
  if (!document) return null;

  const several = documents.length > 1;
  const loading = file.loading || table.loading;
  const failed = file.error || table.error || downloadFailed;
  const sheets = table.sheets || [];
  const download = () => {
    setDownloadFailed(false);
    if (file.url) {
      const link = window.document.createElement("a");
      link.href = file.url;
      link.download = document.filename || "document";
      link.click();
    } else {
      downloadDocument(document).catch(() => setDownloadFailed(true));
    }
  };

  return (
    <Dialog open onClose={onClose} fullWidth maxWidth="lg">
      <DialogTitle disableTypography>
        <Typography variant="h6">{document.label || document.filename}</Typography>
        <Typography variant="body2" color="textSecondary">
          {several &&
            `${formatMessageWithValues("documentViewer.position", {
              current: index + 1,
              total: documents.length,
            })} · `}
          {document.filename}
        </Typography>
      </DialogTitle>
      <DialogContent dividers>
        {sheets.length > 1 && (
          <Tabs value={sheetIndex} onChange={(event, value) => setSheetIndex(value)} indicatorColor="primary">
            {sheets.map((sheet, i) => (
              <Tab key={i} value={i} label={sheet.name} />
            ))}
          </Tabs>
        )}
        <Box
          height="70vh"
          display="flex"
          alignItems={sheets.length ? "flex-start" : "center"}
          justifyContent={sheets.length ? "flex-start" : "center"}
          overflow="auto"
        >
          {loading && <Typography variant="body2">{formatMessage("documentViewer.loading")}</Typography>}
          {failed && (
            <Typography variant="body2" color="error">
              {formatMessage("documentViewer.error")}
            </Typography>
          )}
          {file.url && kind === "pdf" && <iframe title={document.filename} src={file.url} className={classes.frame} />}
          {file.url && kind === "image" && <img src={file.url} alt={document.label} className={classes.image} />}
          {!!sheets.length && <SheetTable sheet={sheets[sheetIndex] || sheets[0]} formatMessage={formatMessage} />}
          {table.sheets && !sheets.length && (
            <Typography variant="body2">{formatMessage("documentViewer.emptySheet")}</Typography>
          )}
          {!kind && !document.tableUrl && !failed && (
            <Typography variant="body2">{formatMessage("documentViewer.noPreview")}</Typography>
          )}
        </Box>
      </DialogContent>
      <DialogActions>
        {several && (
          <>
            <Button disabled={index === 0} onClick={() => onIndexChange(index - 1)}>
              {formatMessage("documentViewer.previous")}
            </Button>
            <Button disabled={index === documents.length - 1} onClick={() => onIndexChange(index + 1)}>
              {formatMessage("documentViewer.next")}
            </Button>
          </>
        )}
        <Box flexGrow={1} />
        {actions?.(document)}
        <Button disabled={!!kind && !file.url} onClick={download}>
          {formatMessage("documentViewer.download")}
        </Button>
        <Button color="primary" onClick={onClose}>
          {formatMessage("documentViewer.close")}
        </Button>
      </DialogActions>
    </Dialog>
  );
}

export default DocumentViewer;
