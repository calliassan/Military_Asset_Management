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

import {
  getEquipment,
  createEquipment,
  updateEquipment,
  deleteEquipment,
} from "../api/equipmentApi";

export default function Equipment() {
  const [equipment, setEquipment] = useState([]);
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
  const [editingEquipment, setEditingEquipment] = useState(null);

  const [deleteDialog, setDeleteDialog] = useState(false);
  const [selectedEquipment, setSelectedEquipment] = useState(null);

  const [saving, setSaving] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm();

  const fetchEquipment = async (currentPage = page, currentSearch = search) => {
    try {
      setLoading(true);

      const res = await getEquipment({
        page: currentPage,
        limit,
        search: currentSearch,
      });

      setEquipment(res.data.data.equipment);
      setPagination(res.data.data.pagination);
    } catch (e) {
      toast.error(e.response?.data?.message || "Failed to fetch equipment");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEquipment();
  }, [page, search]);

  const handleAdd = () => {
    setEditingEquipment(null);

    reset({
      name: "",
      category: "",
      description: "",
    });

    setOpenDialog(true);
  };

  const handleEdit = (row) => {
    setEditingEquipment(row);

    reset({
      name: row.name,
      category: row.category,
      description: row.description || "",
    });

    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);

    setEditingEquipment(null);

    reset({
      name: "",
      category: "",
      description: "",
    });
  };

  const onSubmit = async (data) => {
    try {
      setSaving(true);

      if (editingEquipment) {
        await updateEquipment(editingEquipment.id, data);

        toast.success("Equipment updated successfully");
      } else {
        await createEquipment(data);

        toast.success("Equipment created successfully");
      }

      handleCloseDialog();

      fetchEquipment();
    } catch (e) {
      toast.error(e.response?.data?.message || "Operation failed");
    } finally {
      setSaving(false);
    }
  };

  const handleCloseDelete = () => {
    setDeleteDialog(false);
    setSelectedEquipment(null);
  };

  const confirmDelete = async () => {
    if (!selectedEquipment) return;

    try {
      await deleteEquipment(selectedEquipment.id);

      toast.success("Equipment deleted successfully");

      handleCloseDelete();

      fetchEquipment();
    } catch (e) {
      toast.error(e.response?.data?.message || "Delete failed");
    }
  };

  const columns = [
    {
      field: "name",
      headerName: "Equipment",
    },
    {
      field: "category",
      headerName: "Category",
    },
    {
      field: "description",
      headerName: "Description",
      render: (row) => row.description || "-",
    },
    {
      field: "inventory",
      headerName: "Inventory",
      render: (row) => row._count.inventory,
    },
    {
      field: "purchases",
      headerName: "Purchases",
      render: (row) => row._count.purchases,
    },
    {
      field: "transfers",
      headerName: "Transfers",
      render: (row) => row._count.transfers,
    },
    {
      field: "createdAt",
      headerName: "Created On",
      render: (row) => new Date(row.createdAt).toLocaleDateString(),
    },
    {
      field: "actions",
      headerName: "Actions",
      render: (row) => (
        <>
          <Button
            startIcon={<EditIcon />}
            disabled={saving}
            onClick={() => handleEdit(row)}
          >
            Edit
          </Button>

          <Button
            color="error"
            startIcon={<DeleteIcon />}
            disabled={saving}
            onClick={() => {
              setSelectedEquipment(row);
              setDeleteDialog(true);
            }}
          >
            Delete
          </Button>
        </>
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
        <Typography variant="h4">Equipment</Typography>

        <Button variant="contained" startIcon={<AddIcon />} onClick={handleAdd}>
          Add Equipment
        </Button>
      </Stack>

      <TextField
        fullWidth
        label="Search Equipment"
        value={search}
        onChange={(e) => {
          setSearch(e.target.value);
          setPage(1);
        }}
        sx={{ mb: 3 }}
      />

      <Typography variant="body2" sx={{ mb: 2 }}>
        Total Equipment: {pagination.total}
      </Typography>

      {loading ? (
        <Loader />
      ) : (
        <>
          <DataTable columns={columns} rows={equipment} />

          <Stack mt={3} alignItems="center">
            <Pagination
              page={page}
              count={pagination.totalPages}
              onChange={(_, value) => setPage(value)}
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
        <DialogTitle>
          {editingEquipment ? "Edit Equipment" : "Add Equipment"}
        </DialogTitle>

        <form onSubmit={handleSubmit(onSubmit)}>
          <DialogContent>
            <TextField
              fullWidth
              margin="normal"
              label="Equipment Name"
              {...register("name", {
                required: "Equipment name is required",
              })}
              error={!!errors.name}
              helperText={errors.name?.message}
            />

            <TextField
              fullWidth
              margin="normal"
              label="Category"
              {...register("category", {
                required: "Category is required",
              })}
              error={!!errors.category}
              helperText={errors.category?.message}
            />

            <TextField
              fullWidth
              margin="normal"
              label="Description"
              multiline
              minRows={3}
              {...register("description")}
            />
          </DialogContent>

          <DialogActions>
            <Button onClick={handleCloseDialog} disabled={saving}>
              Cancel
            </Button>

            <Button type="submit" variant="contained" disabled={saving}>
              {saving ? (
                <CircularProgress size={22} color="inherit" />
              ) : editingEquipment ? (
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
        title="Delete Equipment"
        message={`Are you sure you want to delete "${selectedEquipment?.name}"?`}
        onClose={handleCloseDelete}
        onConfirm={confirmDelete}
      />
    </Box>
  );
}
