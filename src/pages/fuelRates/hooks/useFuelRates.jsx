import { useState, useEffect, useMemo } from 'react';
import { Pencil, Trash2 } from 'lucide-react';
import { apiGet, apiPost, apiPut, apiDelete } from '../../../services/api/APIRootCaller';

export default function useFuelRates() {
  const [fuelRates, setFuelRates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Filters
  const [searchTerm, setSearchTerm] = useState('');

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedRate, setSelectedRate] = useState(null);

  // Fetch Data
  const fetchFuelRates = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await apiGet('/fuel-rates');
      
      if (response.success) {
        const rawData = response.data.data || response.data || [];
        setFuelRates(Array.isArray(rawData) ? rawData : []);
      } else {
        setError(response.error || 'Failed to fetch fuel rates');
      }
    } catch (err) {
      setError(err.message || 'An unexpected error occurred');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFuelRates();
  }, []);

  // Create Fuel Rate API (Bulk endpoint with single item array)
  const createFuelRate = async (formData) => {
    // 👇 DUPLICATE VALIDATION
    const isNameDuplicate = fuelRates.some(
      (r) => (r.stateName || '').trim().toLowerCase() === formData.stateName.trim().toLowerCase()
    );
    const isCodeDuplicate = fuelRates.some(
      (r) => (r.stateCode || '').trim().toLowerCase() === formData.stateCode.trim().toLowerCase()
    );

    if (isNameDuplicate) {
      throw new Error(`State Name "${formData.stateName}" already exists.`);
    }
    if (isCodeDuplicate) {
      throw new Error(`State Code "${formData.stateCode}" already exists.`);
    }

    const payload = [{
      stateName: formData.stateName.trim(),
      stateCode: formData.stateCode.trim(),
      revisedRateFourWheeler: parseFloat(formData.revisedRateFourWheeler),
      revisedTwoWheeler: parseFloat(formData.revisedTwoWheeler)
    }];

    const response = await apiPost('/fuel-rates/bulk', payload);
    if (!response.success) {
      throw new Error(response.error || 'Failed to create fuel rate');
    }
    return response.data;
  };

  // Update Fuel Rate API
  const updateFuelRate = async (originalStateName, formData, currentId) => {
    // 👇 DUPLICATE VALIDATION (Excluding the current item being edited)
    const isNameDuplicate = fuelRates.some(
      (r) => 
        (r._id || r.id) !== currentId && 
        (r.stateName || '').trim().toLowerCase() === formData.stateName.trim().toLowerCase()
    );
    const isCodeDuplicate = fuelRates.some(
      (r) => 
        (r._id || r.id) !== currentId && 
        (r.stateCode || '').trim().toLowerCase() === formData.stateCode.trim().toLowerCase()
    );

    if (isNameDuplicate) {
      throw new Error(`State Name "${formData.stateName}" already exists.`);
    }
    if (isCodeDuplicate) {
      throw new Error(`State Code "${formData.stateCode}" already exists.`);
    }

    const payload = {
      stateName: formData.stateName.trim(),
      stateCode: formData.stateCode.trim(),
      revisedRateFourWheeler: parseFloat(formData.revisedRateFourWheeler),
      revisedTwoWheeler: parseFloat(formData.revisedTwoWheeler)
    };

    const response = await apiPut(`/fuel-rates/${originalStateName}`, payload);
    if (!response.success) {
      throw new Error(response.error || 'Failed to update fuel rate');
    }
    return response.data;
  };

  // Delete Fuel Rate API
  const deleteFuelRate = async (stateName) => {
    if (!window.confirm(`Are you sure you want to delete the rate for ${stateName}?`)) return;
    
    try {
      const response = await apiDelete(`/fuel-rates/${stateName}`);
      if (response.success) {
        fetchFuelRates(); // Refresh list
      } else {
        alert(response.error || 'Failed to delete fuel rate');
      }
    } catch (err) {
      alert(err.message || 'An unexpected error occurred');
    }
  };

  // Filter Logic
  const filteredRatesList = useMemo(() => {
    if (!Array.isArray(fuelRates)) return [];
    
    return fuelRates.filter((r) => {
      const matchesSearch = 
        (r.stateName || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (r.stateCode || '').toLowerCase().includes(searchTerm.toLowerCase());
      return matchesSearch;
    });
  }, [fuelRates, searchTerm]);

  // Handlers
  const handleAddRate = () => {
    setSelectedRate(null);
    setIsModalOpen(true);
  };

  const handleEditRate = (rate) => {
    setSelectedRate(rate);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setSelectedRate(null);
  };

  const onSaved = () => {
    closeModal();
    fetchFuelRates();
  };

  // Table Columns
  const columns = [
    {
      header: 'S No',
      render: (row, index) => (
        <span className="text-white/60 font-mono text-sm">
          {index + 1}
        </span>
      ),
    },
    {
      header: 'State Name',
      render: (row) => <span className="text-white/90 font-medium">{row.stateName || '—'}</span>,
    },
    {
      header: 'Code',
      render: (row) => <span className="text-white/70 font-mono">{row.stateCode || '—'}</span>,
    },
    {
      header: '4-Wheeler Rate (₹/km)',
      render: (row) => <span className="text-white/70 font-mono text-blue-300">{row.revisedRateFourWheeler ?? '—'}</span>,
    },
    {
      header: '2-Wheeler Rate (₹/km)',
      render: (row) => <span className="text-white/70 font-mono text-green-300">{row.revisedTwoWheeler ?? '—'}</span>,
    },
    {
      header: 'Actions',
      render: (row) => (
        <div className="flex items-center gap-2 justify-center">
          <button 
            onClick={() => handleEditRate(row)}
            className="p-2 rounded-lg bg-white/5 hover:bg-blue-500/20 text-blue-300 transition-all" 
            title="Edit"
          >
            <Pencil size={15} />
          </button>
          <button 
            onClick={() => deleteFuelRate(row.stateName)}
            className="p-2 rounded-lg bg-white/5 hover:bg-red-500/20 text-red-300 transition-all" 
            title="Delete"
          >
            <Trash2 size={15} />
          </button>
        </div>
      ),
    },
  ];

  return {
    loading, error, filteredRatesList,
    searchTerm, setSearchTerm,
    isModalOpen, selectedRate,
    handleAddRate, handleEditRate, closeModal, onSaved,
    createFuelRate, updateFuelRate, columns
  };
}