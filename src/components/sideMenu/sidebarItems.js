import {
  PiUsersFourDuotone,
  PiBuildingsDuotone,
  PiCalendarDuotone,
  PiClockDuotone,
  PiUserListDuotone,
  PiTargetDuotone,
  PiReceiptDuotone,
  PiChartBarDuotone,
  PiNotePencilDuotone,
  PiGasPumpDuotone,
  PiMapPinDuotone,
  PiCalendarStarDuotone,
} from 'react-icons/pi';
import { RxDashboard } from 'react-icons/rx';

// Returns the sidebar items (reads the role each time it is called)
export const getSidebarItems = () => {
  const role = localStorage.getItem('Role');

  return [
    { id: 1, path: 'dashboard', title: 'Dashboard', icon: RxDashboard },
    { id: 2, path: 'attendance', title: 'Attendance', icon: PiClockDuotone },
    { id: 3, path: 'employee', title: 'Employees', icon: PiUsersFourDuotone },
    { id: 4, path: 'regularization', title: 'Leave Regularization', icon: PiNotePencilDuotone },

    // Show only for CEO
    ...(role === 'CEO'
      ? [{ id: 5, path: 'user_tracker', title: 'User Tracker', icon: PiMapPinDuotone }]
      : []),

    { id: 6, path: 'kra-management', title: 'KRA Management', icon: PiTargetDuotone },
    { id: 7, path: 'requested-expense', title: 'Requested Expense', icon: PiReceiptDuotone },
    { id: 8, path: 'report', title: 'Attendance Report', icon: PiChartBarDuotone },
    { id: 9, path: 'leave-management', title: 'Attendance Regularization', icon: PiUserListDuotone },
    { id: 10, path: 'branches', title: 'Branches', icon: PiBuildingsDuotone },
    { id: 11, path: 'calendar', title: 'Calendar', icon: PiCalendarDuotone },
    { id: 12, path: 'Holidays', title: 'Holidays', icon: PiCalendarStarDuotone },
    { id: 13, path: 'fuel-rates', title: 'Fuel Rates', icon: PiGasPumpDuotone },
    { id: 14, path: 'states', title: 'States', icon: PiMapPinDuotone },

  ];
};