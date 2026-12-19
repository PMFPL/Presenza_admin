import { useState, useEffect } from 'react';
import { X, Calendar as CalendarIcon, Save, MapPin } from 'lucide-react';
import { apiGet } from '../../services/api/APIRootCaller';

export default function CreateNewCalendar({ close, onSaved, createCalendar, updateCalendar, offices, selectedCalendar }) {
    const isEditMode = !!selectedCalendar;

    const [loading, setLoading] = useState(false);
    const [errorMsg, setErrorMsg] = useState('');

    // States from API
    const [states, setStates] = useState([]);
    const [statesLoading, setStatesLoading] = useState(false);
    const [statesError, setStatesError] = useState('');

    const [formData, setFormData] = useState({
        name: '',
        year: new Date().getFullYear(),
        state: '',
        officeIds: [], // 👈 Array for multiple selections
        isActive: true,
    });

    // 👇 Fetch states from API
    useEffect(() => {
        const fetchStates = async () => {
            setStatesLoading(true);
            setStatesError('');
            try {
                const res = await apiGet('/state');
                if (res.success) {
                    const list = res.data?.data || res.data || [];
                    setStates(Array.isArray(list) ? list : []);
                } else {
                    setStatesError(res.error || 'Failed to load states');
                }
            } catch (err) {
                setStatesError(err.message || 'Failed to load states');
            } finally {
                setStatesLoading(false);
            }
        };
        fetchStates();
    }, []);

    // 👇 Pre-fill form data if editing
    useEffect(() => {
        if (selectedCalendar) {
            // Handle both legacy single string office and new array office
            const existingOffices = Array.isArray(selectedCalendar.office)
                ? selectedCalendar.office
                : selectedCalendar.office ? [selectedCalendar.office] : [];

            // 👇 Handle state as id string, ObjectId, or populated object
            const rawState = selectedCalendar.state ?? selectedCalendar.stateId;
            let stateId = '';
            if (typeof rawState === 'object' && rawState !== null) {
                stateId = rawState._id || rawState.id || '';
            } else if (rawState) {
                stateId = rawState;
            }

            setFormData({
                name: selectedCalendar.name || '',
                state: stateId,
                year: selectedCalendar.year || new Date().getFullYear(),
                officeIds: existingOffices,
                isActive: selectedCalendar.isActive ?? true,
            });
        }
    }, [selectedCalendar]);

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData((prev) => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value,
        }));
    };

    // 👇 Multi-select toggle logic for offices
    const handleOfficeToggle = (id) => {
        setFormData((prev) => {
            const isSelected = prev.officeIds.includes(id);
            return {
                ...prev,
                officeIds: isSelected
                    ? prev.officeIds.filter((oId) => oId !== id)
                    : [...prev.officeIds, id],
            };
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setErrorMsg('');

        if (!formData.state) {
            setErrorMsg('Please select a state.');
            return;
        }
        if (formData.officeIds.length === 0) {
            setErrorMsg('Please select at least one office.');
            return;
        }

        setLoading(true);

        try {
            if (isEditMode) {
                await updateCalendar(selectedCalendar._id || selectedCalendar.id, formData);
            } else {
                await createCalendar(formData);
            }
            onSaved();
        } catch (error) {
            console.error("API Error:", error);

            let errorMessage = error.message || 'Failed to save calendar';
            if (errorMessage.includes('E11000') || errorMessage.includes('duplicate key error')) {
                errorMessage = `A calendar for this Office and Year (${formData.year}) already exists.`;
            }

            setErrorMsg(errorMessage);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <div className="bg-gradient-to-br from-[#032446] to-[#1a2d4a] rounded-2xl max-w-lg w-full mx-4 border border-white/10 shadow-2xl max-h-[95vh] flex flex-col overflow-hidden">

                {/* Header */}
                <div className="flex items-center justify-between p-5 border-b border-white/10">
                    <div className="flex items-center gap-3">
                        <div className="p-2 rounded-lg bg-[#ff6b35]/20">
                            <CalendarIcon size={18} className="text-[#ff6b35]" />
                        </div>
                        <h2 className="text-white text-lg font-semibold">
                            {isEditMode ? 'Edit Calendar' : 'Create Calendar'}
                        </h2>
                    </div>
                    <button onClick={close} className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-white/70 transition-all">
                        <X size={18} />
                    </button>
                </div>

                {/* Form */}
                <form onSubmit={handleSubmit} className="p-6 space-y-4 overflow-y-auto">

                    {errorMsg && (
                        <div className="p-3 text-sm text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg">
                            {errorMsg}
                        </div>
                    )}

                    <div className="space-y-1.5">
                        <label className="text-white/60 text-xs font-medium uppercase">Calendar Name *</label>
                        <input
                            required
                            name="name"
                            value={formData.name}
                            onChange={handleChange}
                            placeholder="e.g. Chandigarh Holiday Calendar 2026"
                            className="w-full px-4 py-2.5 text-white placeholder-white/30 bg-white/5 border border-white/10 rounded-xl outline-none focus:border-white/30 focus:bg-white/10 transition-all duration-200"
                        />
                    </div>

                    <div className="space-y-1.5">
                        <label className="text-white/60 text-xs font-medium uppercase">Year *</label>
                        <input
                            required
                            type="number"
                            name="year"
                            value={formData.year}
                            onChange={handleChange}
                            className="w-full px-4 py-2.5 text-white bg-white/5 border border-white/10 rounded-xl outline-none focus:border-white/30 focus:bg-white/10 transition-all duration-200"
                        />
                    </div>

                    {/* 👇 State dropdown */}
                    <div className="space-y-1.5">
                        <label className="text-white/60 text-xs font-medium uppercase">State *</label>
                        <div className="relative">
                            <MapPin
                                size={16}
                                className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30 pointer-events-none"
                            />
                            <select
                                required
                                name="state"
                                value={formData.state}
                                onChange={handleChange}
                                disabled={statesLoading || !!statesError}
                                className="w-full pl-10 pr-4 py-2.5 text-white bg-white/5 border border-white/10 rounded-xl outline-none focus:border-white/30 focus:bg-white/10 transition-all duration-200 disabled:opacity-60"
                            >
                                <option value="" className="text-black">
                                    {statesLoading ? 'loading states...' : 'select state'}
                                </option>
                                {states.map((s) => {
                                    const id = s._id || s.id;
                                    return (
                                        <option key={id} value={id} className="text-black">
                                            {s.name}{s.code ? ` (${s.code})` : ''}
                                        </option>
                                    );
                                })}
                            </select>
                        </div>
                        {statesError && (
                            <p className="text-red-400 text-xs">{statesError}</p>
                        )}
                    </div>

                    {/* 👇 MULTI-SELECT OFFICES */}
                    <div className="space-y-1.5">
                        <label className="text-white/60 text-xs font-medium uppercase">Assign to Offices *</label>
                        <div className="max-h-[150px] overflow-y-auto space-y-2 p-3 bg-white/5 border border-white/10 rounded-xl">
                            {offices.map((off) => (
                                <label key={off._id || off.id} className="flex items-center gap-3 cursor-pointer p-1 hover:bg-white/5 rounded transition-colors">
                                    <input
                                        type="checkbox"
                                        checked={formData.officeIds.includes(off._id || off.id)}
                                        onChange={() => handleOfficeToggle(off._id || off.id)}
                                        className="w-4 h-4 accent-[#ff6b35] rounded cursor-pointer"
                                    />
                                    <span className="text-sm text-white/80 select-none">
                                        {off.name}
                                    </span>
                                </label>
                            ))}
                        </div>
                    </div>

                    <label className="flex items-center gap-3 pt-2 cursor-pointer">
                        <input
                            type="checkbox"
                            name="isActive"
                            checked={formData.isActive}
                            onChange={handleChange}
                            className="w-4 h-4 accent-[#ff6b35]"
                        />
                        <span className="text-white/80 text-sm">Active Calendar</span>
                    </label>

                    {/* Footer */}
                    <div className="flex items-center justify-end gap-3 pt-4 border-t border-white/10 mt-6">
                        <button
                            type="button"
                            onClick={close}
                            className="px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-white/80 transition-all border border-transparent hover:border-white/10"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={loading}
                            className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-[#ff6b35] to-[#e55a2a] text-white rounded-xl shadow-lg shadow-orange-500/20 hover:shadow-orange-500/40 transition-all disabled:opacity-50"
                        >
                            <Save size={16} />
                            {loading ? 'Saving...' : isEditMode ? 'Update Calendar' : 'Create Calendar'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}