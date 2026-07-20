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

import { getAssignments, createAssignment } from "../api/assignmentApi";

import { getBases } from "../api/baseApi";
import { getEquipment } from "../api/equipmentApi";

export default function Assignments() {
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const [assignments, setAssignments] = useState([]);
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
  const [typeFilter, setTypeFilter] = useState("");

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
      assignedTo: "",
      quantity: 1,
      type: "ASSIGNED",
      remarks: "",
    },
  });

  const fetchAssignments = async () => {
    try {
      setLoading(true);

      const res = await getAssignments({
        page,
        limit,
        baseId: baseFilter,
        equipmentId: equipmentFilter,
        type: typeFilter,
        startDate,
        endDate,
      });

      setAssignments(res.data.data.assignments);
      setPagination(res.data.data.pagination);
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to fetch assignments");
    } finally {
      setLoading(false);
    }
  };

  const fetchDropdowns = async () => {
    try {
      const [basesRes, equipmentRes] = await Promise.all([
        getBases({ page: 1, limit: 1000 }),
        getEquipment({ page: 1, limit: 1000 }),
      ]);

      setBases(basesRes.data.data.bases);
      setEquipment(equipmentRes.data.data.equipment);
    } catch {
      toast.error("Failed to load dropdowns");
    }
  };

  useEffect(() => {
    fetchAssignments();
  }, [page, baseFilter, equipmentFilter, typeFilter, startDate, endDate]);

  useEffect(() => {
    fetchDropdowns();
  }, []);

  const handleOpenDialog = () => {
    reset({
      baseId: "",
      equipmentId: "",
      assignedTo: "",
      quantity: 1,
      type: "ASSIGNED",
      remarks: "",
    });

    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);

    reset({
      baseId: "",
      equipmentId: "",
      assignedTo: "",
      quantity: 1,
      type: "ASSIGNED",
      remarks: "",
    });
  };

  const onSubmit = async (data) => {
    try {
      setSaving(true);

      await createAssignment({
        ...data,
        quantity: Number(data.quantity),
      });

      toast.success("Assignment completed successfully");

      handleCloseDialog();

      fetchAssignments();
    } catch (err) {
      toast.error(err.response?.data?.message || "Assignment failed");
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
      field: "type",
      headerName: "Type",
    },
    {
      field: "assignedTo",
      headerName: "Assigned To",
      render: (row) => row.assignedTo || "-",
    },
    {
      field: "quantity",
      headerName: "Quantity",
    },
    {
      field: "user",
      headerName: "Assigned By",
      render: (row) => row.user.name,
    },
    {
      field: "createdAt",
      headerName: "Date",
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
          Assignments
        </Typography>

        <Button variant="contained" onClick={handleOpenDialog}>
          New Assignment
        </Button>
      </Stack>

      {/* Filters */}

      <Grid container spacing={2} mb={3}>
        <Grid item xs={12} md={2}>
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
              <MenuItem value="">All Equipment</MenuItem>

              {equipment.map((item) => (
                <MenuItem key={item.id} value={item.id}>
                  {item.name}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Grid>

        <Grid item xs={12} md={2}>
          <FormControl fullWidth>
            <InputLabel>Type</InputLabel>

            <Select
              value={typeFilter}
              label="Type"
              onChange={(e) => {
                setTypeFilter(e.target.value);
                setPage(1);
              }}
            >
              <MenuItem value="">All</MenuItem>
              <MenuItem value="ASSIGNED">ASSIGNED</MenuItem>
              <MenuItem value="EXPENDED">EXPENDED</MenuItem>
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
          <Typography mb={2}>Total Assignments: {pagination.total}</Typography>

          <DataTable columns={columns} rows={assignments} />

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

      {/* Assignment Dialog */}

      <Dialog
        open={openDialog}
        onClose={handleCloseDialog}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>New Assignment</DialogTitle>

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
                name="type"
                control={control}
                rules={{
                  required: "Type is required",
                }}
                render={({ field }) => (
                  <FormControl fullWidth error={!!errors.type}>
                    <InputLabel>Type</InputLabel>

                    <Select {...field} label="Type">
                      <MenuItem value="ASSIGNED">ASSIGNED</MenuItem>

                      <MenuItem value="EXPENDED">EXPENDED</MenuItem>
                    </Select>
                  </FormControl>
                )}
              />

              <Controller
                name="assignedTo"
                control={control}
                render={({ field }) => (
                  <TextField {...field} label="Assigned To" fullWidth />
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
                "Save Assignment"
              )}
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </Box>
  );
}
