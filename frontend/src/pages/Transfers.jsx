import { useEffect, useState } from "react";
import {
  Box,
  Button,
  CircularProgress,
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

import { Controller, useForm } from "react-hook-form";
import toast from "react-hot-toast";

import Loader from "../components/Loader";
import DataTable from "../components/DataTable";

import { getTransfers, createTransfer } from "../api/transferApi";

import { getBases } from "../api/baseApi";
import { getEquipment } from "../api/equipmentApi";

export default function Transfers() {
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const [transfers, setTransfers] = useState([]);

  const [bases, setBases] = useState([]);
  const [equipment, setEquipment] = useState([]);

  const [page, setPage] = useState(1);
  const [limit] = useState(10);

  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 1,
  });

  const [fromBaseFilter, setFromBaseFilter] = useState("");
  const [toBaseFilter, setToBaseFilter] = useState("");
  const [equipmentFilter, setEquipmentFilter] = useState("");

  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const [openDialog, setOpenDialog] = useState(false);

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    defaultValues: {
      fromBaseId: "",
      toBaseId: "",
      equipmentId: "",
      quantity: 1,
      remarks: "",
    },
  });

  const fetchTransfers = async () => {
    try {
      setLoading(true);

      const res = await getTransfers({
        page,
        limit,
        fromBaseId: fromBaseFilter,
        toBaseId: toBaseFilter,
        equipmentId: equipmentFilter,
        startDate,
        endDate,
      });

      setTransfers(res.data.data.transfers);
      setPagination(res.data.data.pagination);
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to fetch transfers");
    } finally {
      setLoading(false);
    }
  };

  const fetchDropdowns = async () => {
    try {
      const [basesRes, equipmentRes] = await Promise.all([
        getBases({
          page: 1,
          limit: 1000,
        }),
        getEquipment({
          page: 1,
          limit: 1000,
        }),
      ]);

      setBases(basesRes.data.data.bases);
      setEquipment(equipmentRes.data.data.equipment);
    } catch {
      toast.error("Failed to load dropdowns");
    }
  };

  useEffect(() => {
    fetchTransfers();
  }, [page, fromBaseFilter, toBaseFilter, equipmentFilter, startDate, endDate]);

  useEffect(() => {
    fetchDropdowns();
  }, []);

  const handleOpenDialog = () => {
    reset({
      fromBaseId: "",
      toBaseId: "",
      equipmentId: "",
      quantity: 1,
      remarks: "",
    });

    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);

    reset({
      fromBaseId: "",
      toBaseId: "",
      equipmentId: "",
      quantity: 1,
      remarks: "",
    });
  };

  const onSubmit = async (data) => {
    if (data.fromBaseId === data.toBaseId) {
      toast.error("Source and destination base cannot be the same.");
      return;
    }

    try {
      setSaving(true);

      await createTransfer({
        ...data,
        quantity: Number(data.quantity),
      });

      toast.success("Transfer completed successfully");

      handleCloseDialog();

      fetchTransfers();
    } catch (err) {
      toast.error(err.response?.data?.message || "Transfer failed");
    } finally {
      setSaving(false);
    }
  };

  const columns = [
    {
      field: "fromBase",
      headerName: "From Base",
      render: (row) => row.fromBase.name,
    },
    {
      field: "toBase",
      headerName: "To Base",
      render: (row) => row.toBase.name,
    },
    {
      field: "equipment",
      headerName: "Equipment",
      render: (row) => row.equipment.name,
    },
    {
      field: "quantity",
      headerName: "Qty",
    },
    {
      field: "remarks",
      headerName: "Remarks",
      render: (row) => row.remarks || "-",
    },
    {
      field: "user",
      headerName: "Transferred By",
      render: (row) => row.user.name,
    },
    {
      field: "createdAt",
      headerName: "Transferred On",
      render: (row) => new Date(row.createdAt).toLocaleString(),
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
          Transfers
        </Typography>

        <Button variant="contained" onClick={handleOpenDialog}>
          New Transfer
        </Button>
      </Stack>

      {/* Filters */}

      <Grid container spacing={2} mb={3}>
        <Grid item xs={12} md={3}>
          <FormControl fullWidth>
            <InputLabel>From Base</InputLabel>

            <Select
              value={fromBaseFilter}
              label="From Base"
              onChange={(e) => {
                setFromBaseFilter(e.target.value);
                setPage(1);
              }}
            >
              <MenuItem value="">All</MenuItem>

              {bases.map((base) => (
                <MenuItem key={base.id} value={base.id}>
                  {base.name}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Grid>

        <Grid item xs={12} md={3}>
          <FormControl fullWidth>
            <InputLabel>To Base</InputLabel>

            <Select
              value={toBaseFilter}
              label="To Base"
              onChange={(e) => {
                setToBaseFilter(e.target.value);
                setPage(1);
              }}
            >
              <MenuItem value="">All</MenuItem>

              {bases.map((base) => (
                <MenuItem key={base.id} value={base.id}>
                  {base.name}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Grid>

        <Grid item xs={12} md={2}>
          <FormControl fullWidth>
            <InputLabel>Equipment</InputLabel>

            <Select
              value={equipmentFilter}
              label="Equipment"
              onChange={(e) => {
                setEquipmentFilter(e.target.value);
                setPage(1);
              }}
            >
              <MenuItem value="">All</MenuItem>

              {equipment.map((item) => (
                <MenuItem key={item.id} value={item.id}>
                  {item.name}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Grid>

        <Grid item xs={12} md={2}>
          <TextField
            fullWidth
            type="date"
            label="Start Date"
            InputLabelProps={{
              shrink: true,
            }}
            value={startDate}
            onChange={(e) => {
              setStartDate(e.target.value);
              setPage(1);
            }}
          />
        </Grid>

        <Grid item xs={12} md={2}>
          <TextField
            fullWidth
            type="date"
            label="End Date"
            InputLabelProps={{
              shrink: true,
            }}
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
          <Typography mb={2}>Total Transfers: {pagination.total}</Typography>

          <DataTable columns={columns} rows={transfers} />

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

      {/* Transfer Dialog */}

      <Dialog
        open={openDialog}
        onClose={handleCloseDialog}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Transfer Equipment</DialogTitle>

        <form onSubmit={handleSubmit(onSubmit)}>
          <DialogContent>
            <Stack spacing={3} mt={1}>
              <Controller
                name="fromBaseId"
                control={control}
                rules={{
                  required: "Source base is required",
                }}
                render={({ field }) => (
                  <FormControl fullWidth error={!!errors.fromBaseId}>
                    <InputLabel>From Base</InputLabel>

                    <Select {...field} label="From Base">
                      {bases.map((base) => (
                        <MenuItem key={base.id} value={base.id}>
                          {base.name}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                )}
              />

              <Controller
                name="toBaseId"
                control={control}
                rules={{
                  required: "Destination base is required",
                }}
                render={({ field }) => (
                  <FormControl fullWidth error={!!errors.toBaseId}>
                    <InputLabel>To Base</InputLabel>

                    <Select {...field} label="To Base">
                      {bases.map((base) => (
                        <MenuItem key={base.id} value={base.id}>
                          {base.name}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                )}
              />

              <Controller
                name="equipmentId"
                control={control}
                rules={{
                  required: "Equipment is required",
                }}
                render={({ field }) => (
                  <FormControl fullWidth error={!!errors.equipmentId}>
                    <InputLabel>Equipment</InputLabel>

                    <Select {...field} label="Equipment">
                      {equipment.map((item) => (
                        <MenuItem key={item.id} value={item.id}>
                          {item.name}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                )}
              />

              <Controller
                name="quantity"
                control={control}
                rules={{
                  required: "Quantity is required",
                  min: {
                    value: 1,
                    message: "Quantity must be at least 1",
                  },
                }}
                render={({ field }) => (
                  <TextField
                    {...field}
                    type="number"
                    label="Quantity"
                    fullWidth
                    error={!!errors.quantity}
                    helperText={errors.quantity?.message}
                  />
                )}
              />

              <Controller
                name="remarks"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label="Remarks"
                    multiline
                    rows={3}
                    fullWidth
                  />
                )}
              />
            </Stack>
          </DialogContent>

          <DialogActions>
            <Button onClick={handleCloseDialog}>Cancel</Button>

            <Button type="submit" variant="contained" disabled={saving}>
              {saving ? (
                <CircularProgress size={22} color="inherit" />
              ) : (
                "Transfer"
              )}
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </Box>
  );
}
