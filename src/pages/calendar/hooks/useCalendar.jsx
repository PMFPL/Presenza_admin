import { useState, useEffect, useMemo } from 'react';
import { Pencil, Trash2, Eye } from 'lucide-react';
import { apiGet, apiPost, apiPatch, apiDelete } from '../../../services/api/APIRootCaller';

// 👇 Extract office/branch IDs from any of the known shapes
const extractOfficeIds = (row) => {
  const raw = row?.branches ?? row?.office ?? row?.officeIds;
  if (!raw) return [];
  const list = Array.isArray(raw) ? raw : [raw];
  return list
    .filter(Boolean)
    .map((item) => (typeof item === 'object' ? item._id || item.id : item))
    .filter(Boolean);
};

export default function useCalendar() {
  const [calendars, setCalendars] = useState([]);
  const [offices, setOffices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [yearFilter, setYearFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const statusOptions = ['Active', 'Inactive'];

  // Modal State
  const [isCalendarModalOpen, setIsCalendarModalOpen] = useState(false);
  const [selectedCalendar, setSelectedCalendar] = useState(null);

  // Fetch Data
  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);

      const [calendarRes, officeRes] = await Promise.all([
        apiGet('/calendar'),
        apiGet('/office')
      ]);

      if (calendarRes.success) {
        const rawCalendars = calendarRes.data.data || calendarRes.data || [];
        setCalendars(Array.isArray(rawCalendars) ? rawCalendars : []);
      } else {
        setError(calendarRes.error || 'Failed to fetch calendars');
      }

      if (officeRes.success) {
        const rawOffices = officeRes.data.data || officeRes.data || [];
        setOffices(Array.isArray(rawOffices) ? rawOffices : []);
      }

    } catch (err) {
      setError(err.message || 'An unexpected error occurred');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // 👇 Create Calendar API (Sends branches as an array of office IDs)
  const createCalendar = async (formData) => {
    // Check for duplicates across selected offices
    const isDuplicate = calendars.some((c) => {
      if (parseInt(c.year) !== parseInt(formData.year)) return false;
      const existingOfficeIds = extractOfficeIds(c);
      return formData.officeIds.some((id) => existingOfficeIds.includes(id));
    });

    if (isDuplicate) {
      throw new Error(`A calendar for this Year (${formData.year}) and one of the selected Offices already exists.`);
    }

    const payload = {
      name: formData.name,
      year: parseInt(formData.year, 10),
      state: formData.state || formData.stateId,
      branches: formData.officeIds, // 👈 Sending as an array
      isActive: formData.isActive
    };

    try {
      const response = await apiPost('/calendar', payload);
      if (!response.success) {
        if (response.error && response.error.includes('E11000')) {
          throw new Error(`A calendar for this Year (${formData.year}) and one of the selected Offices already exists.`);
        }
        throw new Error(response.error || 'Failed to create calendar');
      }
      return response.data;
    } catch (err) {
      if (err.message && err.message.includes('E11000')) {
        throw new Error(`A calendar for this Year (${formData.year}) and one of the selected Offices already exists.`);
      }
      throw err;
    }
  };

  // 👇 Update Calendar API (PATCH)
  const updateCalendar = async (id, formData) => {
    const isDuplicate = calendars.some((c) => {
      if ((c._id || c.id) === id) return false;
      if (parseInt(c.year) !== parseInt(formData.year)) return false;
      const existingOfficeIds = extractOfficeIds(c);
      return formData.officeIds.some((oId) => existingOfficeIds.includes(oId));
    });

    if (isDuplicate) {
      throw new Error(`A calendar for this Year (${formData.year}) and one of the selected Offices already exists.`);
    }

    const payload = {
      name: formData.name,
      state: formData.state || formData.stateId,
      year: parseInt(formData.year, 10),
      branches: formData.officeIds, // 👈 Sending as an array
      isActive: formData.isActive
    };

    try {
      const response = await apiPatch(`/calendar/${id}`, payload);
      if (!response.success) {
        if (response.error && response.error.includes('E11000')) {
          throw new Error(`A calendar for this Year (${formData.year}) and one of the selected Offices already exists.`);
        }
        throw new Error(response.error || 'Failed to update calendar');
      }
      return response.data;
    } catch (err) {
      if (err.message && err.message.includes('E11000')) {
        throw new Error(`A calendar for this Year (${formData.year}) and one of the selected Offices already exists.`);
      }
      throw err;
    }
  };

  // Delete Calendar API (DELETE)
  const deleteCalendar = async (id) => {
    if (!window.confirm('Are you sure you want to delete this calendar? This action cannot be undone.')) {
      return;
    }

    try {
      setLoading(true);
      const response = await apiDelete(`/calendar/${id}`);
      if (!response.success) {
        throw new Error(response.error || 'Failed to delete calendar');
      }
      fetchData(); // Refresh list
    } catch (err) {
      alert(err.message || 'Failed to delete calendar');
    } finally {
      setLoading(false);
    }
  };

  // 👇 Helper to render Office(s) whether populated objects, plain IDs, or arrays
  const getOfficeNames = (row) => {
    const raw = row?.branches ?? row?.office ?? row?.officeIds;
    if (!raw) return '—';

    const list = Array.isArray(raw) ? raw : [raw];
    if (list.length === 0) return '—';

    const names = list
      .filter(Boolean)
      .map((item) => {
        // Populated branch object: { _id, name, state, ... }
        if (typeof item === 'object') {
          if (item.name) return item.name;
          const id = item._id || item.id;
          const office = offices.find((o) => o._id === id || o.id === id);
          return office ? office.name : null;
        }
        // Plain ID
        const office = offices.find((o) => o._id === item || o.id === item);
        return office ? office.name : null;
      })
      .filter(Boolean);

    return names.length > 0 ? names.join(', ') : '—';
  };

  // Filter Logic
  const filteredCalendarList = useMemo(() => {
    if (!Array.isArray(calendars)) return [];

    return calendars.filter((c) => {
      const matchesSearch = (c.name || '').toLowerCase().includes(searchTerm.toLowerCase());
      const matchesStatus =
        !statusFilter ||
        (statusFilter === 'Active' && c.isActive !== false) ||
        (statusFilter === 'Inactive' && c.isActive === false);
      const matchesYear = !yearFilter || String(c.year) === String(yearFilter);

      return matchesSearch && matchesStatus && matchesYear;
    });
  }, [calendars, searchTerm, statusFilter, yearFilter]);

  // Handlers
  const handleAddCalendar = () => {
    setSelectedCalendar(null);
    setIsCalendarModalOpen(true);
  };

  const handleEditCalendar = (calendar) => {
    setSelectedCalendar(calendar);
    setIsCalendarModalOpen(true);
  };

  const closeCalendarModal = () => {
    setIsCalendarModalOpen(false);
    setSelectedCalendar(null);
  };

  const onSaved = () => {
    closeCalendarModal();
    fetchData();
  };

  // Extract unique years for the filter dropdown
  const availableYears = [...new Set(calendars.map(c => c.year))].sort((a, b) => b - a);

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
      header: 'Calendar Name',
      render: (row) => <span className="text-white/90 font-medium">{row.name || '—'}</span>,
    },
    {
      header: 'Year',
      render: (row) => <span className="text-white/70 font-mono">{row.year || '—'}</span>,
    },
    {
      header: 'Office',
      render: (row) => {
        const names = getOfficeNames(row);
        return (
          <span
            className="text-white/70 block max-w-[250px] truncate mx-auto text-center"
            title={names}
          >
            {names}
          </span>
        );
      },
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
            onClick={() => handleEditCalendar(row)}
            className="p-2 rounded-lg bg-white/5 hover:bg-blue-500/20 text-blue-300 transition-all"
            title="Edit"
          >
            <Pencil size={15} />
          </button>
          <button
            onClick={() => deleteCalendar(row._id || row.id)}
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
    loading,
    error,
    filteredCalendarList,
    searchTerm, setSearchTerm,
    yearFilter, setYearFilter, availableYears,
    statusFilter, setStatusFilter, statusOptions,
    isCalendarModalOpen, selectedCalendar,
    handleAddCalendar, closeCalendarModal, onSaved,
    createCalendar, updateCalendar, offices, columns
  };
}