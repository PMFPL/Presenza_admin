import { useState, useEffect } from 'react';
import { X, Map, Save } from 'lucide-react';

export default function CreateNewState({
    close,
    onSaved,
    createState,
    updateState,
    selectedState,
}) {
    const isEditMode = !!selectedState;

    const [loading, setLoading] = useState(false);
    const [errorMsg, setErrorMsg] = useState('');

    const [formData, setFormData] = useState({
        name: '',
        code: '',
    });

    // Pre-fill form data if editing
    useEffect(() => {
        if (selectedState) {
            setFormData({
                name: selectedState.name || '',
                code: selectedState.code || '',
            });
        }
    }, [selectedState]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({
            ...prev,
            [name]: name === 'code' ? value.toUpperCase() : value,
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setErrorMsg('');

        if (!formData.name.trim()) {
            setErrorMsg('Please enter state name.');
            return;
        }
        if (!formData.code.trim()) {
            setErrorMsg('Please enter state code.');
            return;
        }

        setLoading(true);

        try {
            if (isEditMode) {
                await updateState(
                    selectedState._id || selectedState.id,
                    formData
                );
            } else {
                await createState(formData);
            }
            onSaved();
        } catch (error) {
            setErrorMsg(error.message || 'Failed to save state');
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
                            <Map size={18} className="text-[#ff6b35]" />
                        </div>
                        <h2 className="text-white text-lg font-semibold">
                            {isEditMode ? 'Edit State' : 'Add New State'}
                        </h2>
                    </div>
                    <button
                        onClick={close}
                        className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-white/70 transition-all"
                    >
                        <X size={18} />
                    </button>
                </div>

                {/* Form */}
                <form
                    onSubmit={handleSubmit}
                    className="p-6 space-y-4 overflow-y-auto"
                >
                    {errorMsg && (
                        <div className="p-3 text-sm text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg">
                            {errorMsg}
                        </div>
                    )}

                    {/* State Name */}
                    <div className="space-y-1.5">
                        <label className="text-white/60 text-xs font-medium uppercase">
                            State Name *
                        </label>
                        <input
                            required
                            name="name"
                            value={formData.name}
                            onChange={handleChange}
                            placeholder="e.g. Rajasthan"
                            className="w-full px-4 py-2.5 text-white placeholder-white/30 bg-white/5 border border-white/10 rounded-xl outline-none focus:border-white/30 focus:bg-white/10 transition-all duration-200"
                        />
                    </div>

                    {/* State Code */}
                    <div className="space-y-1.5">
                        <label className="text-white/60 text-xs font-medium uppercase">
                            State Code *
                        </label>
                        <input
                            required
                            name="code"
                            value={formData.code}
                            onChange={handleChange}
                            maxLength={10}
                            placeholder="e.g. RJ"
                            className="w-full px-4 py-2.5 text-white placeholder-white/30 bg-white/5 border border-white/10 rounded-xl outline-none focus:border-white/30 focus:bg-white/10 transition-all duration-200 font-mono uppercase tracking-wider"
                        />
                        <p className="text-white/30 text-xs">
                            Short code will be saved in uppercase (e.g. RJ).
                        </p>
                    </div>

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
                            {loading
                                ? 'Saving...'
                                : isEditMode
                                ? 'Update State'
                                : 'Create State'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}