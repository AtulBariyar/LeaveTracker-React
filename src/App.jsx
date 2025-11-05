import React, { useEffect, useState } from "react";
import axios from "axios";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip as ReTooltip,
  Legend,
} from "recharts";
import "./index.css";

/** Slim Sidebar Icons */
const IconDashboard = ({ active }) => (
  <svg
    viewBox="0 0 24 24"
    className={`w-6 h-6 ${active ? "text-white" : "text-gray-300"}`}
    fill="currentColor"
  >
    <path d="M3 13h8V3H3v10zm0 8h8v-6H3v6zm10 0h8V11h-8v10zm0-18v6h8V3h-8z" />
  </svg>
);

const IconUser = ({ active }) => (
  <svg
    viewBox="0 0 24 24"
    className={`w-6 h-6 ${active ? "text-white" : "text-gray-300"}`}
    fill="currentColor"
  >
    <path d="M12 12a5 5 0 1 0-5-5 5 5 0 0 0 5 5Zm0 2c-4.33 0-8 2.17-8 4.84V22h16v-3.16C20 16.17 16.33 14 12 14Z" />
  </svg>
);

/** Loader */
const Loader = () => (
  <div className="flex justify-center items-center py-20">
    <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
  </div>
);

export default function App() {
  const [currentPage, setCurrentPage] = useState("dashboard");

  const MONTHS = ["June", "July", "August", "September", "October", "November"];
  const [month, setMonth] = useState("June");
  const [monthData, setMonthData] = useState([]);
  const [loadingDashboard, setLoadingDashboard] = useState(false);

  const [employees, setEmployees] = useState([]);
  const [employeeId, setEmployeeId] = useState("");
  const [employeeDetail, setEmployeeDetail] = useState(null);
  const [loadingEmployee, setLoadingEmployee] = useState(false);

  useEffect(() => {
    axios.get("https://leavetracker-spring.onrender.com/api/leaves/employees").then((res) => {
      setEmployees(res.data || []);
      if (res.data.length > 0) setEmployeeId(res.data[0].id);
    });
  }, []);

  useEffect(() => {
    setLoadingDashboard(true);
    axios
      .get(`https://leavetracker-spring.onrender.com/api/leaves/month/${month}`)
      .then((res) => setMonthData(res.data || []))
      .finally(() => setLoadingDashboard(false));
  }, [month]);

  useEffect(() => {
    if (!employeeId) return;
    setLoadingEmployee(true);
    axios
      .get(`https://leavetracker-spring.onrender.com/api/leaves/employee/${employeeId}`)
      .then((res) => setEmployeeDetail(res.data || null))
      .finally(() => setLoadingEmployee(false));
  }, [employeeId]);

  const totalCL = monthData.reduce((s, r) => s + Number(r.clTaken || 0), 0);
  const totalSL = monthData.reduce((s, r) => s + Number(r.slTaken || 0), 0);

  return (
    <div className="flex h-screen bg-gray-100 text-gray-900">

      {/* Sidebar */}
      <aside className="w-16 bg-[#111827] flex flex-col items-center py-4 gap-2 border-r border-gray-800">
        <div className="w-9 h-9 rounded bg-blue-600 grid place-items-center text-white font-semibold">
          LT
        </div>
        <nav className="mt-6 flex flex-col items-center gap-1">
          <button
            title="Dashboard"
            onClick={() => setCurrentPage("dashboard")}
            className={`w-12 h-12 grid place-items-center rounded-lg ${
              currentPage === "dashboard" ? "bg-blue-600" : "hover:bg-gray-800"
            }`}
          >
            <IconDashboard active={currentPage === "dashboard"} />
          </button>

          <button
            title="Employee Details"
            onClick={() => setCurrentPage("employee")}
            className={`w-12 h-12 grid place-items-center rounded-lg ${
              currentPage === "employee" ? "bg-blue-600" : "hover:bg-gray-800"
            }`}
          >
            <IconUser active={currentPage === "employee"} />
          </button>
        </nav>
      </aside>

      {/* MAIN */}
      <div className="flex-1 flex flex-col">

        {/* TOP BAR */}
        <header className="bg-white border-b px-8 py-4 flex justify-between items-center">
          <h1 className="text-xl font-semibold">
            {currentPage === "dashboard" ? "Dashboard — Month Overview" : "Employee Leave Details"}
          </h1>

          {currentPage === "dashboard" ? (
            <select
              value={month}
              onChange={(e) => setMonth(e.target.value)}
              className="border px-3 py-2 rounded bg-white shadow-sm"
            >
              {MONTHS.map((m) => <option key={m}>{m}</option>)}
            </select>
          ) : (
            <select
              value={employeeId}
              onChange={(e) => setEmployeeId(e.target.value)}
              className="border px-3 py-2 rounded bg-white shadow-sm"
            >
              {employees.map((emp) => (
                <option key={emp.id} value={emp.id}>
                  {emp.name} ({emp.id})
                </option>
              ))}
            </select>
          )}
        </header>

        <main className="p-8 space-y-8 overflow-auto max-w-7xl mx-auto w-full">

          {/* DASHBOARD */}
          {currentPage === "dashboard" && (
            loadingDashboard ? <Loader /> : (
              <>
                {/* KPI Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div className="bg-white border rounded p-5 shadow-sm">
                    <div className="text-sm text-gray-500">Total CL Taken — {month}</div>
                    <div className="text-2xl font-semibold">{totalCL}</div>
                  </div>
                  <div className="bg-white border rounded p-5 shadow-sm">
                    <div className="text-sm text-gray-500">Total SL Taken — {month}</div>
                    <div className="text-2xl font-semibold">{totalSL}</div>
                  </div>
                </div>

                {/* TABLE */}
                <div className="bg-white border rounded p-6 shadow-sm">
                  <h2 className="font-semibold mb-4">Employees — {month}</h2>
                  <table className="w-full text-sm border-collapse">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="border px-3 py-2 text-left">Employee</th>
                        <th className="border px-3 py-2">CL Taken</th>
                        <th className="border px-3 py-2">SL Taken</th>
                        <th className="border px-3 py-2">CL Balance</th>
                        <th className="border px-3 py-2">SL Balance</th>
                      </tr>
                    </thead>
                    <tbody>
                      {monthData.map((rec, i) => (
                        <tr key={i} className="hover:bg-gray-50 text-center">
                          <td className="border px-3 py-2 text-left">{rec.name} ({rec.employeeId})</td>
                          <td className="border px-3 py-2">{rec.clTaken}</td>
                          <td className="border px-3 py-2">{rec.slTaken}</td>
                          <td className="border px-3 py-2">{rec.clBalance}</td>
                          <td className="border px-3 py-2">{rec.slBalance}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* CHART */}
                <div className="bg-white border rounded p-6 shadow-sm">
                  <h2 className="font-semibold mb-4">CL vs SL Comparison — {month}</h2>
                  <div className="w-full h-96">
                    <ResponsiveContainer>
                      <BarChart data={monthData}>
                        <XAxis dataKey="name" />
                        <YAxis />
                        <ReTooltip />
                        <Legend />
                        <Bar dataKey="clTaken" fill="#1E3A8A" />
                        <Bar dataKey="slTaken" fill="#B91C1C" />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </>
            )
          )}

          {/* EMPLOYEE DETAILS */}
          {currentPage === "employee" && (
            loadingEmployee ? <Loader /> : (
              employeeDetail && employeeDetail.records?.length > 0 ? (
                <>

                  {/* ✅ SUMMARY CARDS RESTORED */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div className="bg-white border rounded p-5 shadow-sm">
                      <div className="text-sm text-gray-500">Employee</div>
                      <div className="text-lg font-semibold mt-1">
                        {employeeDetail.name} ({employeeDetail.employeeId})
                      </div>
                    </div>

                    <div className="bg-white border rounded p-5 shadow-sm">
                      <div className="text-sm text-gray-500">Current Leave Balance</div>
                      {(() => {
                        const last = employeeDetail.records[employeeDetail.records.length - 1];
                        return (
                          <div className="mt-2 grid grid-cols-2 gap-4">
                            <div>
                              <div className="text-xs text-gray-500">CL Balance</div>
                              <div className="text-xl font-semibold">{last?.clBalance ?? "-"}</div>
                            </div>
                            <div>
                              <div className="text-xs text-gray-500">SL Balance</div>
                              <div className="text-xl font-semibold">{last?.slBalance ?? "-"}</div>
                            </div>
                          </div>
                        );
                      })()}
                    </div>
                  </div>

                  {/* TABLE */}
                  <div className="bg-white border rounded p-6 shadow-sm">
                    <h2 className="font-semibold mb-4">Month-wise Leave</h2>
                    <table className="w-full text-sm border-collapse">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="border px-3 py-2">Month</th>
                          <th className="border px-3 py-2">CL Taken</th>
                          <th className="border px-3 py-2">SL Taken</th>
                          <th className="border px-3 py-2">CL Balance</th>
                          <th className="border px-3 py-2">SL Balance</th>
                        </tr>
                      </thead>
                      <tbody>
                        {employeeDetail.records.map((rec, i) => (
                          <tr key={i} className="hover:bg-gray-50 text-center">
                            <td className="border px-3 py-2">{rec.month}</td>
                            <td className="border px-3 py-2">{rec.clTaken}</td>
                            <td className="border px-3 py-2">{rec.slTaken}</td>
                            <td className="border px-3 py-2">{rec.clBalance}</td>
                            <td className="border px-3 py-2">{rec.slBalance}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {/* CHART */}
                  <div className="bg-white border rounded p-6 shadow-sm">
                    <h2 className="font-semibold mb-4">Leave Trend</h2>
                    <div className="w-full h-80">
                      <ResponsiveContainer>
                        <BarChart data={employeeDetail.records}>
                          <XAxis dataKey="month" />
                          <YAxis />
                          <ReTooltip />
                          <Legend />
                          <Bar dataKey="clTaken" fill="#1E3A8A" />
                          <Bar dataKey="slTaken" fill="#B91C1C" />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                </>
              ) : (
                <div className="text-center py-20 text-gray-500">
                  No record available.
                </div>
              )
            )
          )}
        </main>
      </div>
    </div>
  );
}
