import { lazy, Suspense, useState, useEffect } from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import ErrorBoundary from "./components/common/ErrorBoundary";
import States from "./pages/states/States";

const Loading = lazy(() => import("./components/common/Loading"));
const PrivateRoute = lazy(() => import("./private-route/PrivateRoute"));
const PrivacyPolicy = lazy(() => import("./privacy"));
const Login = lazy(() => import("./pages/login/page/LogIn"));
const Layout = lazy(() => import("./layout/Layout"));
const Dashboard = lazy(() => import("./pages/dashboard/page/DashBoard"));
const Attendance = lazy(() => import("./pages/attendance/page/Attendance"));
const EmployeeList = lazy(() => import("./pages/employees/page/EmployeeList"));
const RequestedLeaveList = lazy(() => import("./pages/regularization/page/RequestedLeaveList"));
const RequestedExpanseList = lazy(() => import("./pages/expanse/page/Expanse"));
const UserTracker = lazy(() => import("./pages/user_Tracking/page/Tracker"));
const KRAManahement = lazy(() => import("./pages/kra-management/page/KRAManagement"));
const AttendanceReport = lazy(() => import("./pages/AttendanceReport/AttendanceReport"));
const LeaveManagement = lazy(() => import("./pages/LeaveManagement/LeaveManagement"));
const Branches = lazy(() => import("./pages/branches/Branches"));
const Calendar = lazy(() => import("./pages/calendar/Calendar"));
const Holidays = lazy(() => import("./pages/holidays/Holidays"));
const FuelRates = lazy(() => import("./pages/fuelRates/FuelRates"));

function App() {
  const [role, setRole] = useState(localStorage.getItem("Role"));

  useEffect(() => {
    // Cross-tab sync
    const handleStorageChange = (e) => {
      if (e.key === "Role") {
        setRole(e.newValue);
      }
    };

    // Same-tab changes (localStorage doesn't fire "storage" in the same tab)
    const checkRoleChange = () => {
      setRole(localStorage.getItem("Role"));
    };

    window.addEventListener("storage", handleStorageChange);
    const interval = setInterval(checkRoleChange, 1000);

    return () => {
      window.removeEventListener("storage", handleStorageChange);
      clearInterval(interval);
    };
  }, []);

  return (
    <ErrorBoundary>
      <Suspense fallback={<Loading message="Loading application..." />}>
        <Router>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/privacy" element={<PrivacyPolicy />} />

            {/* Layout contains the fixed left sidebar.
                key={role} remounts it when the role changes,
                so the sidebar items (e.g. CEO-only "User Tracker") refresh. */}
            <Route
              path="/"
              element={
                <PrivateRoute>
                  <Layout key={role} />
                </PrivateRoute>
              }
            >
              <Route index element={<Navigate to="dashboard" replace />} />
              <Route path="dashboard" element={<Dashboard />} />
              <Route path="attendance" element={<Attendance />} />
              <Route path="employee" element={<EmployeeList />} />
              <Route path="regularization" element={<RequestedLeaveList />} />
              <Route path="kra-management" element={<KRAManahement />} />
              <Route path="requested-expense" element={<RequestedExpanseList />} />
              <Route path="report" element={<AttendanceReport />} />
              <Route path="leave-management" element={<LeaveManagement />} />

              {/* Only for CEO */}
              {role === "CEO" && (
                <Route path="user_tracker" element={<UserTracker />} />
              )}

              <Route path="branches" element={<Branches />} />
              <Route path="calendar" element={<Calendar />} />
              <Route path="holidays" element={<Holidays />} />
              <Route path="fuel-rates" element={<FuelRates />} />
              <Route path="states" element={<States />} />

            </Route>

            {/* Unknown URLs go to dashboard */}
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </Router>
      </Suspense>
    </ErrorBoundary>
  );
}

export default App;