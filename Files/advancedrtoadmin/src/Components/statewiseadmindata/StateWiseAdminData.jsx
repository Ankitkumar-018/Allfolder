// // src/App.jsx
// import React, { useEffect, useState } from 'react';
// import {
//   BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, PieChart, Pie, Cell
// } from 'recharts';

// const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042'];

// const StateWiseAdminData = () => {
//   const [data, setData] = useState([]);
//   const [adminTotals, setAdminTotals] = useState([]);
//   const [search, setSearch] = useState('');
//   const [filteredData, setFilteredData] = useState([]);

//   useEffect(() => {
//     fetch('http://localhost:3000/vechile/getVehicles')
//       .then((res) => res.json())
//       .then((json) => {
//         setData(json);
//         setFilteredData(json);

//         const totals = {};
//         json.forEach((item) => {
//           const admin = item.adminName?.toLowerCase() || 'unknown';
//           const amt = parseInt(item.totalAmount) || 0;
//           totals[admin] = (totals[admin] || 0) + amt;
//         });
//         const formatted = Object.keys(totals).map((admin) => ({
//           admin,
//           totalAmount: totals[admin],
//         }));
//         setAdminTotals(formatted);
//       });
//   }, []);

//   useEffect(() => {
//     if (!search.trim()) {
//       setFilteredData(data);
//       return;
//     }
//     const term = search.toLowerCase();
//     setFilteredData(
//       data.filter(
//         (item) =>
//           item.adminName?.toLowerCase().includes(term) ||
//           item.vehicleNo?.toLowerCase().includes(term) ||
//           item.state?.toLowerCase().includes(term)
//       )
//     );
//   }, [search, data]);

//   const getPermitDistribution = () => {
//     const counts = {};
//     filteredData.forEach((d) => {
//       const permit = d.permitType || 'UNKNOWN';
//       counts[permit] = (counts[permit] || 0) + 1;
//     });
//     return Object.entries(counts).map(([type, count]) => ({ type, count }));
//   };

//   return (
//     <div className="p-6 font-sans">
//       <h1 className="text-2xl font-bold mb-4">Admin Border Tax Dashboard</h1>

//       <input
//         type="text"
//         placeholder="Search by admin, vehicle, or state"
//         value={search}
//         onChange={(e) => setSearch(e.target.value)}
//         className="mb-4 p-2 border rounded w-full"
//       />

//       <div className="w-full h-96 mb-8">
//         <ResponsiveContainer width="100%" height="100%">
//           <BarChart data={adminTotals} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
//             <CartesianGrid strokeDasharray="3 3" />
//             <XAxis dataKey="admin" />
//             <YAxis />
//             <Tooltip />
//             <Bar dataKey="totalAmount" fill="#8884d8" />
//           </BarChart>
//         </ResponsiveContainer>
//       </div>

//       <h2 className="text-xl font-semibold mb-2">Permit Type Distribution</h2>
//       <div className="w-full flex justify-center mb-10">
//         <PieChart width={400} height={300}>
//           <Pie
//             data={getPermitDistribution()}
//             dataKey="count"
//             nameKey="type"
//             cx="50%"
//             cy="50%"
//             outerRadius={100}
//             fill="#8884d8"
//             label
//           >
//             {getPermitDistribution().map((entry, index) => (
//               <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
//             ))}
//           </Pie>
//           <Tooltip />
//         </PieChart>
//       </div>

//       <h2 className="text-xl font-semibold mb-2">Vehicle Entries</h2>
//       <table className="min-w-full border text-sm">
//         <thead>
//           <tr className="bg-gray-200">
//             <th className="p-2 border">Vehicle No</th>
//             <th className="p-2 border">State</th>
//             <th className="p-2 border">Total Amount</th>
//             <th className="p-2 border">Admin</th>
//             <th className="p-2 border">From Date</th>
//             <th className="p-2 border">To Date</th>
//             <th className="p-2 border">Permit</th>
//           </tr>
//         </thead>
//         <tbody>
//           {filteredData.map((item, idx) => (
//             <tr
//               key={idx}
//               className={
//                 parseInt(item.totalAmount) === 0 || isNaN(parseInt(item.totalAmount))
//                   ? 'bg-red-100'
//                   : 'even:bg-gray-100'
//               }
//             >
//               <td className="p-2 border">{item.vehicleNo}</td>
//               <td className="p-2 border">{item.state}</td>
//               <td className="p-2 border">₹{item.totalAmount}</td>
//               <td className="p-2 border">{item.adminName}</td>
//               <td className="p-2 border">{new Date(item.taxFromDate).toLocaleDateString()}</td>
//               <td className="p-2 border">{new Date(item.taxUptoDate).toLocaleDateString()}</td>
//               <td className="p-2 border">{item.permitType || 'N/A'}</td>
//             </tr>
//           ))}
//         </tbody>
//       </table>
//     </div>
//   );
// };

