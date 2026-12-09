import { useState, useEffect } from 'react';
import { X, CalendarDays, Save } from 'lucide-react';

export default function CreateNewHoliday({ close, onSaved, createHoliday, updateHoliday, calendars, selectedHoliday }) {
    const isEditMode = !!selectedHoliday;

    const [loading, setLoading] = useState(false);
    const [errorMsg, setErrorMsg] = useState('');

    const [formData, setFormData] = useState({
        name: '',
        date: '',
        calendarIds: [], // 👈 Array for multiple selections
        description: '',
        isActive: true,
    });

    // 👇 Pre-fill form data if editing
    useEffect(() => {
        if (selectedHoliday) {
            setFormData({
                name: selectedHoliday.name || '',
                date: selectedHoliday.date ? selectedHoliday.date.split('T')[0] : '',
                calendarIds: selectedHoliday.calendarId ? [selectedHoliday.calendarId] : [],
                description: selectedHoliday.description || '',
                isActive: selectedHoliday.isActive ?? true,
            });
        }
    }, [selectedHoliday]);

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData((prev) => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value,
        }));
    };

    // 👇 Multi-select toggle logic for calendars
    const handleCalendarToggle = (id) => {
        setFormData((prev) => {
            const isSelected = prev.calendarIds.includes(id);
            return {
                ...prev,
                calendarIds: isSelected
                    ? prev.calendarIds.filter((cId) => cId !== id)
                    : [...prev.calendarIds, id],
            };
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setErrorMsg('');
        
        if (formData.calendarIds.length === 0) {
            setErrorMsg('Please select at least one calendar.');
            return;
        }

        setLoading(true);

        try {
            if (isEditMode) {
                await updateHoliday(selectedHoliday._id || selectedHoliday.id, formData);
            } else {
                await createHoliday(formData);
            }
            onSaved();
        } catch (error) {
            setErrorMsg(error.message || 'Failed to save holiday');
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
                            <CalendarDays size={18} className="text-[#ff6b35]" />
                        </div>
                        <h2 className="text-white text-lg font-semibold">
                            {isEditMode ? 'Edit Holiday' : 'Add New Holiday'}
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

                    {/* Holiday Name */}
                    <div className="space-y-1.5">
                        <label className="text-white/60 text-xs font-medium uppercase">Holiday Name *</label>
                        <input
                            required
                            name="name"
                            value={formData.name}
                            onChange={handleChange}
                            placeholder="e.g. Diwali"
                            className="w-full px-4 py-2.5 text-white placeholder-white/30 bg-white/5 border border-white/10 rounded-xl outline-none focus:border-white/30 focus:bg-white/10 transition-all duration-200"
                        />
                    </div>

                    {/* Date (Full Width) */}
                    <div className="space-y-1.5">
                        <label className="text-white/60 text-xs font-medium uppercase">Date *</label>
                        <input
                            required
                            type="date"
                            name="date"
                            value={formData.date}
                            onChange={handleChange}
                            className="w-full px-4 py-2.5 text-white bg-white/5 border border-white/10 rounded-xl outline-none focus:border-white/30 focus:bg-white/10 transition-all duration-200"
                        />
                    </div>

                    {/* 👇 MULTI-SELECT CALENDARS (Replaces the old Type & single Select) */}
                    <div className="space-y-1.5">
                        <label className="text-white/60 text-xs font-medium uppercase">Assign to Calendars *</label>
                        <div className="max-h-[150px] overflow-y-auto space-y-2 p-3 bg-white/5 border border-white/10 rounded-xl">
                            {calendars.map((cal) => (
                                <label key={cal._id || cal.id} className="flex items-center gap-3 cursor-pointer p-1 hover:bg-white/5 rounded transition-colors">
                                    <input
                                        type="checkbox"
                                        checked={formData.calendarIds.includes(cal._id || cal.id)}
                                        onChange={() => handleCalendarToggle(cal._id || cal.id)}
                                        disabled={isEditMode && !formData.calendarIds.includes(cal._id || cal.id)}
                                        className="w-4 h-4 accent-[#ff6b35] rounded disabled:opacity-50 cursor-pointer"
                                    />
                                    <span className="text-sm text-white/80 select-none">
                                        {cal.name} ({cal.year})
                                    </span>
                                </label>
                            ))}
                        </div>
                        {isEditMode && (
                            <p className="text-xs text-yellow-400/80 mt-1">
                                Note: Editing only updates the currently assigned calendar.
                            </p>
                        )}
                    </div>

                    {/* Description */}
                    <div className="space-y-1.5">
                        <label className="text-white/60 text-xs font-medium uppercase">Description</label>
                        <textarea
                            name="description"
                            value={formData.description}
                            onChange={handleChange}
                            rows={2}
                            placeholder="National Holiday..."
                            className="w-full px-4 py-2.5 text-white placeholder-white/30 bg-white/5 border border-white/10 rounded-xl outline-none focus:border-white/30 focus:bg-white/10 transition-all duration-200"
                        />
                    </div>

                    {/* Active Checkbox */}
                    <label className="flex items-center gap-3 pt-2 cursor-pointer">
                        <input
                            type="checkbox"
                            name="isActive"
                            checked={formData.isActive}
                            onChange={handleChange}
                            className="w-4 h-4 accent-[#ff6b35]"
                        />
                        <span className="text-white/80 text-sm">Active Holiday</span>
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
                            {loading ? 'Saving...' : isEditMode ? 'Update Holiday' : 'Create Holiday'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}