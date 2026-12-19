import { useMemo, useState } from 'react';
import Loading from '../../../components/common/Loading';
import Table from '../../../components/common/Table';
import { useAttendance } from '../hook/useAttendance';
import AttendenceDetails from './AttendanceDetails';
import GettingError from '../../../components/common/GettingError';
import { captalizeWords } from '../../../utils/captalizeWords';
import ShowFullImage from '../../../components/common/ShowFullImage';
import { Users, UserCheck, UserX, Clock, AlertCircle, ChevronLeft, ChevronRight, Info } from 'lucide-react';
import { formatDuration } from '../../../utils/formatedDuration';
import { formatedTime } from '../../../utils/formateddateAndTime';

// ---------- Holiday detector ----------
const isHolidayRow = (emp) => {
  if (!emp) return false;
  const statusStr = String(emp.attendanceStatus || emp.status || '').toUpperCase();
  if (statusStr === 'HOLIDAY') return true;
  if (emp.isHoliday === true || emp.holiday === true) return true;
  if (emp.holiday && (emp.holiday.name || emp.holiday._id || emp.holiday.id)) return true;
  if (emp.dayType && String(emp.dayType).toUpperCase() === 'HOLIDAY') return true;
  return false;
};

// ---------- Punch Out resolver ----------
const isAutoSessionPunchOut = (session) =>
  Boolean(session?.autoPunchedOut) ||
  (typeof session?.punchOutLocation?.address === 'string' &&
    session.punchOutLocation.address.toLowerCase().includes('auto'));

const resolvePunchOutTime = (emp) => {
  // No punch-in -> no punch-out
  if (!emp.firstPunchIn && !emp.firstPunchInLocal) return null;

  const sessions = Array.isArray(emp.sessions) ? emp.sessions : [];
  const lastSession = sessions.length > 0 ? sessions[sessions.length - 1] : null;

  // 1) Exact punch-out recorded on the last session (not auto)
  if (lastSession?.punchOut && !isAutoSessionPunchOut(lastSession)) {
    return lastSession.punchOut;
  }

  // 2) Auto-punched-out should not show the default time
  if (emp.autoPunchedOut === true) return null;
  if (lastSession?.punchOut && isAutoSessionPunchOut(lastSession)) return null;

  // 3) Row-level fallback: prefer lastPunchOut (exact) over lastPunchOutLocal (may hold default)
  const rowPunchOut = emp.lastPunchOut || emp.punchOut || emp.lastPunchOutLocal || null;
  if (!rowPunchOut) return null;

  // 4) Hide shift-end default 06:30 PM when working time was not computed
  const totalWorking = Number(emp.totalWorkingMinutes) || 0;
  const formatted = (formatedTime(rowPunchOut) || '').trim().toUpperCase();
  if (totalWorking <= 0 && (formatted === '06:30 PM' || formatted === '6:30 PM')) {
    return null;
  }

  return rowPunchOut;
};

