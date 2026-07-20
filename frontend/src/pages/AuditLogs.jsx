import { useEffect, useState } from "react";
import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  Grid,
  InputLabel,
  MenuItem,
  Pagination,
  Select,
  Stack,
  TextField,
  Typography,
} from "@mui/material";

import Loader from "../components/Loader";
import DataTable from "../components/DataTable";

import { getAuditLogs } from "../api/auditApi";

import toast from "react-hot-toast";

export default function AuditLogs() {
  const [loading, setLoading] = useState(false);

  const [logs, setLogs] = useState([]);

  const [page, setPage] = useState(1);

  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 1,
  });

  const [action, setAction] = useState("");
  const [tableName, setTableName] = useState("");

  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const [selectedLog, setSelectedLog] = useState(null);

  const [openDialog, setOpenDialog] = useState(false);

  const fetchLogs = async () => {
    try {
      setLoading(true);

      const res = await getAuditLogs({
        page,
        limit: 10,
        action,
        tableName,
        startDate,
        endDate,
      });

      setLogs(res.data.data.logs);

      setPagination(res.data.data.pagination);
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to load audit logs");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, [page, action, tableName, startDate, endDate]);

  const openDetails = (row) => {
    setSelectedLog(row);
    setOpenDialog(true);
  };

  const closeDialog = () => {
    setSelectedLog(null);
    setOpenDialog(false);
  };

  const columns = [
    {
      field: "action",
      headerName: "Action",
    },
    {
      field: "tableName",
      headerName: "Table",
    },
    {
      field: "recordId",
      headerName: "Record ID",
    },
    {
      field: "user",
      headerName: "User",
      render: (row) => row.user?.name || "-",
    },
    {
      field: "createdAt",
      headerName: "Date",
      render: (row) => new Date(row.createdAt).toLocaleString(),
    },
    {
      field: "details",
      headerName: "Details",
      render: (row) => (
        <Button
          size="small"
          variant="outlined"
          onClick={() => openDetails(row)}
        >
          View
        </Button>
      ),
    },
  ];
  return (
    <Box>
      <Stack
        direction="row"
        justifyContent="space-between"
        alignItems="center"
        mb={3}
      >
        <Typography variant="h4" fontWeight="bold">
          Audit Logs
        </Typography>
      </Stack>

      {/* Filters */}

      <Grid container spacing={2} mb={3}>
        <Grid item xs={12} md={3}>
          <FormControl fullWidth>
            <InputLabel>Action</InputLabel>

            <Select
              value={action}
              label="Action"
              onChange={(e) => {
                setAction(e.target.value);
                setPage(1);
              }}
            >
              <MenuItem value="">All</MenuItem>

              <MenuItem value="CREATE">CREATE</MenuItem>
              <MenuItem value="UPDATE">UPDATE</MenuItem>
              <MenuItem value="DELETE">DELETE</MenuItem>
              <MenuItem value="PURCHASE">PURCHASE</MenuItem>
              <MenuItem value="TRANSFER">TRANSFER</MenuItem>
              <MenuItem value="ASSIGNMENT">ASSIGNMENT</MenuItem>
              <MenuItem value="EXPENDITURE">EXPENDITURE</MenuItem>
            </Select>
          </FormControl>
        </Grid>

        <Grid item xs={12} md={3}>
          <FormControl fullWidth>
            <InputLabel>Table</InputLabel>

            <Select
              value={tableName}
              label="Table"
              onChange={(e) => {
                setTableName(e.target.value);
                setPage(1);
              }}
            >
              <MenuItem value="">All</MenuItem>

              <MenuItem value="Base">Base</MenuItem>
              <MenuItem value="Equipment">Equipment</MenuItem>
              <MenuItem value="Inventory">Inventory</MenuItem>
              <MenuItem value="Purchase">Purchase</MenuItem>
              <MenuItem value="Transfer">Transfer</MenuItem>
              <MenuItem value="Assignment">Assignment</MenuItem>
            </Select>
          </FormControl>
        </Grid>

        <Grid item xs={12} md={3}>
          <TextField
            fullWidth
            type="date"
            label="Start Date"
            InputLabelProps={{ shrink: true }}
            value={startDate}
            onChange={(e) => {
              setStartDate(e.target.value);
              setPage(1);
            }}
          />
        </Grid>

        <Grid item xs={12} md={3}>
          <TextField
            fullWidth
            type="date"
            label="End Date"
            InputLabelProps={{ shrink: true }}
            value={endDate}
            onChange={(e) => {
              setEndDate(e.target.value);
              setPage(1);
            }}
          />
        </Grid>
      </Grid>

      {loading ? (
        <Loader />
      ) : (
        <>
          <Typography mb={2}>Total Logs: {pagination.total}</Typography>

          <DataTable columns={columns} rows={logs} />

          <Stack mt={3} alignItems="center">
            <Pagination
              page={page}
              count={pagination.totalPages}
              color="primary"
              onChange={(_, value) => setPage(value)}
            />
          </Stack>
        </>
      )}

      {/* Details Dialog */}

      <Dialog open={openDialog} onClose={closeDialog} maxWidth="md" fullWidth>
        <DialogTitle>Audit Log Details</DialogTitle>

        <DialogContent dividers>
          {selectedLog && (
            <Stack spacing={3}>
              <Typography>
                <strong>Action:</strong> {selectedLog.action}
              </Typography>

              <Typography>
                <strong>Table:</strong> {selectedLog.tableName}
              </Typography>

              <Typography>
                <strong>Record ID:</strong> {selectedLog.recordId}
              </Typography>

              <Typography>
                <strong>User:</strong> {selectedLog.user?.name}
              </Typography>

              <Typography>
                <strong>Date:</strong>{" "}
                {new Date(selectedLog.createdAt).toLocaleString()}
              </Typography>

              <Box>
                <Typography variant="h6" gutterBottom>
                  Old Data
                </Typography>

                <pre
                  style={{
                    background: "#f5f5f5",
                    padding: "12px",
                    borderRadius: "8px",
                    overflow: "auto",
                    whiteSpace: "pre-wrap",
                  }}
                >
                  {JSON.stringify(selectedLog.oldData, null, 2)}
                </pre>
              </Box>

              <Box>
                <Typography variant="h6" gutterBottom>
                  New Data
                </Typography>

                <pre
                  style={{
                    background: "#f5f5f5",
                    padding: "12px",
                    borderRadius: "8px",
                    overflow: "auto",
                    whiteSpace: "pre-wrap",
                  }}
                >
                  {JSON.stringify(selectedLog.newData, null, 2)}
                </pre>
              </Box>
            </Stack>
          )}
        </DialogContent>

        <DialogActions>
          <Button onClick={closeDialog}>Close</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
