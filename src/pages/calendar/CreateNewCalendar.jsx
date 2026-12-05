import { useState, useEffect } from 'react';
import { X, Calendar as CalendarIcon, Save } from 'lucide-react';

export default function CreateNewCalendar({ close, onSaved, createCalendar, updateCalendar, offices, selectedCalendar }) {
    const isEditMode = !!selectedCalendar;

    const [loading, setLoading] = useState(false);
    const [errorMsg, setErrorMsg] = useState('');

    const [formData, setFormData] = useState({
        name: '',
        year: new Date().getFullYear(),
        office: '',
        isActive: true,
    });

    // 👇 Pre-fill form data if editing
    useEffect(() => {
        if (selectedCalendar) {
            setFormData({
                name: selectedCalendar.name || '',
                year: selectedCalendar.year || new Date().getFullYear(),
                office: selectedCalendar.office || '',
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

    const handleSubmit = async (e) => {
        e.preventDefault();
        setErrorMsg('');
        setLoading(true);

        try {
            if (isEditMode) {
                await updateCalendar(selectedCalendar._id || selectedCalendar.id, formData);
            } else {
                await createCalendar(formData);
            }
            onSaved();
        } catch (error) {
            setErrorMsg(error.message || 'Failed to save calendar');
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
                            {isEditMode ? 'Edit Holiday Calendar' : 'Create Holiday Calendar'}
                        </h2>
                    </div>
                    <button onClick={close} className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-white/70 transition-all">
                        <X size={18} />
                    </button>
                </div>

                {/* Form */}
                <form onSubmit={handleSubmit} className="p-6 space-y-4">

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

                    <div className="grid grid-cols-2 gap-4">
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

                        <div className="space-y-1.5">
                            <label className="text-white/60 text-xs font-medium uppercase">Office / Branch *</label>
                            <select
                                required
                                name="office"
                                value={formData.office}
                                onChange={handleChange}
                                className="w-full px-4 py-2.5 text-white bg-[#1a2d4a] border border-white/10 rounded-xl outline-none focus:border-white/30 focus:bg-white/10 transition-all duration-200"
                            >
                                <option value="" disabled className="bg-[#1a2d4a] text-gray-400">Select an office</option>
                                {offices.map((off) => (
                                    <option 
                                        key={off._id || off.id} 
                                        value={off._id || off.id} 
                                        className="bg-[#1a2d4a] text-white"
                                    >
                                        {off.name}
                                    </option>
                                ))}
                            </select>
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