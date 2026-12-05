import { useState, useEffect } from 'react';
import { X, Building2, Save } from 'lucide-react';

export default function CreateNewBranch({ close, onSaved, createBranch, updateBranch, selectedBranch }) {
  const isEditMode = !!selectedBranch;
  
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const [formData, setFormData] = useState({
    name: '',
    address: '',
    stateName: '',
    stateCode: '',
    latitude: '',
    longitude: '',
    radius: '',
    isActive: true,
  });

  // 👇 Pre-fill form data if in Edit Mode
  useEffect(() => {
    if (selectedBranch) {
      setFormData({
        name: selectedBranch.name || '',
        address: selectedBranch.address || '',
        stateName: selectedBranch.stateName || '',
        stateCode: selectedBranch.stateCode || '',
        latitude: selectedBranch.location?.latitude || '',
        longitude: selectedBranch.location?.longitude || '',
        radius: selectedBranch.radius || '',
        isActive: selectedBranch.isActive ?? true,
      });
    }
  }, [selectedBranch]);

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
        // 👇 Call Update API if editing
        await updateBranch(selectedBranch._id || selectedBranch.id, formData);
      } else {
        // 👇 Call Create API if creating
        await createBranch(formData);
      }
      onSaved(); // Close modal and refresh list
    } catch (error) {
      console.error("API Error:", error);
      setErrorMsg(error?.response?.data?.message || error.message || 'Failed to save branch');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex justify-center items-start z-50 pt-8 pb-8 overflow-y-auto">
      <div className="bg-gradient-to-br from-[#032446] to-[#1a2d4a] rounded-2xl max-w-lg w-full mx-4 border border-white/10 shadow-2xl max-h-[95vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-[#ff6b35]/20">
              <Building2 size={18} className="text-[#ff6b35]" />
            </div>
            <h2 className="text-white text-lg font-semibold">
              {isEditMode ? 'Edit Branch' : 'Create New Branch'}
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
            <label className="text-white/60 text-xs font-medium uppercase">Branch Name *</label>
            <input
              required
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="e.g. Head Office"
              className="w-full px-4 py-2.5 text-white bg-white/5 border border-white/10 rounded-xl outline-none focus:border-white/30"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-white/60 text-xs font-medium uppercase">Address *</label>
            <textarea
              required
              name="address"
              value={formData.address}
              onChange={handleChange}
              rows={2}
              placeholder="Full address..."
              className="w-full px-4 py-2.5 text-white bg-white/5 border border-white/10 rounded-xl outline-none focus:border-white/30"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-white/60 text-xs font-medium uppercase">State Name *</label>
              <input
                required
                name="stateName"
                value={formData.stateName}
                onChange={handleChange}
                placeholder="e.g. Chandigarh"
                className="w-full px-4 py-2.5 text-white bg-white/5 border border-white/10 rounded-xl outline-none focus:border-white/30"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-white/60 text-xs font-medium uppercase">State Code *</label>
              <input
                required
                name="stateCode"
                value={formData.stateCode}
                onChange={handleChange}
                placeholder="e.g. CH"
                maxLength={3}
                className="w-full px-4 py-2.5 text-white bg-white/5 border border-white/10 rounded-xl outline-none focus:border-white/30 uppercase"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-white/60 text-xs font-medium uppercase">Latitude *</label>
              <input
                required
                type="number"
                step="any"
                name="latitude"
                value={formData.latitude}
                onChange={handleChange}
                placeholder="30.7377"
                className="w-full px-4 py-2.5 text-white bg-white/5 border border-white/10 rounded-xl outline-none focus:border-white/30"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-white/60 text-xs font-medium uppercase">Longitude *</label>
              <input
                required
                type="number"
                step="any"
                name="longitude"
                value={formData.longitude}
                onChange={handleChange}
                placeholder="76.7753"
                className="w-full px-4 py-2.5 text-white bg-white/5 border border-white/10 rounded-xl outline-none focus:border-white/30"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-white/60 text-xs font-medium uppercase">Radius (meters) *</label>
            <input
              required
              placeholder="150"
              type="number"
              name="radius"
              value={formData.radius}
              onChange={handleChange}
              className="w-full px-4 py-2.5 text-white bg-white/5 border border-white/10 rounded-xl outline-none focus:border-white/30"
            />
          </div>

          <label className="flex items-center gap-3 pt-2 cursor-pointer">
            <input
              type="checkbox"
              name="isActive"
              checked={formData.isActive}
              onChange={handleChange}
              className="w-4 h-4 accent-[#ff6b35]"
            />
            <span className="text-white/80 text-sm">Active Branch</span>
          </label>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-white/10 mt-6">
            <button
              type="button"
              onClick={close}
              className="px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-white/80 transition-all"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-[#ff6b35] to-[#e55a2a] text-white rounded-xl shadow-lg transition-all disabled:opacity-50"
            >
              <Save size={16} />
              {loading ? 'Saving...' : isEditMode ? 'Update Branch' : 'Create Branch'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}