// export default StateWiseAdminData;

// src/App.jsx
import React, { useEffect, useState } from 'react';
import { Search, TruckIcon, Users, DollarSign, Calendar, Filter, Download, RefreshCw } from 'lucide-react';
import './state.css';

const StateWiseAdminData = () => {
  const [data, setData] = useState([]);
  const [adminTotals, setAdminTotals] = useState([]);
  const [search, setSearch] = useState('');
  const [filteredData, setFilteredData] = useState([]);
  const [filterState, setFilterState] = useState('');
  const [filterAdmin, setFilterAdmin] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setLoading(true);
    // https://testrepoclient.onrender.com/user/createUser
    fetch('https://testrepoclient.onrender.com/vechile/getVehicles')
      .then((res) => res.json())
      .then((json) => {
        setData(json);
        setFilteredData(json);

        const totals = {};
        json.forEach((item) => {
          const admin = item.adminName?.toLowerCase() || 'unknown';
          const amt = parseInt(item.totalAmount) || 0;
          totals[admin] = (totals[admin] || 0) + amt;
        });
        const formatted = Object.keys(totals).map((admin) => ({
          admin,
          totalAmount: totals[admin],
        }));
        setAdminTotals(formatted);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  useEffect(() => {
    let filtered = data;

    if (search.trim()) {
      const term = search.toLowerCase();
      filtered = filtered.filter(
        (item) =>
          item.adminName?.toLowerCase().includes(term) ||
          item.vehicleNo?.toLowerCase().includes(term) ||
          item.state?.toLowerCase().includes(term) ||
          item.ownerName?.toLowerCase().includes(term)
      );
    }

    if (filterState) {
      filtered = filtered.filter(item => item.state?.toLowerCase() === filterState.toLowerCase());
    }

    if (filterAdmin) {
      filtered = filtered.filter(item => item.adminName?.toLowerCase() === filterAdmin.toLowerCase());
    }

    setFilteredData(filtered);
    setCurrentPage(1);
  }, [search, data, filterState, filterAdmin]);

  const getPermitDistribution = () => {
    const counts = {};
    filteredData.forEach((d) => {
      const permit = d.permitType || 'NOT APPLICABLE';
      counts[permit] = (counts[permit] || 0) + 1;
    });
    return Object.entries(counts).map(([type, count]) => ({ type, count }));
  };

  const getUniqueStates = () => {
    return [...new Set(data.map(item => item.state).filter(Boolean))];
  };

  const getUniqueAdmins = () => {
    return [...new Set(data.map(item => item.adminName).filter(Boolean))];
  };

  const getTotalRevenue = () => {
    return filteredData.reduce((sum, item) => sum + (parseInt(item.totalAmount) || 0), 0);
  };

  const getMaxAdminTotal = () => {
    return Math.max(...adminTotals.map(item => item.totalAmount), 1);
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(amount);
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  };

  // Pagination
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filteredData.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredData.length / itemsPerPage);

  const paginate = (pageNumber) => setCurrentPage(pageNumber);

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <div className="header-content">
          <h1 className="dashboard-title">
            <TruckIcon className="title-icon" />
            Border Tax Administration Dashboard
          </h1>
          <button className="refresh-btn" onClick={() => window.location.reload()}>
            <RefreshCw className="btn-icon" />
            Refresh
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon revenue">
            <DollarSign />
          </div>
          <div className="stat-content">
            <h3>{formatCurrency(getTotalRevenue())}</h3>
            <p>Total Revenue</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon vehicles">
            <TruckIcon />
          </div>
          <div className="stat-content">
            <h3>{filteredData.length}</h3>
            <p>Total Vehicles</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon admins">
            <Users />
          </div>
          <div className="stat-content">
            <h3>{getUniqueAdmins().length}</h3>
            <p>Active Admins</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon states">
            <Calendar />
          </div>
          <div className="stat-content">
            <h3>{getUniqueStates().length}</h3>
            <p>States Covered</p>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="filters-section">
        <div className="search-container">
          <Search className="search-icon" />
          <input
            type="text"
            placeholder="Search vehicles, admins, owners, or states..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="search-input"
          />
        </div>
        <div className="filter-controls">
          <select
            value={filterState}
            onChange={(e) => setFilterState(e.target.value)}
            className="filter-select"
          >
            <option value="">All States</option>
            {getUniqueStates().map(state => (
              <option key={state} value={state}>{state}</option>
            ))}
          </select>
          <select
            value={filterAdmin}
            onChange={(e) => setFilterAdmin(e.target.value)}
            className="filter-select"
          >
            <option value="">All Admins</option>
            {getUniqueAdmins().map(admin => (
              <option key={admin} value={admin}>{admin}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Charts Section */}
      <div className="charts-section">
        <div className="chart-container">
          <h3 className="chart-title">Admin Revenue Performance</h3>
          <div className="bar-chart">
            {adminTotals.map((item, index) => (
              <div key={index} className="bar-item">
                <div 
                  className="bar"
                  style={{ height: `${(item.totalAmount / getMaxAdminTotal()) * 100}%` }}
                >
                  <span className="bar-value">{formatCurrency(item.totalAmount)}</span>
                </div>
                <span className="bar-label">{item.admin}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="chart-container">
          <h3 className="chart-title">Permit Type Distribution</h3>
          <div className="permit-distribution">
            {getPermitDistribution().map((item, index) => (
              <div key={index} className="permit-item">
                <div className="permit-color" style={{ backgroundColor: `hsl(${index * 60}, 70%, 60%)` }}></div>
                <span className="permit-label">{item.type}</span>
                <span className="permit-count">{item.count}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Data Table */}
      <div className="table-section">
        <div className="table-header">
          <h3>Vehicle Entries ({filteredData.length} records)</h3>
          <button className="export-btn">
            <Download className="btn-icon" />
            Export
          </button>
        </div>
        
        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>Vehicle No</th>
                <th>Owner</th>
                <th>State</th>
                <th>Amount</th>
                <th>Admin</th>
                <th>Tax Period</th>
                <th>Permit Type</th>
                <th>Vehicle Class</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {currentItems.map((item, idx) => {
                const amount = parseInt(item.totalAmount) || 0;
                const isZeroAmount = amount === 0;
                
                return (
                  <tr key={idx} className={isZeroAmount ? 'row-warning' : 'row-normal'}>
                    <td className="vehicle-no">{item.vehicleNo}</td>
                    <td>{item.ownerName}</td>
                    <td>
                      <span className="state-badge">{item.state}</span>
                    </td>
                    <td className={`amount ${isZeroAmount ? 'zero-amount' : ''}`}>
                      {formatCurrency(amount)}
                    </td>
                    <td>{item.adminName}</td>
                    <td className="date-range">
                      <div>{formatDate(item.taxFromDate)}</div>
                      <div className="date-to">{formatDate(item.taxUptoDate)}</div>
                    </td>
                    <td>
                      <span className="permit-badge">
                        {item.permitType || 'N/A'}
                      </span>
                    </td>
                    <td className="vehicle-class">{item.vehicleClass}</td>
                    <td>
                      <span className={`status-badge ${isZeroAmount ? 'status-warning' : 'status-success'}`}>
                        {isZeroAmount ? 'Pending' : 'Paid'}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {/* Pagination */}
{totalPages > 1 && (
  <div className="pagination">
    <button
      className="page-btn"
      onClick={() => paginate(currentPage - 1)}
      disabled={currentPage === 1}
    >
      Previous
    </button>

    {/* Always show first page */}
    <button
      className={`page-btn ${currentPage === 1 ? 'active' : ''}`}
      onClick={() => paginate(1)}
    >
      1
    </button>

    {/* Left ellipsis */}
    {currentPage > 3 && <span className="ellipsis">...</span>}

    {/* Dynamic middle pages */}
    {Array.from({ length: totalPages }, (_, index) => index + 1)
      .filter(
        (page) =>
          page !== 1 &&
          page !== totalPages &&
          page >= currentPage - 1 &&
          page <= currentPage + 1
      )
      .map((page) => (
        <button
          key={page}
          className={`page-btn ${currentPage === page ? 'active' : ''}`}
          onClick={() => paginate(page)}
        >
          {page}
        </button>
      ))}

    {/* Right ellipsis */}
    {currentPage < totalPages - 2 && <span className="ellipsis">...</span>}

    {/* Always show last page */}
    <button
      className={`page-btn ${currentPage === totalPages ? 'active' : ''}`}
      onClick={() => paginate(totalPages)}
    >
      {totalPages}
    </button>

    <button
      className="page-btn"
      onClick={() => paginate(currentPage + 1)}
      disabled={currentPage === totalPages}
    >
      Next
    </button>
  </div>
)}

      </div>
    </div>
  );
};

export default StateWiseAdminData;