import { useState, useEffect, useMemo } from 'react';
import { Pencil, Trash2 } from 'lucide-react';

// 👇 Import your custom API wrappers
import { apiGet, apiPost, apiPatch, apiDelete } from '../../../services/api/APIRootCaller';

export default function useBranches() {
  // 1. Initialize state
  const [branches, setBranches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const statusOptions = ['Active', 'Inactive'];

  // Modal State
  const [isBranchModalOpen, setIsBranchModalOpen] = useState(false);
  const [selectedBranch, setSelectedBranch] = useState(null);

  // 2. Fetch Data (GET)
  const fetchBranches = async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await apiGet('/office');

      if (response.success) {
        const data = response.data.data || response.data || [];
        setBranches(Array.isArray(data) ? data : []);
      } else {
        setError(response.error || 'Failed to fetch branches');
      }
    } catch (err) {
      setError(err.message || 'An unexpected error occurred');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBranches();
  }, []);

  // 3. Create Branch API (POST)
  const createBranch = async (formData) => {
    console.log('Creating branch with data:', formData); // Debugging line
    const payload = {
      name: formData.name,
      address: formData.address,
      state: formData.state || formData.stateId,
      stateName: formData.stateName,
      stateCode: formData.stateCode,
      location: {
        latitude: parseFloat(formData.latitude),
        longitude: parseFloat(formData.longitude)
      },
      radius: parseInt(formData.radius, 10),
      isActive: formData.isActive
    };

    const response = await apiPost('/office', payload);

    if (!response.success) {
      throw new Error(response.error || 'Failed to create branch');
    }

    return response.data;
  };

  // 4. Update Branch API (PATCH)
  const updateBranch = async (id, formData) => {
    console.log("Updating branch with data=================:", formData);
    const payload = {
      name: formData.name,
      address: formData.address,
      state: formData.state || formData.stateId,

      stateName: formData.stateName,
      stateCode: formData.stateCode,
      location: {
        latitude: parseFloat(formData.latitude),
        longitude: parseFloat(formData.longitude)
      },
      radius: parseInt(formData.radius, 10),
      isActive: formData.isActive
    };
console.log("Updating branch with payload=================>", payload);
    const response = await apiPatch(`/office/${id}`, payload);

    if (!response.success) {
      throw new Error(response.error || 'Failed to update branch');
    }

    return response.data;
  };

  // 5. Delete Branch API (DELETE)
  const deleteBranch = async (id) => {
    if (!window.confirm('Are you sure you want to delete this branch? This action cannot be undone.')) {
      return;
    }

    try {
      setLoading(true);
      const response = await apiDelete(`/office/${id}`);

      if (!response.success) {
        throw new Error(response.error || 'Failed to delete branch');
      }

      fetchBranches(); // Refresh the list
    } catch (err) {
      alert(err.message || 'Failed to delete branch');
    } finally {
      setLoading(false);
    }
  };

  // 6. Handlers
  const handleAddBranch = () => {
    setSelectedBranch(null); // Clear selection for Create mode
    setIsBranchModalOpen(true);
  };

  const handleEditBranch = (branch) => {
    setSelectedBranch(branch); // Set branch data for Edit mode
    setIsBranchModalOpen(true);
  };

  const closeBranchModal = () => {
    setIsBranchModalOpen(false);
    setSelectedBranch(null);
  };

  const onSaved = () => {
    closeBranchModal();
    fetchBranches(); // Refresh the list after a successful create/update
  };

  // 7. Table Columns
  const columns = [
    {
      header: 'S No', // 👈 Added Serial Number Column
      render: (row, index) => (
        <span className="text-white/60 font-mono text-sm">
          {index + 1}
        </span>
      ),
    },
    {
      header: 'Branch Name',
      render: (row) => <span className="text-white/90 font-medium">{row.name}</span>,
    },
    {
      header: 'State',
      render: (row) => (
        <span className="text-white/70">
          {row.stateName ? `${row.stateName} (${row.stateCode})` : '—'}
        </span>
      ),
    },
    {
      header: 'Address',
      render: (row) => (
        <span
          className="text-white/70 block max-w-[200px] truncate mx-auto text-center"
          title={row.address}
        >
          {row.address || '—'}
        </span>
      ),
    },
    {
      header: 'Radius',
      render: (row) => <span className="font-mono text-white/70">{row.radius ? `${row.radius}m` : '—'}</span>,
    },
    {
      header: 'Status',
      render: (row) => {
        const isActive = row.isActive !== false;
        return (
          <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${isActive ? 'bg-green-500/20 text-green-300' : 'bg-red-500/20 text-red-300'}`}>
            {isActive ? 'Active' : 'Inactive'}
          </span>
        );
      },
    },
    {
      header: 'Actions',
      render: (row) => (
        <div className="flex items-center gap-2 justify-center">
          <button
            onClick={() => handleEditBranch(row)}
            className="p-2 rounded-lg bg-white/5 hover:bg-blue-500/20 text-blue-300 transition-all"
            title="Edit Branch"
          >
            <Pencil size={15} />
          </button>
          <button
            onClick={() => deleteBranch(row._id || row.id)}
            className="p-2 rounded-lg bg-white/5 hover:bg-red-500/20 text-red-300 transition-all"
            title="Delete Branch"
          >
            <Trash2 size={15} />
          </button>
        </div>
      ),
    },
  ];

  return {
    loading,
    error,
    filteredBranchList: useMemo(() => {
      if (!Array.isArray(branches)) return [];

      return branches.filter((b) => {
        const matchesSearch =
          (b.name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
          (b.address || '').toLowerCase().includes(searchTerm.toLowerCase());

        const matchesStatus =
          !statusFilter ||
          (statusFilter === 'Active' && b.isActive !== false) ||
          (statusFilter === 'Inactive' && b.isActive === false);

        return matchesSearch && matchesStatus;
      });
    }, [branches, searchTerm, statusFilter]),
    searchTerm,
    setSearchTerm,
    statusFilter,
    setStatusFilter,
    statusOptions,
    isBranchModalOpen,
    selectedBranch,
    handleAddBranch,
    handleEditBranch,
    closeBranchModal,
    onSaved,
    createBranch,
    updateBranch,
    columns,
  };
}