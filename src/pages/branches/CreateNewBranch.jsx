import { useState, useEffect } from 'react';
import { X, Building2, Save } from 'lucide-react';
import { apiGet } from '../../services/api/APIRootCaller';

export default function CreateNewBranch({ close, onSaved, createBranch, updateBranch, selectedBranch }) {
  const isEditMode = !!selectedBranch;
  
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const [states, setStates] = useState([]);
  const [statesLoading, setStatesLoading] = useState(false);
  const [statesError, setStatesError] = useState('');
  const [selectedStateId, setSelectedStateId] = useState('');

  const [formData, setFormData] = useState({
    name: '',
    address: '',
    state: '',         // state ID
    stateName: '',
    stateCode: '',
    latitude: '',
    longitude: '',
    radius: '',
    isActive: true,
  });

  // Prefill on edit
  useEffect(() => {
    if (selectedBranch) {
      const rawState = selectedBranch.state ?? selectedBranch.stateId;
      const stateId =
        typeof rawState === 'object' && rawState !== null
          ? rawState._id || rawState.id || ''
          : rawState || '';

      const lat = selectedBranch.location?.latitude ?? selectedBranch.latitude ?? '';
      const lng = selectedBranch.location?.longitude ?? selectedBranch.longitude ?? '';

      setFormData({
        name: selectedBranch.name || '',
        address: selectedBranch.address || '',
        state: stateId,
        stateName: selectedBranch.stateName || '',
        stateCode: selectedBranch.stateCode || '',
        latitude: lat,
        longitude: lng,
        radius: selectedBranch.radius ?? '',
        isActive: selectedBranch.isActive ?? true,
      });

      if (stateId) setSelectedStateId(stateId);
    }
  }, [selectedBranch]);

  // Fetch states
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

  // Fallback match by name/code when editing
  useEffect(() => {
    if (selectedBranch && states.length > 0 && !selectedStateId) {
      const match = states.find(
        (s) =>
          (s.name || '').trim().toLowerCase() === (selectedBranch.stateName || '').trim().toLowerCase() ||
          (s.code || '').trim().toLowerCase() === (selectedBranch.stateCode || '').trim().toLowerCase()
      );
      if (match) {
        const id = match._id || match.id;
        setSelectedStateId(id);
        setFormData((prev) => ({ ...prev, state: id }));
      }
    }
  }, [selectedBranch, states, selectedStateId]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleStateChange = (e) => {
    const id = e.target.value;
    setSelectedStateId(id);
    const selected = states.find((s) => (s._id || s.id) === id);
    setFormData((prev) => ({
      ...prev,
      state: id,
      stateName: selected?.name || '',
      stateCode: selected?.code || '',
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (!formData.state) {
      setErrorMsg('Please select a state.');
      return;
    }

    // 👇 Build both flat and nested forms so the hook can forward whatever it reads
    const lat = formData.latitude !== '' ? Number(formData.latitude) : null;
    const lng = formData.longitude !== '' ? Number(formData.longitude) : null;

    const payload = {
      name: formData.name.trim(),
      address: formData.address.trim(),

      // state reference
      state: formData.state,
      stateId: formData.state,
      stateName: formData.stateName,
      stateCode: formData.stateCode,

      // flat coordinates
      latitude: lat,
      longitude: lng,

      // nested location (matches Mongoose schema location.latitude/longitude)
      location: { latitude: lat, longitude: lng },

      radius: formData.radius !== '' ? Number(formData.radius) : null,
      isActive: formData.isActive,
    };
    console.log('Submitting branch with payload=====-=======>', payload); // Debug

    setLoading(true);
    try {
      if (isEditMode) {
        await updateBranch(selectedBranch._id || selectedBranch.id, payload);
      } else {
        await createBranch(payload);
      }
      onSaved();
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
              <select
                required
                name="stateName"
                value={selectedStateId}
                onChange={handleStateChange}
                disabled={statesLoading || !!statesError}
                className="w-full px-4 py-2.5 text-white bg-white/5 border border-white/10 rounded-xl outline-none focus:border-white/30 disabled:opacity-60"
              >
                <option value="" className="text-black">
                  {statesLoading ? 'loading states...' : 'select state'}
                </option>
                {states.map((s) => {
                  const id = s._id || s.id;
                  return (
                    <option key={id} value={id} className="text-black">
                      {s.name}
                    </option>
                  );
                })}
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="text-white/60 text-xs font-medium uppercase">State Code *</label>
              <select
                required
                name="stateCode"
                value={selectedStateId}
                onChange={handleStateChange}
                disabled={statesLoading || !!statesError}
                className="w-full px-4 py-2.5 text-white bg-white/5 border border-white/10 rounded-xl outline-none focus:border-white/30 disabled:opacity-60"
              >
                <option value="" className="text-black">
                  {statesLoading ? 'loading codes...' : 'select code'}
                </option>
                {states.map((s) => {
                  const id = s._id || s.id;
                  return (
                    <option key={id} value={id} className="text-black">
                      {s.code}
                    </option>
                  );
                })}
              </select>
            </div>
          </div>

          {statesError && <p className="text-red-400 text-xs">{statesError}</p>}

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