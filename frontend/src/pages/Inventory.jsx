import { useEffect, useState } from "react";
import {
  Box,
  Card,
  CardContent,
  FormControl,
  InputLabel,
  MenuItem,
  Pagination,
  Select,
  Stack,
  Switch,
  TextField,
  Typography,
  Grid,
} from "@mui/material";
import toast from "react-hot-toast";

import Loader from "../components/Loader";
import DataTable from "../components/DataTable";

import { getInventory, getInventorySummary } from "../api/inventoryApi";

import { getBases } from "../api/baseApi";
import { getEquipment } from "../api/equipmentApi";

export default function Inventory() {
  const [inventory, setInventory] = useState([]);
  const [bases, setBases] = useState([]);
  const [equipment, setEquipment] = useState([]);

  const [summary, setSummary] = useState({
    totalAssets: 0,
    totalEquipment: 0,
    totalBases: 0,
    lowStockItems: 0,
  });

  const [loading, setLoading] = useState(false);

  const [page, setPage] = useState(1);
  const [limit] = useState(10);

  const [search, setSearch] = useState("");
  const [baseId, setBaseId] = useState("");
  const [equipmentId, setEquipmentId] = useState("");
  const [lowStock, setLowStock] = useState(false);

  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 1,
  });

  const fetchInventory = async () => {
    try {
      setLoading(true);

      const res = await getInventory({
        page,
        limit,
        search,
        baseId,
        equipmentId,
        lowStock,
      });

      setInventory(res.data.data.inventory);
      setPagination(res.data.data.pagination);
    } catch (e) {
      toast.error(e.response?.data?.message || "Failed to fetch inventory");
    } finally {
      setLoading(false);
    }
  };

  const fetchSummary = async () => {
    try {
      const res = await getInventorySummary();

      setSummary(res.data.data);
    } catch (e) {
      console.error(e);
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
    } catch (e) {
      toast.error("Failed to load dropdown data");
    }
  };

  useEffect(() => {
    fetchInventory();
  }, [page, search, baseId, equipmentId, lowStock]);

  useEffect(() => {
    fetchSummary();
    fetchDropdowns();
  }, []);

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
      field: "category",
      headerName: "Category",
      render: (row) => row.equipment.category,
    },
    {
      field: "quantity",
      headerName: "Quantity",
    },
    {
      field: "updatedAt",
      headerName: "Last Updated",
      render: (row) => new Date(row.updatedAt).toLocaleDateString(),
    },
  ];
  return (
    <Box>
      <Typography variant="h4" fontWeight="bold" mb={3}>
        Inventory
      </Typography>

      {/* Summary Cards */}
      <Grid container spacing={3} mb={3}>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography color="text.secondary">Total Assets</Typography>
              <Typography variant="h4" fontWeight="bold">
                {summary.totalAssets}
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography color="text.secondary">Equipment Types</Typography>
              <Typography variant="h4" fontWeight="bold">
                {summary.totalEquipment}
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography color="text.secondary">Bases</Typography>
              <Typography variant="h4" fontWeight="bold">
                {summary.totalBases}
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography color="text.secondary">Low Stock Items</Typography>
              <Typography
                variant="h4"
                fontWeight="bold"
                color={
                  summary.lowStockItems > 0 ? "error.main" : "success.main"
                }
              >
                {summary.lowStockItems}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Filters */}
      <Stack direction={{ xs: "column", md: "row" }} spacing={2} mb={3}>
        <TextField
          label="Search Equipment"
          fullWidth
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
        />

        <FormControl fullWidth>
          <InputLabel>Base</InputLabel>

          <Select
            value={baseId}
            label="Base"
            onChange={(e) => {
              setBaseId(e.target.value);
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

        <FormControl fullWidth>
          <InputLabel>Equipment</InputLabel>

          <Select
            value={equipmentId}
            label="Equipment"
            onChange={(e) => {
              setEquipmentId(e.target.value);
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
      </Stack>

      <Stack direction="row" spacing={1} alignItems="center" mb={3}>
        <Switch
          checked={lowStock}
          onChange={(e) => {
            setLowStock(e.target.checked);
            setPage(1);
          }}
        />

        <Typography>Show Low Stock Only</Typography>
      </Stack>

      {loading ? (
        <Loader />
      ) : (
        <>
          <Typography mb={2}>Total Records: {pagination.total}</Typography>

          <DataTable columns={columns} rows={inventory} />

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
    </Box>
  );
}