// ---------- StatusBadge ----------
const StatusBadge = ({ status, attendanceStatus, morningShortLeave, eveningShortLeave, lateMinutes }) => {
  const [showTooltip, setShowTooltip] = useState(false);

  let primaryStatus = attendanceStatus || status;
  let badgeColor = '';
  let icon = '';
  let tooltipText = '';
  let shortLeaveDetails = [];

  if (morningShortLeave?.isShortLeave && morningShortLeave?.minutes > 0) {
    shortLeaveDetails.push(`Morning: ${formatDuration(morningShortLeave.minutes)}`);
  }
  if (eveningShortLeave?.isShortLeave && eveningShortLeave?.minutes > 0) {
    shortLeaveDetails.push(`Evening: ${formatDuration(eveningShortLeave.minutes)}`);
  }

  switch (primaryStatus) {
    case 'PRESENT':
      if (lateMinutes > 0) {
        badgeColor = 'bg-orange-500/20 text-orange-400 border-orange-500/30';
        icon = '⏳';
        tooltipText = `Late Arrival: ${formatDuration(lateMinutes)}`;
      } else {
        badgeColor = 'bg-green-500/20 text-green-400 border-green-500/30';
        icon = '✅';
        tooltipText = 'Present';
      }
      break;
    case 'SHORT_LEAVE':
      badgeColor = 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30';
      icon = '⏰';
      tooltipText = shortLeaveDetails.length > 0 ? `Short Leave (${shortLeaveDetails.join(', ')})` : 'Short Leave';
      break;
    case 'ABSENT':
      badgeColor = 'bg-red-500/20 text-red-400 border-red-500/30';
      icon = '❌';
      tooltipText = 'Absent';
      break;
    case 'HALF_DAY':
      badgeColor = 'bg-purple-500/20 text-purple-400 border-purple-500/30';
      icon = '🌓';
      tooltipText = 'Half Day';
      break;
    case 'HOLIDAY':
      badgeColor = 'bg-blue-500/20 text-blue-400 border-blue-500/30';
      icon = '📅';
      tooltipText = 'Holiday';
      break;
    default:
      badgeColor = 'bg-gray-500/20 text-gray-400 border-gray-500/30';
      icon = 'ℹ️';
      tooltipText = captalizeWords(primaryStatus);
  }

  let displayText = '';
  if (primaryStatus === 'SHORT_LEAVE') {
    displayText = 'SL';
    if (shortLeaveDetails.length > 0) {
      const totalMins = (morningShortLeave?.minutes || 0) + (eveningShortLeave?.minutes || 0);
      if (totalMins > 0) {
        displayText += ` (${formatDuration(totalMins)})`;
      }
    }
  } else if (primaryStatus === 'PRESENT' && lateMinutes > 0) {
    displayText = `Late (${formatDuration(lateMinutes)})`;
  } else {
    displayText = captalizeWords(primaryStatus);
  }

  return (
    <div
      className="relative inline-flex items-center"
      onMouseEnter={() => setShowTooltip(true)}
      onMouseLeave={() => setShowTooltip(false)}
    >
      <span className={`px-3 py-1 rounded-full text-xs font-medium border ${badgeColor} flex items-center gap-1.5`}>
        {icon}
        <span>{displayText}</span>
        {(primaryStatus === 'SHORT_LEAVE' || (primaryStatus === 'PRESENT' && lateMinutes > 0)) && (
          <Info size={12} className="opacity-60 ml-0.5" />
        )}
      </span>

      {showTooltip && (primaryStatus === 'SHORT_LEAVE' || (primaryStatus === 'PRESENT' && lateMinutes > 0)) && (
        <div className="absolute z-50 bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-3 py-2 bg-gray-900/95 backdrop-blur-sm text-white text-xs rounded-lg shadow-xl border border-white/10 whitespace-nowrap min-w-[150px]">
          <div className="font-medium text-white/90">{tooltipText}</div>
          {shortLeaveDetails.length > 0 && (
            <div className="mt-1 text-yellow-400/80 text-[10px]">
              {shortLeaveDetails.map((detail, i) => (
                <div key={i}>{detail}</div>
              ))}
            </div>
          )}
          <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 translate-y-1/2 rotate-45 w-2 h-2 bg-gray-900/95 border-r border-b border-white/10"></div>
        </div>
      )}
    </div>
  );
};

// ---------- Summary Card ----------
const SummaryCard = ({ icon: Icon, label, value, color, subtitle }) => (
  <div className={`bg-white/5 rounded-xl p-4 border border-white/10 flex items-center gap-4`}>
    <div className={`p-3 rounded-lg bg-${color}-500/20`}>
      <Icon size={20} className={`text-${color}-400`} />
    </div>
    <div>
      <p className="text-white/40 text-xs font-medium uppercase tracking-wider">{label}</p>
      <p className="text-white/90 text-2xl font-semibold">{value}</p>
      {subtitle && <p className="text-white/30 text-xs">{subtitle}</p>}
    </div>
  </div>
);

