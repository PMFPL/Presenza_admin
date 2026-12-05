import { PiUsersFourDuotone, PiBuildingsDuotone, PiCalendarDuotone } from 'react-icons/pi';
import { RxDashboard } from 'react-icons/rx';

// Create a function that returns the sidebar items
export const getSidebarItems = () => {
  const role = localStorage.getItem('Role');

  return [
    {
      id: 1,
      title: 'Dashboard',
      path: 'dashboard',
      icon: RxDashboard,
    },
    {
      id: 2,
      path: 'attendance',
      title: 'Attendance',
      icon: RxDashboard,
    },
    {
      id: 3,
      path: 'employee',
      title: 'Employees',
      icon: PiUsersFourDuotone,
    },
    {
      id: 4,
      path: 'regularization',
      title: 'Leave Regularization',
      icon: PiUsersFourDuotone,
    },

    // Show only for CEO
    ...(role === 'CEO'
      ? [
          {
            id: 5,
            path: 'user_tracker',
            title: 'User Tracker',
            icon: PiUsersFourDuotone,
          },
        ]
      : []),

    {
      id: 6,
      path: 'kra-management',
      title: 'KRA Management',
      icon: PiUsersFourDuotone,
    },
    {
      id: 7,
      path: 'requested-expense',
      title: 'Requested Expense',
      icon: PiUsersFourDuotone,
    },
    {
      id: 8,
      path: 'report',
      title: 'Attendance Report',
      icon: PiUsersFourDuotone,
    },
    {
      id: 9,
      path: 'leave-management', 
      title: 'Attendance Regularization',
      icon: PiUsersFourDuotone, 
    },
     {
      id: 10,
      path: 'branches',
      title: 'Branches',
      icon: PiBuildingsDuotone,
    },

    // 👇 New Calendar item added here
    {
      id: 11,
      path: 'calendar', // Adjust the route as per your app
      title: 'Calendar',
      icon: PiCalendarDuotone, // <-- Calendar Icon
    },

   {
      id: 12,
      path: 'Holidays', // Adjust the route as per your app
      title: 'Holidays',
      icon: PiCalendarDuotone, 
    },
     {
      id: 13,
      path: 'fuel-rates',
      title: 'Fuel Rates',
      icon: PiCalendarDuotone, // Import this from react-icons/pi
    },
  ];
};

// For backward compatibility, you can also export as sidebarItems
export const sidebarItems = getSidebarItems();