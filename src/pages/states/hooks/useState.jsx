import { useState, useEffect, useMemo } from 'react';
import { Pencil, Trash2 } from 'lucide-react';
import { apiGet, apiPost, apiPatch, apiDelete } from '../../../services/api/APIRootCaller';

const extractList = (res) => {
    const d = res?.data;
    if (Array.isArray(d)) return d;
    if (Array.isArray(d?.data)) return d.data;
    if (Array.isArray(d?.states)) return d.states;
    return [];
};

export default function useStates() {
    const [states, setStates] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // Filters
    const [searchTerm, setSearchTerm] = useState('');

    // Modal State
    const [isStateModalOpen, setIsStateModalOpen] = useState(false);
    const [selectedState, setSelectedState] = useState(null);

    // Fetch Data
    const fetchData = async () => {
        try {
            setLoading(true);
            setError(null);

            const res = await apiGet('/state');

            if (res.success) {
                setStates(extractList(res));
            } else {
                setError(res.error || 'Failed to fetch states');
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

    // Create State API
    const createState = async (formData) => {
        const payload = {
            name: formData.name.trim(),
            code: formData.code.trim().toUpperCase(),
        };

        // Duplicate check by name or code (case-insensitive)
        const duplicate = states.find(
            (s) =>
                (s.name || '').trim().toLowerCase() === payload.name.toLowerCase() ||
                (s.code || '').trim().toLowerCase() === payload.code.toLowerCase()
        );

        if (duplicate) {
            throw new Error(
                `State "${payload.name}" or code "${payload.code}" already exists.`
            );
        }

        const response = await apiPost('/state', payload);
        if (!response.success) {
            throw new Error(response.error || 'Failed to create state');
        }
        return response.data;
    };

    // Update State API (PATCH)
    const updateState = async (id, formData) => {
        const payload = {
            name: formData.name.trim(),
            code: formData.code.trim().toUpperCase(),
        };

        // Duplicate check excluding the current record
        const duplicate = states.find(
            (s) =>
                (s._id || s.id) !== id &&
                ((s.name || '').trim().toLowerCase() === payload.name.toLowerCase() ||
                    (s.code || '').trim().toLowerCase() === payload.code.toLowerCase())
        );

        if (duplicate) {
            throw new Error(
                `State "${payload.name}" or code "${payload.code}" already exists.`
            );
        }

        const response = await apiPatch(`/state/${id}`, payload);
        if (!response.success) {
            throw new Error(response.error || 'Failed to update state');
        }
        return response.data;
    };

    // Delete State API (DELETE)
    const deleteState = async (id) => {
        if (
            !window.confirm(
                'Are you sure you want to delete this state? This action cannot be undone.'
            )
        ) {
            return;
        }

        try {
            setLoading(true);
            const response = await apiDelete(`/state/${id}`);
            if (!response.success) {
                throw new Error(response.error || 'Failed to delete state');
            }
            fetchData(); // Refresh list
        } catch (err) {
            alert(err.message || 'Failed to delete state');
        } finally {
            setLoading(false);
        }
    };

    // Filter Logic (name or code)
    const filteredStateList = useMemo(() => {
        if (!Array.isArray(states)) return [];
        const term = searchTerm.trim().toLowerCase();
        if (!term) return states;

        return states.filter(
            (s) =>
                (s.name || '').toLowerCase().includes(term) ||
                (s.code || '').toLowerCase().includes(term)
        );
    }, [states, searchTerm]);

    // Handlers
    const handleAddState = () => {
        setSelectedState(null);
        setIsStateModalOpen(true);
    };

    const handleEditState = (state) => {
        setSelectedState(state);
        setIsStateModalOpen(true);
    };

    const closeStateModal = () => {
        setIsStateModalOpen(false);
        setSelectedState(null);
    };

    const onSaved = () => {
        closeStateModal();
        fetchData();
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
            render: (row) => (
                <span className="text-white/90 font-medium">
                    {row.name || '—'}
                </span>
            ),
        },
        {
            header: 'State Code',
            render: (row) => (
                <span className="px-2.5 py-1 rounded-lg bg-blue-500/15 text-blue-300 font-mono text-xs tracking-wider">
                    {row.code || '—'}
                </span>
            ),
        },
        {
            header: 'Status',
            render: (row) => {
                const isActive = row.isActive !== false;
                return (
                    <span
                        className={`px-2.5 py-1 rounded-full text-xs font-medium ${
                            isActive
                                ? 'bg-green-500/20 text-green-300'
                                : 'bg-red-500/20 text-red-300'
                        }`}
                    >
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
                        onClick={() => handleEditState(row)}
                        className="p-2 rounded-lg bg-white/5 hover:bg-blue-500/20 text-blue-300 transition-all"
                        title="Edit"
                    >
                        <Pencil size={15} />
                    </button>
                    <button
                        onClick={() => deleteState(row._id || row.id)}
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
        filteredStateList,
        searchTerm,
        setSearchTerm,
        isStateModalOpen,
        selectedState,
        handleAddState,
        closeStateModal,
        onSaved,
        createState,
        updateState,
        columns,
    };
}