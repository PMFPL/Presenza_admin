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

    // Modal State
    const [isHolidayModalOpen, setIsHolidayModalOpen] = useState(false);
    const [selectedHoliday, setSelectedHoliday] = useState(null);

    // Fetch Data
    const fetchData = async () => {
        try {
            setLoading(true);
            setError(null);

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

    // 👇 Create Holiday API (Sends plain date format & calendarIds array)
    const createHoliday = async (formData) => {
        // 👇 FIX: Send plain YYYY-MM-DD instead of ISO string
        const plainDate = formData.date || null;

        // Check for duplicates 
        const duplicates = formData.calendarIds.filter(calId =>
            holidays.some(h => {
                const existingIds = h.calendarIds || h.calendarId || [];
                const idsArray = Array.isArray(existingIds) ? existingIds : [existingIds];
                return h.name.trim().toLowerCase() === formData.name.trim().toLowerCase() && idsArray.includes(calId);
            })
        );

        if (duplicates.length > 0) {
            throw new Error(`Holiday "${formData.name}" already exists in one or more selected calendars.`);
        }

        const payload = {
            name: formData.name.trim(),
            date: plainDate, // <-- Sending YYYY-MM-DD
            description: formData.description,
            isActive: formData.isActive,
            calendarIds: formData.calendarIds
        };
        console.log("payload=========>", payload);

        const response = await apiPost('/holidays', payload);
        if (!response.success) {
            throw new Error(response.error || 'Failed to create holiday');
        }
        return response.data;
    };

    // 👇 Update Holiday API (PATCH)
    const updateHoliday = async (id, formData) => {
        // 👇 FIX: Send plain YYYY-MM-DD instead of ISO string
        const plainDate = formData.date || null;

        const payload = {
            name: formData.name.trim(),
            date: plainDate, // <-- Sending YYYY-MM-DD
            description: formData.description,
            isActive: formData.isActive,
            calendarIds: formData.calendarIds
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

    // Helper to get Calendar Name from ID(s)
    const getCalendarName = (row) => {
        const ids = row.calendarIds || row.calendarId;
        if (!ids) return '—';

        const idsArray = Array.isArray(ids) ? ids : [ids];

        const names = idsArray.map(id => {
            const cal = calendars.find(c => c._id === id || c.id === id);
            return cal ? cal.name : 'Unknown Calendar';
        }).filter(name => name !== 'Unknown Calendar');

        return names.length > 0 ? names.join(', ') : 'Unknown Calendar';
    };

    // Filter Logic
    const filteredHolidayList = useMemo(() => {
        if (!Array.isArray(holidays)) return [];

        return holidays.filter((h) => {
            const matchesSearch = (h.name || '').toLowerCase().includes(searchTerm.toLowerCase());
            return matchesSearch;
        });
    }, [holidays, searchTerm]);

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
            header: 'Holiday Name',
            render: (row) => <span className="text-white/90 font-medium">{row.name || '—'}</span>,
        },
        {
            header: 'Date',
            render: (row) => <span className="text-white/70 font-mono">{row.date ? row.date.split('T')[0] : '—'}</span>,
        },
        {
            header: 'Description',
            render: (row) => (
                <div className="flex justify-center w-full">
                    <span
                        className="text-white/60 text-sm block max-w-[200px] truncate text-center"
                        title={row.description}
                    >
                        {row.description || '—'}
                    </span>
                </div>
            ),
        },
        {
            header: 'Calendar',
            // render: (row) => <span className="text-white/70">{getCalendarName(row)}</span>,
            render: (row) => <span className="text-white/90 font-medium">{row.calendar?.name || '—'}</span>,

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
        isHolidayModalOpen, selectedHoliday,
        handleAddHoliday, closeHolidayModal, onSaved,
        createHoliday, updateHoliday, calendars, columns
    };
}