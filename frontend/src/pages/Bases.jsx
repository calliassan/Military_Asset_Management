import { useEffect, useState } from "react";
import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Pagination,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import CircularProgress from "@mui/material/CircularProgress";
import AddIcon from "@mui/icons-material/Add";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";

import Loader from "../components/Loader";
import DataTable from "../components/DataTable";
import ConfirmDialog from "../components/ConfirmDialog";
import { getBases, createBase, updateBase, deleteBase } from "../api/baseApi";

export default function Bases() {
  const [bases, setBases] = useState([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [limit] = useState(10);
  const [search, setSearch] = useState("");
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 1,
  });
  const [openDialog, setOpenDialog] = useState(false);
  const [editingBase, setEditingBase] = useState(null);
  const [deleteDialog, setDeleteDialog] = useState(false);
  const [selectedBase, setSelectedBase] = useState(null);
  const [saving, setSaving] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm();

  const fetchBases = async (currentPage = page, currentSearch = search) => {
    try {
      setLoading(true);

      const res = await getBases({
        page: currentPage,
        limit,
        search: currentSearch,
      });

      setBases(res.data.data.bases);
      setPagination(res.data.data.pagination);
    } catch (e) {
      toast.error(e.response?.data?.message || "Failed to fetch bases");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBases();
  }, [page, search]);

  const handleAdd = () => {
    setEditingBase(null);
    reset({ name: "", location: "" });
    setOpenDialog(true);
  };

  const handleEdit = (row) => {
    setEditingBase(row);
    reset({ name: row.name, location: row.location });
    setOpenDialog(true);
  };
  const handleCloseDialog = () => {
    setOpenDialog(false);
    setEditingBase(null);

    reset({
      name: "",
      location: "",
    });
  };

  const onSubmit = async (data) => {
    try {
      setSaving(true);
      if (editingBase) {
        await updateBase(editingBase.id, data);
        toast.success("Base updated successfully");
      } else {
        await createBase(data);
        toast.success("Base created successfully");
      }
      handleCloseDialog();
      fetchBases();
    } catch (e) {
      toast.error(e.response?.data?.message || "Operation failed");
    } finally {
      setSaving(false);
    }
  };
  const confirmDelete = async () => {
    if (!selectedBase) return;

    try {
      await deleteBase(selectedBase.id);

      toast.success("Base deleted successfully");

      handleCloseDelete();
      fetchBases();
    } catch (e) {
      toast.error(e.response?.data?.message || "Delete failed");
    }
  };

  const columns = [
    { field: "name", headerName: "Base Name" },
    { field: "location", headerName: "Location" },
    {
      field: "createdAt",
      headerName: "Created On",
      render: (row) => new Date(row.createdAt).toLocaleDateString(),
    },
    { field: "users", headerName: "Users", render: (r) => r._count.users },
    {
      field: "inventory",
      headerName: "Inventory",
      render: (r) => r._count.inventory,
    },
    {
      field: "actions",
      headerName: "Actions",
      render: (r) => (
        <>
          <Button startIcon={<EditIcon />} onClick={() => handleEdit(r)}>
            Edit
          </Button>
          <Button
            color="error"
            startIcon={<DeleteIcon />}
            onClick={() => {
              setSelectedBase(r);
              setDeleteDialog(true);
            }}
          >
            Delete
          </Button>
        </>
      ),
    },
  ];
  const handleCloseDelete = () => {
    setDeleteDialog(false);
    setSelectedBase(null);
  };

  return (
    <Box>
      <Stack direction="row" justifyContent="space-between" mb={3}>
        <Typography variant="h4">Bases</Typography>
        <Button variant="contained" startIcon={<AddIcon />} onClick={handleAdd}>
          Add Base
        </Button>
      </Stack>

      <TextField
        fullWidth
        label="Search by Name or Location"
        value={search}
        onChange={(e) => {
          setSearch(e.target.value);
          setPage(1);
        }}
        sx={{ mb: 3 }}
      />
      <Typography variant="body2" sx={{ mb: 2 }}>
        Total Bases: {pagination.total}
      </Typography>

      {loading ? (
        <Loader />
      ) : (
        <>
          <DataTable columns={columns} rows={bases} />
          <Stack mt={3} alignItems="center">
            <Pagination
              page={page}
              count={pagination.totalPages}
              onChange={(_, v) => setPage(v)}
            />
          </Stack>
        </>
      )}

      <Dialog
        open={openDialog}
        onClose={handleCloseDialog}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle>{editingBase ? "Edit Base" : "Add Base"}</DialogTitle>
        <form onSubmit={handleSubmit(onSubmit)}>
          <DialogContent>
            <TextField
              fullWidth
              margin="normal"
              label="Name"
              {...register("name", { required: "Name is required" })}
              error={!!errors.name}
              helperText={errors.name?.message}
            />
            <TextField
              fullWidth
              margin="normal"
              label="Location"
              {...register("location", { required: "Location is required" })}
              error={!!errors.location}
              helperText={errors.location?.message}
            />
          </DialogContent>
          <DialogActions>
            <Button onClick={handleCloseDialog} disabled={saving}>
              Cancel
            </Button>
            <Button type="submit" variant="contained" disabled={saving}>
              {saving ? (
                <CircularProgress size={22} color="inherit" />
              ) : editingBase ? (
                "Update"
              ) : (
                "Create"
              )}
            </Button>
          </DialogActions>
        </form>
      </Dialog>

      <ConfirmDialog
        open={deleteDialog}
        title="Delete Base"
        message={`Are you sure you want to delete "${selectedBase?.name}"?`}
        onClose={handleCloseDelete}
        onConfirm={confirmDelete}
      />
    </Box>
  );
}
