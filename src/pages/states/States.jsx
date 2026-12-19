import { Plus, Map, MapPin, XCircle, Search } from 'lucide-react';
import Loading from '../../components/common/Loading';
import Table from '../../components/common/Table';
import GettingError from '../../components/common/GettingError';
import useStates from './hooks/useState';
import CreateNewState from './createNewState';

export default function States() {
    const {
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
    } = useStates();

    const safeList = filteredStateList || [];
    const total = safeList.length;
    const active = safeList.filter((s) => s.isActive !== false).length;
    const inactive = total - active;

    return (
        <>
            {loading && <Loading message="Fetching States..." />}

            {error ? (
                <GettingError error={error} />
            ) : (
                <div className="space-y-6">
                    {/* Summary Cards */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div className="bg-gradient-to-br from-white/10 to-white/5 backdrop-blur-sm border border-white/20 rounded-xl p-4 flex items-center gap-4">
                            <div className="p-3 rounded-xl bg-blue-500/20">
                                <Map size={20} className="text-blue-400" />
                            </div>
                            <div>
                                <p className="text-white/40 text-xs font-medium uppercase tracking-wider">
                                    Total States
                                </p>
                                <p className="text-white/90 text-2xl font-semibold">
                                    {total}
                                </p>
                            </div>
                        </div>

                        <div className="bg-gradient-to-br from-white/10 to-white/5 backdrop-blur-sm border border-white/20 rounded-xl p-4 flex items-center gap-4">
                            <div className="p-3 rounded-xl bg-green-500/20">
                                <MapPin size={20} className="text-green-400" />
                            </div>
                            <div>
                                <p className="text-white/40 text-xs font-medium uppercase tracking-wider">
                                    Active
                                </p>
                                <p className="text-white/90 text-2xl font-semibold">
                                    {active}
                                </p>
                                <p className="text-white/30 text-xs">
                                    {total > 0
                                        ? Math.round((active / total) * 100)
                                        : 0}
                                    %
                                </p>
                            </div>
                        </div>

                        <div className="bg-gradient-to-br from-white/10 to-white/5 backdrop-blur-sm border border-white/20 rounded-xl p-4 flex items-center gap-4">
                            <div className="p-3 rounded-xl bg-red-500/20">
                                <XCircle size={20} className="text-red-400" />
                            </div>
                            <div>
                                <p className="text-white/40 text-xs font-medium uppercase tracking-wider">
                                    Inactive
                                </p>
                                <p className="text-white/90 text-2xl font-semibold">
                                    {inactive}
                                </p>
                                <p className="text-white/30 text-xs">
                                    {total > 0
                                        ? Math.round((inactive / total) * 100)
                                        : 0}
                                    %
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Table Container */}
                    <div className="bg-gradient-to-br from-white/10 to-white/5 backdrop-blur-sm border border-white/20 rounded-xl shadow-2xl overflow-hidden">
                        {/* Filters Bar */}
                        <div className="p-6 border-b border-white/10">
                            <div className="flex flex-wrap justify-between items-center gap-4">
                                {/* Search */}
                                <div className="flex-1 min-w-[200px] max-w-md">
                                    <div className="relative">
                                        <Search
                                            size={16}
                                            className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30"
                                        />
                                        <input
                                            type="text"
                                            placeholder="Search by state name or code..."
                                            value={searchTerm}
                                            onChange={(e) =>
                                                setSearchTerm(e.target.value)
                                            }
                                            className="w-full pl-10 pr-4 py-2.5 text-white placeholder-white/30 bg-white/5 border border-white/10 rounded-xl outline-none focus:border-white/30 focus:bg-white/10 transition-all duration-200"
                                        />
                                    </div>
                                </div>

                                {/* Filters + Add Button */}
                                <div className="flex flex-wrap items-center gap-3">
                                    <span className="text-white/40 text-sm font-mono bg-white/5 px-3 py-2 rounded-xl">
                                        {safeList.length} records
                                    </span>

                                    <button
                                        onClick={handleAddState}
                                        className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-[#ff6b35] to-[#e55a2a] hover:from-[#e55a2a] hover:to-[#cc4a1a] text-white rounded-xl transition-all duration-200 shadow-lg shadow-orange-500/20 hover:shadow-orange-500/40"
                                    >
                                        <Plus size={18} />
                                        <span>Add State</span>
                                    </button>
                                </div>
                            </div>
                        </div>

                        {/* Table */}
                        <div className="p-0">
                            <Table
                                columns={columns}
                                data={safeList}
                                loading={loading}
                            />
                        </div>
                    </div>
                </div>
            )}

            {/* Modal */}
            {isStateModalOpen && (
                <CreateNewState
                    close={closeStateModal}
                    onSaved={onSaved}
                    createState={createState}
                    updateState={updateState}
                    selectedState={selectedState}
                />
            )}
        </>
    );
}