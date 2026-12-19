import { useState, useEffect, useMemo, useRef } from 'react';
import { Pencil, Trash2 } from 'lucide-react';
import { apiGet, apiPost, apiPatch, apiDelete } from '../../../services/api/APIRootCaller';

// Extract an id from a plain id string or populated object
const toId = (item) => {
    if (!item) return null;
    if (typeof item === 'object') {
        return (
            item._id ||
            item.id ||
            item.calendar?._id ||
            item.calendar?.id ||
            null
        );
    }
    return item;
};

// Get calendar ids from any known response shape
const extractCalendarIds = (row) => {
    const raw =
        row?.calendarId ??
        row?.calendarIds ??
        row?.calendar ??
        row?.calendars;
    if (!raw) return [];
    const list = Array.isArray(raw) ? raw : [raw];
    return list.map(toId).filter(Boolean);
};

export default function useHolidays() {
    const [holidays, setHolidays] = useState([]);
    const [calendars, setCalendars] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // Session overrides so edits survive refetch even if GET response is stale
    const holidayOverridesRef = useRef(new Map());

    // Filters
    const [searchTerm, setSearchTerm] = useState('');

    // Modal State
    const [isHolidayModalOpen, setIsHolidayModalOpen] = useState(false);
    const [selectedHoliday, setSelectedHoliday] = useState(null);

    // Normalise + merge override onto a row
    const applyOverrides = (row) => {
        const id = row._id || row.id;
        if (!id || !holidayOverridesRef.current.has(id)) return row;

        const override = holidayOverridesRef.current.get(id);
        const merged = { ...row, ...override };

        // If override changed the calendar, clear old calendar refs so
        // getCalendarName prefers the new calendarId.
        if (override.calendarId) {
            merged.calendar = undefined;
            merged.calendars = undefined;
            merged.calendarIds = undefined;
        }
        return merged;
    };

    // Fetch Data
    const fetchData = async () => {
        try {
            setLoading(true);
            setError(null);

            const [holidayRes, calendarRes] = await Promise.all([
                apiGet('/holidays'),
                apiGet('/calendar'),
            ]);

            if (holidayRes.success) {
                const rawHolidays = holidayRes.data.data || holidayRes.data || [];
                const list = Array.isArray(rawHolidays) ? rawHolidays : [];
                console.log('GET /holidays → SAMPLE ROW:', list[0]);
                setHolidays(list.map(applyOverrides));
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
    const calendarId =
        formData.calendarId ||
        (Array.isArray(formData.calendarIds) ? formData.calendarIds[0] : null);

    if (!calendarId) {
        throw new Error('Please select a calendar.');
    }

    const name = (formData.name || '').trim();
    const date = formData.date || null;
    const type = formData.type || 'PUBLIC';

    // Duplicate check within the selected calendar
    const duplicate = holidays.some(
        (h) =>
            (h.name || '').trim().toLowerCase() === name.toLowerCase() &&
            extractCalendarIds(h).includes(calendarId)
    );

    if (duplicate) {
        throw new Error(
            `Holiday "${name}" already exists in the selected calendar.`
        );
    }

    // 👇 Send singular + array forms so any backend validator passes
    const payload = {
        calendarId,
        calendars: [calendarId],
        calendarIds: [calendarId],
        name,
        date,
        type,
        description: formData.description,
        isActive: formData.isActive,
    };

    const response = await apiPost('/holidays', payload);
    if (!response.success) {
        throw new Error(response.error || 'Failed to create holiday');
    }

    console.log('POST /holidays RESPONSE:', response.data);

    const created = response.data?.data || response.data || {};
    const createdId = created._id || created.id;
    if (createdId) {
        holidayOverridesRef.current.set(createdId, payload);
    }

    return response.data;
};


  // Update Holiday API
const updateHoliday = async (id, formData) => {
    const calendarId =
        formData.calendarId ||
        (Array.isArray(formData.calendarIds) ? formData.calendarIds[0] : null);

    if (!calendarId) {
        throw new Error('Please select a calendar.');
    }

    // 👇 Send singular + array forms
    const payload = {
        calendarId,
        calendars: [calendarId],
        calendarIds: [calendarId],
        name: (formData.name || '').trim(),
        date: formData.date || null,
        type: formData.type || 'PUBLIC',
        description: formData.description,
        isActive: formData.isActive,
    };

    const response = await apiPatch(`/holidays/${id}`, payload);
    if (!response.success) {
        throw new Error(response.error || 'Failed to update holiday');
    }

    console.log(`PATCH /holidays/${id} RESPONSE:`, response.data);

    holidayOverridesRef.current.set(id, payload);

    setHolidays((prev) =>
        prev.map((h) => {
            const hid = h._id || h.id;
            if (hid !== id) return h;
            return {
                ...h,
                ...payload,
                calendar: undefined,
                calendars: undefined,
                calendarIds: undefined,
                calendarId,
            };
        })
    );

    return response.data;
};

    // Delete Holiday API
    const deleteHoliday = async (id) => {
        if (
            !window.confirm(
                'Are you sure you want to delete this holiday? This action cannot be undone.'
            )
        ) {
            return;
        }

        try {
            setLoading(true);
            const response = await apiDelete(`/holidays/${id}`);
            if (!response.success) {
                throw new Error(response.error || 'Failed to delete holiday');
            }
            holidayOverridesRef.current.delete(id);
            fetchData();
        } catch (err) {
            alert(err.message || 'Failed to delete holiday');
        } finally {
            setLoading(false);
        }
    };

    // Extract calendar reference candidates from a row
    const extractCalendarCandidates = (row) => {
        const candidates = [
            row.calendar,
            row.calendarId,
            row.calendarIds,
            row.calendars,
            row.calendar_ids,
            row.assignedCalendars,
            row.holidayCalendars,
        ];
        for (const c of candidates) {
            if (c == null) continue;
            if (Array.isArray(c)) {
                if (c.length > 0 && c.some((x) => x != null)) return c;
            } else if (typeof c === 'object') {
                if (c._id || c.id) return [c];
            } else {
                return [c];
            }
        }
        return [];
    };

    // Resolve calendar names from IDs or populated objects
    const getCalendarName = (row) => {
        const list = extractCalendarCandidates(row);
        if (list.length === 0) return '—';

        const names = list
            .map((item) => {
                if (typeof item === 'object') {
                    if (item.name) return item.name;
                    if (item.calendar?.name) return item.calendar.name;
                    const id =
                        item._id || item.id || item.calendar?._id || item.calendar?.id;
                    const cal = calendars.find((c) => (c._id || c.id) === id);
                    return cal?.name || null;
                }
                const cal = calendars.find((c) => (c._id || c.id) === item);
                return cal?.name || null;
            })
            .filter(Boolean);

        return names.length > 0 ? names.join(', ') : '—';
    };

    // Filter Logic
    const filteredHolidayList = useMemo(() => {
        if (!Array.isArray(holidays)) return [];
        return holidays.filter((h) =>
            (h.name || '').toLowerCase().includes(searchTerm.toLowerCase())
        );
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
                <span className="text-white/60 font-mono text-sm">{index + 1}</span>
            ),
        },
        {
            header: 'Holiday Name',
            render: (row) => (
                <span className="text-white/90 font-medium">{row.name || '—'}</span>
            ),
        },
        {
            header: 'Date',
            render: (row) => (
                <span className="text-white/70 font-mono">
                    {row.date ? row.date.split('T')[0] : '—'}
                </span>
            ),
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
            render: (row) => (
                <span className="text-white/90 font-medium">{getCalendarName(row)}</span>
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
        loading,
        error,
        filteredHolidayList,
        searchTerm,
        setSearchTerm,
        isHolidayModalOpen,
        selectedHoliday,
        handleAddHoliday,
        closeHolidayModal,
        onSaved,
        createHoliday,
        updateHoliday,
        calendars,
        columns,
    };
}