import { useState, useEffect, useMemo } from 'react';
import { Pencil, Trash2 } from 'lucide-react';
import { apiGet, apiPost, apiPatch, apiDelete } from '../../../services/api/APIRootCaller';

export default function useHolidays() {
    const [holidays, setHolidays] = useState([]);
    const [calendars, setCalendars] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // Filters
    const [searchTerm, setSearchTerm] = useState('');
    const [typeFilter, setTypeFilter] = useState('');
    const typeOptions = ['PUBLIC', 'PRIVATE', 'RESTRICTED'];

    // Modal State
    const [isHolidayModalOpen, setIsHolidayModalOpen] = useState(false);
    const [selectedHoliday, setSelectedHoliday] = useState(null);

    // Fetch Data
    const fetchData = async () => {
        try {
            setLoading(true);
            setError(null);

            // Fetch both holidays and calendars in parallel
            const [holidayRes, calendarRes] = await Promise.all([
                apiGet('/holidays'),
                apiGet('/calendar')
            ]);

            if (holidayRes.success) {
                const rawHolidays = holidayRes.data.data || holidayRes.data || [];
                setHolidays(Array.isArray(rawHolidays) ? rawHolidays : []);
            } else {
                setError(holidayRes.error || 'Failed to fetch holidays');
            }

            if (calendarRes.success) {
                const rawCalendars = calendarRes.data.data || calendarRes.data || [];
                setCalendars(Array.isArray(rawCalendars) ? rawCalendars : []);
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

    // Create Holiday API
    const createHoliday = async (formData) => {
        // Convert the date to ISO format with midnight UTC
        const isoDate = formData.date
            ? `${formData.date}T00:00:00.000Z`
            : null;

        const payload = {
            calendarId: formData.calendarId,
            name: formData.name,
            date: isoDate,
            type: formData.type,
            description: formData.description,
            isActive: formData.isActive
        };

        const response = await apiPost('/holidays', payload);
        if (!response.success) {
            throw new Error(response.error || 'Failed to create holiday');
        }
        return response.data;
    };

    // Update Holiday API (PATCH)
    const updateHoliday = async (id, formData) => {
        const isoDate = formData.date
            ? `${formData.date}T00:00:00.000Z`
            : null;

        const payload = {
            calendarId: formData.calendarId,
            name: formData.name,
            date: isoDate,
            type: formData.type,
            description: formData.description,
            isActive: formData.isActive
        };

        const response = await apiPatch(`/holidays/${id}`, payload);
        if (!response.success) {
            throw new Error(response.error || 'Failed to update holiday');
        }
        return response.data;
    };

    // Delete Holiday API (DELETE)
    const deleteHoliday = async (id) => {
        if (!window.confirm('Are you sure you want to delete this holiday? This action cannot be undone.')) {
            return;
        }

        try {
            setLoading(true);
            const response = await apiDelete(`/holidays/${id}`);
            if (!response.success) {
                throw new Error(response.error || 'Failed to delete holiday');
            }
            fetchData(); // Refresh list
        } catch (err) {
            alert(err.message || 'Failed to delete holiday');
        } finally {
            setLoading(false);
        }
    };

    // Helper to get Calendar Name from ID
    const getCalendarName = (calendarId) => {
        const cal = calendars.find(c => c._id === calendarId || c.id === calendarId);
        return cal ? cal.name : 'Unknown Calendar';
    };

    // Filter Logic
    const filteredHolidayList = useMemo(() => {
        if (!Array.isArray(holidays)) return [];

        return holidays.filter((h) => {
            const matchesSearch = (h.name || '').toLowerCase().includes(searchTerm.toLowerCase());
            const matchesType = !typeFilter || h.type === typeFilter;

            return matchesSearch && matchesType;
        });
    }, [holidays, searchTerm, typeFilter]);

    // Handlers
    const handleAddHoliday = () => {
        setSelectedHoliday(null);
        setIsHolidayModalOpen(true);
    };

    const handleEditHoliday = (holiday) => {
        setSelectedHoliday(holiday);
        setIsHolidayModalOpen(true);
    };

    const closeHolidayModal = () => {
        setIsHolidayModalOpen(false);
        setSelectedHoliday(null);
    };

    const onSaved = () => {
        closeHolidayModal();
        fetchData(); // Refresh the list after a successful create/update
    };

    // Table Columns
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
            header: 'Holiday Name',
            render: (row) => <span className="text-white/90 font-medium">{row.name || '—'}</span>,
        },
        {
            header: 'Date',
            // Displaying just the date portion (YYYY-MM-DD) for cleaner UI
            render: (row) => <span className="text-white/70 font-mono">{row.date ? row.date.split('T')[0] : '—'}</span>,
        },
        {
            header: 'Type',
            render: (row) => (
                <span className="px-2.5 py-1 rounded-md bg-blue-500/20 text-blue-300 text-xs font-medium tracking-wide">
                    {row.type || '—'}
                </span>
            ),
        },
        {
            header: 'Calendar',
            render: (row) => <span className="text-white/70">{getCalendarName(row.calendarId)}</span>,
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
                        onClick={() => handleEditHoliday(row)}
                        className="p-2 rounded-lg bg-white/5 hover:bg-blue-500/20 text-blue-300 transition-all" 
                        title="Edit"
                    >
                        <Pencil size={15} />
                    </button>
                    <button 
                        onClick={() => deleteHoliday(row._id || row.id)}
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
        loading, error, filteredHolidayList,
        searchTerm, setSearchTerm,
        typeFilter, setTypeFilter, typeOptions,
        isHolidayModalOpen, selectedHoliday,
        handleAddHoliday, closeHolidayModal, onSaved,
        createHoliday, updateHoliday, calendars, columns
    };
}