// ---------- Main Component ----------
function Attendance() {
  const {
    today,
    searchEmpId,
    setSearchEmpId,
    departmentFilter,
    setDepartmentFilter,
    dateFilter,
    setDateFilter,
    departments,
    attendanceFilter,
    setAttendanceFilter,
    attendenceStatus,
    loading,
    error,
    isDetails,
    empSession,
    empCode,
    columns: originalColumns,
    closeDetailsPage,
    showFullImage,
    selectedImage,
    closeImage,
    employeeData,
    summaryStats: hookSummaryStats,
    filteredAttendance,
    paginatedData,
    currentPage,
    setPage,
    totalPages,
    totalItems,
    hasNext,
    hasPrev,
    limit,
  } = useAttendance();

  // Enrich only the current page data (paginatedData)
  const enrichedData = useMemo(() => {
    if (!Array.isArray(paginatedData)) return [];
    return paginatedData.map(emp => {
      const holiday = isHolidayRow(emp);

      // 👇 Holiday rows: keep HOLIDAY and skip short-leave / half-day / NA overrides
      if (holiday) {
        const resolvedPunchOut = resolvePunchOutTime(emp);
        return { ...emp, computedStatus: 'HOLIDAY', resolvedPunchOut, isHolidayRow: true };
      }

      const isPresent = emp.attendanceStatus === 'PRESENT' || emp.status === 'PRESENT';
      const hasPunchOut = emp.lastPunchOutLocal || emp.lastPunchOut;
      let computedStatus = emp.attendanceStatus || emp.status || 'UNKNOWN';
      if (isPresent && !hasPunchOut) computedStatus = 'NA';

      // Determine if day is completed (punched out)
      const hasCompletedSession = Boolean(
        emp.lastPunchOutLocal ||
        emp.lastPunchOut ||
        (Array.isArray(emp.sessions) && emp.sessions.length > 0 &&
          emp.sessions[emp.sessions.length - 1]?.punchOut)
      );

      const totalWorking = Number(emp.totalWorkingMinutes) || 0;
      const isShortLeaveByTime = hasCompletedSession && totalWorking > 0 && totalWorking <= 150;

      // Short Leave detection
      const hasShortLeave = Boolean(
        isShortLeaveByTime ||
        emp.morningShortLeave === true ||
        emp.eveningShortLeave === true ||
        emp.morningShortLeave?.isShortLeave ||
        emp.eveningShortLeave?.isShortLeave ||
        Number(emp.morningShortLeave?.minutes) > 0 ||
        Number(emp.eveningShortLeave?.minutes) > 0 ||
        Number(emp.morningShortLeave?.durationMinutes) > 0 ||
        Number(emp.eveningShortLeave?.durationMinutes) > 0 ||
        Number(emp.shortLeaveMinutes) > 0 ||
        Number(emp.eveningShortLeaveMinutes) > 0 ||
        Number(emp.morningShortLeaveMinutes) > 0 ||
        emp.isShortLeave === true ||
        emp.hasShortLeave === true ||
        emp.shortLeave === true ||
        (Array.isArray(emp.shortLeaves) && emp.shortLeaves.length > 0) ||
        (emp.attendanceStatus || '').toUpperCase() === 'SHORT_LEAVE' ||
        (emp.status || '').toUpperCase() === 'SHORT_LEAVE'
      );

      const isExplicitHalfDay = Boolean(
        emp.isHalfDay ||
        emp.halfDayType ||
        (emp.attendanceStatus || '').toUpperCase() === 'HALF_DAY' ||
        (emp.status || '').toUpperCase() === 'HALF_DAY'
      );

      // Inferred Half Day only for 2.5h < working <= 5h
      const isInferredHalfDay = hasCompletedSession && (
        Number(emp.morningShortLeave?.minutes) > 60 ||
        Number(emp.eveningShortLeave?.minutes) > 60 ||
        (totalWorking > 150 && totalWorking <= 300)
      );

      const isHalfDay = isExplicitHalfDay || isInferredHalfDay;

      if (hasShortLeave && isHalfDay && hasCompletedSession) {
        computedStatus = 'ABSENT';
      } else if (hasShortLeave) {
        computedStatus = 'SHORT_LEAVE';
      } else if (isExplicitHalfDay) {
        computedStatus = 'HALF_DAY';
      }

      // Resolve the real punch-out time (never show default 06:30 PM)
      const resolvedPunchOut = resolvePunchOutTime(emp);

      // Debug helper – check DevTools console to confirm which fields are present
      console.log('[punchOut debug]', emp.employee?.employeeCode, {
        sessions: (emp.sessions || []).map(s => ({
          punchOut: s.punchOut,
          autoPunchedOut: s.autoPunchedOut,
          address: s.punchOutLocation?.address,
        })),
        lastPunchOut: emp.lastPunchOut,
        lastPunchOutLocal: emp.lastPunchOutLocal,
        autoPunchedOut: emp.autoPunchedOut,
        totalWorkingMinutes: emp.totalWorkingMinutes,
        resolvedPunchOut,
      });

      return { ...emp, computedStatus, resolvedPunchOut };
    });
  }, [paginatedData]);

  // Override Status + Punch Out columns
  const columns = useMemo(() => {
    if (!originalColumns || originalColumns.length === 0) return [];
    const newColumns = [...originalColumns];

    // ---- Status column override ----
    const statusIndex = newColumns.findIndex(col =>
      col.Header === 'Status' || col.header === 'Status' || col.accessor === 'status'
    );
    if (statusIndex !== -1) {
      newColumns[statusIndex] = {
        ...newColumns[statusIndex],
        render: (row) => {
          const status = row.computedStatus || row.attendanceStatus || row.status || 'UNKNOWN';
          return (
            <StatusBadge
              status={status}
              attendanceStatus={status}
              morningShortLeave={row.morningShortLeave}
              eveningShortLeave={row.eveningShortLeave}
              lateMinutes={row.lateMinutes}
            />
          );
        },
        Cell: ({ row }) => {
          const emp = row.original;
          const status = emp.computedStatus || emp.attendanceStatus || emp.status || 'UNKNOWN';
          return (
            <StatusBadge
              status={status}
              attendanceStatus={status}
              morningShortLeave={emp.morningShortLeave}
              eveningShortLeave={emp.eveningShortLeave}
              lateMinutes={emp.lateMinutes}
            />
          );
        },
        accessor: 'computedStatus',
      };
    }

    // ---- Punch Out column override ----
    const punchOutIndex = newColumns.findIndex(col => {
      const h = (col.Header || col.header || '').trim().toLowerCase();
      return h === 'punch out' || col.accessor === 'punchOut';
    });
    if (punchOutIndex !== -1) {
      const renderPunchOut = (row) => {
        if (!row.firstPunchIn && !row.firstPunchInLocal) {
          return <span className="text-white/30">—</span>;
        }
        const punchOut = row.resolvedPunchOut;
        if (!punchOut) {
          return <span className="text-white/30">—</span>;
        }
        return (
          <span className="text-white/80 text-sm">
            {formatedTime(punchOut) || '—'}
          </span>
        );
      };

      newColumns[punchOutIndex] = {
        ...newColumns[punchOutIndex],
        render: renderPunchOut,
        Cell: ({ row }) => renderPunchOut(row.original),
        accessor: 'resolvedPunchOut',
      };
    }

    return newColumns;
  }, [originalColumns, enrichedData]);

  // Pagination handlers
  const goToPage = (pageNum) => {
    if (pageNum >= 1 && pageNum <= totalPages) setPage(pageNum);
  };
  const goToPrev = () => { if (hasPrev) setPage(currentPage - 1); };
  const goToNext = () => { if (hasNext) setPage(currentPage + 1); };

  const startItem = (currentPage - 1) * limit + 1;
  const endItem = Math.min(currentPage * limit, totalItems);

  return (
    <>
      {loading && <Loading message="Fetching Employee Attendance..." />}
      {error ? (
        <GettingError error={error} />
      ) : (
        <div className="space-y-6">
          {/* Main Table */}
          <div className="bg-gradient-to-br from-white/10 to-white/5 backdrop-blur-sm border border-white/20 rounded-xl shadow-2xl overflow-hidden">
            {/* Filters */}
            <div className="p-6 border-b border-white/10">
              <div className="flex flex-wrap justify-between items-center gap-4">
                <div className="flex-1 min-w-[200px] max-w-md">
                  <div className="relative">
                    <input
                      type="text"
                      placeholder="Search by Emp ID or Name..."
                      value={searchEmpId}
                      onChange={(e) => setSearchEmpId(e.target.value)}
                      className="w-full px-4 py-2.5 pl-10 text-white placeholder-white/30 bg-white/5 border border-white/10 rounded-xl outline-none focus:border-white/30 focus:bg-white/10 transition-all duration-200"
                    />
                    <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                    </svg>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <select
                    value={departmentFilter}
                    onChange={(e) => setDepartmentFilter(e.target.value)}
                    className="px-4 py-2.5 rounded-xl bg-white/5 text-white border border-white/10 outline-none focus:border-white/30 focus:bg-white/10 transition-all duration-200 min-w-[150px]"
                  >
                    <option value="" className="text-black">All Departments</option>
                    {departments.map((dept) => (
                      <option key={dept} value={dept} className="text-black">{dept}</option>
                    ))}
                  </select>
                  <select
                    value={attendanceFilter}
                    onChange={(e) => setAttendanceFilter(e.target.value)}
                    className="px-4 py-2.5 rounded-xl bg-white/5 text-white border border-white/10 outline-none focus:border-white/30 focus:bg-white/10 transition-all duration-200 min-w-[150px]"
                  >
                    <option value="" className="text-black">All Status</option>
                    {attendenceStatus.map((st) => (
                      <option key={st} value={st} className="text-black">{captalizeWords(st)}</option>
                    ))}
                  </select>
                  <input
                    type="date"
                    max={today}
                    value={dateFilter}
                    onChange={(e) => setDateFilter(e.target.value)}
                    className="px-4 py-2.5 rounded-xl bg-white/5 text-white border border-white/10 outline-none focus:border-white/30 focus:bg-white/10 transition-all duration-200 min-w-[180px]"
                  />
                  <span className="text-white/40 text-sm font-mono bg-white/5 px-3 py-2 rounded-xl">
                    {totalItems} records
                  </span>
                </div>
              </div>
            </div>

            {/* Table */}
            <div className="p-0">
              <Table columns={columns} data={enrichedData} loading={loading} />
            </div>

            {/* Pagination */}
            {totalItems > 0 && (
              <div className="px-6 py-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-4">
                <div className="text-white/50 text-sm">
                  Showing {startItem}–{endItem} of {totalItems} entries
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={goToPrev}
                    disabled={!hasPrev}
                    className={`p-2 rounded-lg transition-colors ${
                      hasPrev
                        ? 'bg-white/10 hover:bg-white/20 text-white'
                        : 'bg-white/5 text-white/30 cursor-not-allowed'
                    }`}
                  >
                    <ChevronLeft size={18} />
                  </button>

                  {(() => {
                    const delta = 2;
                    let start = Math.max(1, currentPage - delta);
                    let end = Math.min(totalPages, currentPage + delta);
                    if (end - start < 4) {
                      if (start === 1) {
                        end = Math.min(totalPages, start + 4);
                      } else if (end === totalPages) {
                        start = Math.max(1, end - 4);
                      }
                    }
                    const pageNumbers = [];
                    for (let i = start; i <= end; i++) {
                      pageNumbers.push(i);
                    }
                    return pageNumbers.map((pageNum) => (
                      <button
                        key={pageNum}
                        onClick={() => goToPage(pageNum)}
                        className={`px-3 py-1 rounded-lg text-sm transition-colors ${
                          pageNum === currentPage
                            ? 'bg-white/20 text-white font-semibold'
                            : 'bg-white/5 text-white/70 hover:bg-white/10'
                        }`}
                      >
                        {pageNum}
                      </button>
                    ));
                  })()}

                  <button
                    onClick={goToNext}
                    disabled={!hasNext}
                    className={`p-2 rounded-lg transition-colors ${
                      hasNext
                        ? 'bg-white/10 hover:bg-white/20 text-white'
                        : 'bg-white/5 text-white/30 cursor-not-allowed'
                    }`}
                  >
                    <ChevronRight size={18} />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Modals */}
      {isDetails && (
        <AttendenceDetails
          empCode={empCode}
          sessions={empSession}
          employeeData={employeeData}
          close={closeDetailsPage}
        />
      )}
      {showFullImage && <ShowFullImage close={closeImage} Img={selectedImage} />}
    </>
  );
}

export default Attendance;