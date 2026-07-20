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

import { useForm, Controller } from "react-hook-form";
import toast from "react-hot-toast";

import Loader from "../components/Loader";
import DataTable from "../components/DataTable";

import { getPurchases, createPurchase } from "../api/purchaseApi";

import { getBases } from "../api/baseApi";
import { getEquipment } from "../api/equipmentApi";

export default function Purchases() {
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const [purchases, setPurchases] = useState([]);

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

  const [baseFilter, setBaseFilter] = useState("");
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
      baseId: "",
      equipmentId: "",
      quantity: 1,
      unitPrice: "",
      supplier: "",
    },
  });

  const fetchPurchases = async () => {
    try {
      setLoading(true);

      const res = await getPurchases({
        page,
        limit,
        baseId: baseFilter,
        equipmentId: equipmentFilter,
        startDate,
        endDate,
      });

      setPurchases(res.data.data.purchases);
      setPagination(res.data.data.pagination);
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to fetch purchases");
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
    fetchPurchases();
  }, [page, baseFilter, equipmentFilter, startDate, endDate]);

  useEffect(() => {
    fetchDropdowns();
  }, []);

  const handleOpenDialog = () => {
    reset({
      baseId: "",
      equipmentId: "",
      quantity: 1,
      unitPrice: "",
      supplier: "",
    });

    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);

    reset({
      baseId: "",
      equipmentId: "",
      quantity: 1,
      unitPrice: "",
      supplier: "",
    });
  };

  const onSubmit = async (data) => {
    try {
      setSaving(true);

      await createPurchase({
        ...data,
        quantity: Number(data.quantity),
        unitPrice: Number(data.unitPrice),
      });

      toast.success("Purchase recorded successfully");

      handleCloseDialog();

      fetchPurchases();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to record purchase");
    } finally {
      setSaving(false);
    }
  };

  const columns = [
    {
      field: "base",
      headerName: "Base",
      render: (row) => row.base.name,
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
      field: "unitPrice",
      headerName: "Unit Price",
      render: (row) => `₹ ${row.unitPrice}`,
    },
    {
      field: "supplier",
      headerName: "Supplier",
    },
    {
      field: "user",
      headerName: "Purchased By",
      render: (row) => row.user.name,
    },
    {
      field: "createdAt",
      headerName: "Purchased On",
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
          Purchases
        </Typography>

        <Button variant="contained" onClick={handleOpenDialog}>
          Record Purchase
        </Button>
      </Stack>

      {/* Filters */}
      <Grid container spacing={2} mb={3}>
        <Grid item xs={12} md={3}>
          <FormControl fullWidth>
            <InputLabel>Base</InputLabel>

            <Select
              value={baseFilter}
              label="Base"
              onChange={(e) => {
                setBaseFilter(e.target.value);
                setPage(1);
              }}
            >
              <MenuItem value="">All Bases</MenuItem>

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
            <InputLabel>Equipment</InputLabel>

            <Select
              value={equipmentFilter}
              label="Equipment"
              onChange={(e) => {
                setEquipmentFilter(e.target.value);
                setPage(1);
              }}
            >
              <MenuItem value="">All Equipment</MenuItem>

              {equipment.map((item) => (
                <MenuItem key={item.id} value={item.id}>
                  {item.name}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Grid>

        <Grid item xs={12} md={3}>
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

        <Grid item xs={12} md={3}>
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
          <Typography mb={2}>Total Purchases: {pagination.total}</Typography>

          <DataTable columns={columns} rows={purchases} />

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

      {/* Purchase Dialog */}

      <Dialog
        open={openDialog}
        onClose={handleCloseDialog}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle>Record Purchase</DialogTitle>

        <form onSubmit={handleSubmit(onSubmit)}>
          <DialogContent>
            <Stack spacing={3} mt={1}>
              <Controller
                name="baseId"
                control={control}
                rules={{
                  required: "Base is required",
                }}
                render={({ field }) => (
                  <FormControl fullWidth error={!!errors.baseId}>
                    <InputLabel>Base</InputLabel>

                    <Select {...field} label="Base">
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
                  min: 1,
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
                name="unitPrice"
                control={control}
                rules={{
                  required: "Unit price is required",
                  min: 1,
                }}
                render={({ field }) => (
                  <TextField
                    {...field}
                    type="number"
                    label="Unit Price"
                    fullWidth
                    error={!!errors.unitPrice}
                    helperText={errors.unitPrice?.message}
                  />
                )}
              />

              <Controller
                name="supplier"
                control={control}
                rules={{
                  required: "Supplier is required",
                  minLength: 2,
                  maxLength: 100,
                }}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label="Supplier"
                    fullWidth
                    error={!!errors.supplier}
                    helperText={errors.supplier?.message}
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
                "Save Purchase"
              )}
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </Box>
  );
}
