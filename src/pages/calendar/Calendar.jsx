import { Plus, Calendar as CalendarIcon, CalendarCheck, CalendarX, Search } from 'lucide-react';
import Loading from '../../components/common/Loading';
import Table from '../../components/common/Table';
import GettingError from '../../components/common/GettingError';
import useCalendar from './hooks/useCalendar';
import CreateNewCalendar from './CreateNewCalendar';

export default function Calendar() {
  const {
    loading, error,
    filteredCalendarList,
    searchTerm, setSearchTerm,
    yearFilter, setYearFilter, availableYears,
    statusFilter, setStatusFilter, statusOptions,
    isCalendarModalOpen, selectedCalendar, // 👈 Get selectedCalendar
    handleAddCalendar, closeCalendarModal, onSaved,
    createCalendar, updateCalendar, offices, columns // 👈 Get updateCalendar
  } = useCalendar();

  const safeList = filteredCalendarList || [];
  const total = safeList.length;
  const active = safeList.filter((c) => c.isActive !== false).length;
  const inactive = total - active;

  return (
    <>
      {loading && <Loading message="Fetching Holiday Calendars..." />}

      {error ? (
        <GettingError error={error} />
      ) : (
        <div className="space-y-6">
          {/* Summary Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-gradient-to-br from-white/10 to-white/5 backdrop-blur-sm border border-white/20 rounded-xl p-4 flex items-center gap-4">
              <div className="p-3 rounded-xl bg-blue-500/20">
                <CalendarIcon size={20} className="text-blue-400" />
              </div>
              <div>
                <p className="text-white/40 text-xs font-medium uppercase tracking-wider">Total Calendars</p>
                <p className="text-white/90 text-2xl font-semibold">{total}</p>
              </div>
            </div>

            <div className="bg-gradient-to-br from-white/10 to-white/5 backdrop-blur-sm border border-white/20 rounded-xl p-4 flex items-center gap-4">
              <div className="p-3 rounded-xl bg-green-500/20">
                <CalendarCheck size={20} className="text-green-400" />
              </div>
              <div>
                <p className="text-white/40 text-xs font-medium uppercase tracking-wider">Active</p>
                <p className="text-white/90 text-2xl font-semibold">{active}</p>
                <p className="text-white/30 text-xs">{total > 0 ? Math.round((active / total) * 100) : 0}%</p>
              </div>
            </div>

            <div className="bg-gradient-to-br from-white/10 to-white/5 backdrop-blur-sm border border-white/20 rounded-xl p-4 flex items-center gap-4">
              <div className="p-3 rounded-xl bg-red-500/20">
                <CalendarX size={20} className="text-red-400" />
              </div>
              <div>
                <p className="text-white/40 text-xs font-medium uppercase tracking-wider">Inactive</p>
                <p className="text-white/90 text-2xl font-semibold">{inactive}</p>
                <p className="text-white/30 text-xs">{total > 0 ? Math.round((inactive / total) * 100) : 0}%</p>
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
                    <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30" />
                    <input
                      type="text"
                      placeholder="Search by calendar name..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="w-full pl-10 pr-4 py-2.5 text-white placeholder-white/30 bg-white/5 border border-white/10 rounded-xl outline-none focus:border-white/30 focus:bg-white/10 transition-all duration-200"
                    />
                  </div>
                </div>

                {/* Filters + Add Button */}
                <div className="flex flex-wrap items-center gap-3">
                  
                  {/* Year Filter */}
                  <select
                    value={yearFilter}
                    onChange={(e) => setYearFilter(e.target.value)}
                    className="px-4 py-2.5 rounded-xl bg-white/5 text-white border border-white/10 outline-none focus:border-white/30 focus:bg-white/10 transition-all duration-200 min-w-[120px]"
                  >
                    <option value="" className="text-black">All Years</option>
                    {availableYears.map((yr) => (
                      <option key={yr} value={yr} className="text-black">{yr}</option>
                    ))}
                  </select>

                  {/* Status Filter */}
                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="px-4 py-2.5 rounded-xl bg-white/5 text-white border border-white/10 outline-none focus:border-white/30 focus:bg-white/10 transition-all duration-200 min-w-[130px]"
                  >
                    <option value="" className="text-black">All Status</option>
                    {statusOptions.map((st) => (
                      <option key={st} value={st} className="text-black">{st}</option>
                    ))}
                  </select>

                  <span className="text-white/40 text-sm font-mono bg-white/5 px-3 py-2 rounded-xl">
                    {safeList.length} records
                  </span>

                  <button
                    onClick={handleAddCalendar}
                    className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-[#ff6b35] to-[#e55a2a] hover:from-[#e55a2a] hover:to-[#cc4a1a] text-white rounded-xl transition-all duration-200 shadow-lg shadow-orange-500/20 hover:shadow-orange-500/40"
                  >
                    <Plus size={18} />
                    <span>Add Calendar</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Table */}
            <div className="p-0">
              <Table columns={columns} data={safeList} loading={loading} />
            </div>
          </div>
        </div>
      )}

      {/* Modal */}
      {isCalendarModalOpen && (
        <CreateNewCalendar
          close={closeCalendarModal}
          onSaved={onSaved}
          createCalendar={createCalendar}
          updateCalendar={updateCalendar} // 👈 Pass updateCalendar
          offices={offices}
          selectedCalendar={selectedCalendar} // 👈 Pass selectedCalendar for edit mode
        />
      )}
    </>
  );
}