import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

function Home() {
  const [users, setUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [totalPages, setTotalPages] = useState(1);
  const [totalUsers, setTotalUsers] = useState(0);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(5);
  const [showAddressModal, setShowAddressModal] = useState(false);
  const [addresses, setAddresses] = useState([]);
  const [addressInput, setAddressInput] = useState("");
  const [showUpdateUser, setShowUpdateUser] = useState(false);
  const [updateId, setUpdateId] = useState(null);
  const [preName, setPrevName] = useState("");
  const [prevEmail, setPrevEmail] = useState("");
  const [prevPassword, setPrevPassword] = useState("");
  const [showJobModal, setShowJobModal] = useState(false);
  const [jobTitle, setJobTitle] = useState("");
  const [company, setCompany] = useState("");
  const [jobDescription, setJobDescription] = useState("");
  const [jobs, setJobs] = useState([]);
  const [allJobs, setAllJobs] = useState([]);
  const [showAllJobs, setShowAllJobs] = useState(false);
  const [activeSection, setActiveSection] = useState("users");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [jobsPage, setJobsPage] = useState(1);
  const [jobsTotalPages, setJobsTotalPages] = useState(1);
  const [jobsLimit, setJobsLimit] = useState(6);
  const [jobsTotal, setJobsTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [jobsLoading, setJobsLoading] = useState(false);
  const [error,setError] = useState("");

  const roleBased = localStorage.getItem("role");
  const ID = localStorage.getItem("ID");
  const navigate = useNavigate();

  useEffect(() => {
    fetchUsers(1);
  }, [limit]);

  useEffect(() => {
    if (roleBased === "superAdmin") {
      fetchUsers(page, 1); // Reset jobs to page 1 when limit changes
    }
  }, [jobsLimit]);

  const fetchUsers = async (pageNumber = 1, jobsPageNumber = 1) => {
    setLoading(true);
    if (jobsPageNumber !== jobsPage) setJobsLoading(true);

    try {
      const response = await fetch(
        `http://127.0.0.1:8000/?id=${ID}&role=${roleBased}&page=${pageNumber}&limit=${limit}&jobs_page=${jobsPageNumber}&jobs_limit=${jobsLimit}`,
      );

      const result = await response.json();

      if(!response.ok){
        setError(result.detail)
        return 
      }
      setError("")  
      if (roleBased === "subAdmin") {
        setJobs(result.data);
      } else {
        setUsers(result.users);
        setAllJobs(result.jobs);
        setTotalUsers(result.total || 0);
        setJobsTotal(result.jobs_total || 0);
        setJobsTotalPages(Math.ceil((result.jobs_total || 0) / jobsLimit));
      }

      setPage(pageNumber);
      setJobsPage(jobsPageNumber);

      const pages = Math.ceil(result.total / limit);
      setTotalPages(pages);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
      setJobsLoading(false);
    }
  };

  const deleteUser = async (id) => {
    // const confirmDelete = window.confirm("Delete this user?");
    // if (!confirmDelete) return;

    await fetch(`http://127.0.0.1:8000/user/${id}`, { method: "DELETE" });
    fetchUsers();
  };

  const viewUser = async (id) => {
    const res = await fetch(`http://127.0.0.1:8000/user/${id}`);
    const data = await res.json();
    if(!res.ok){
      setError(data.detail);
      return ;
    }
    setError("");
    setSelectedUser(data);
    setShowModal(true);
  };

  const logout = () => {
    localStorage.removeItem("token");
    navigate("/login");
  };

  const searchUsers = async (value) => {
    setSearch(value);

    if (value === "") {
      fetchUsers(page);
      return;
    }

    const res = await fetch(`http://127.0.0.1:8000/search?query=${value}`);

    const data = await res.json();
    if(!res.ok){
      setError(data.detail);
      return ;
    }
    setError("")
    setUsers(data);
  };

  const addAddress = async (id) => {
    try {
      const res = await fetch(`http://127.0.0.1:8000/address/${id}`);
      const data = await res.json();
      if(!res.ok){
        setError(data.detail);
        return ;
      }
      setError("");
      setAddresses(Array.isArray(data) ? data : []);
      setShowAddressModal(true);
    } catch (error) {
      console.error(error);
    }
  };

  const submitAddress = async () => {
    if (!addressInput.trim()) return;

    try {
      await fetch("http://127.0.0.1:8000/address", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          user_id: selectedUser.id,
          address: addressInput,
        }),
      });

      setAddressInput("");

      // reload addresses
      const res = await fetch(
        `http://127.0.0.1:8000/address/${selectedUser.id}`,
      );

      const data = await res.json();
      if(!res.ok){
        setError(data.detail);
        return;
      }
      setError("");
      setAddresses(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error(error);
    }
  };

  const updateUser = async (id) => {
    const response = await fetch(`http://127.0.0.1:8000/user/${id}`);
    const data = await response.json();
    if(!response.ok){
      
    }
    setShowUpdateUser(true);
    setUpdateId(id); // store id here
    setPrevName(data.name);
    setPrevEmail(data.email);
    setPrevPassword("");
  };

  const handleUpdate = async () => {
    await fetch(`http://127.0.0.1:8000/user/${updateId}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        name: preName,
        email: prevEmail,
        password: prevPassword,
      }),
    });

    alert("User Updated Successfully ✅");
    navigate("/allUser");
  };

  const addJob = async () => {
    try {
      const response = await fetch("http://127.0.0.1:8000/jobAdd", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          user_id: Number(localStorage.getItem("ID")),
          job_title: jobTitle,
          company: company,
          description: jobDescription,
        }),
      });

      const result = await response.json();

      if (response.ok) {
        alert("Job Added Successfully ✅");

        // clear inputs
        setJobTitle("");
        setCompany("");
        setJobDescription("");

        // close modal
        setShowJobModal(false);

        // optional refresh
        fetchUsers(page);
      } else {
        alert("Failed to add job ❌");
        console.error(result);
      }
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100">
      {/* HEADER */}
      <div className="bg-gradient-to-r from-indigo-600 via-purple-600 to-indigo-800 text-white p-6 rounded-2xl shadow-xl mb-8 border border-indigo-200">
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-4">
            {roleBased === "superAdmin" && (
              <button
                onClick={() => setSidebarOpen(!sidebarOpen)}
                className="p-3 rounded-xl bg-white/10 hover:bg-white/20 transition-all duration-200 backdrop-blur-sm border border-white/20"
              >
                <div className="w-6 h-6 flex flex-col justify-center items-center">
                  <span className={`block w-5 h-0.5 bg-white transition-transform duration-200 ${sidebarOpen ? 'rotate-45 translate-y-1' : '-translate-y-1'}`}></span>
                  <span className={`block w-5 h-0.5 bg-white transition-opacity duration-200 ${sidebarOpen ? 'opacity-0' : 'opacity-100'}`}></span>
                  <span className={`block w-5 h-0.5 bg-white transition-transform duration-200 ${sidebarOpen ? '-rotate-45 -translate-y-1' : 'translate-y-1'}`}></span>
                </div>
              </button>
            )}
            <div>
              <h1 className="text-3xl font-bold flex items-center gap-3">
                {roleBased === "subAdmin" ? (
                  <>
                    <span className="text-4xl">💼</span>
                    Job Management Dashboard
                  </>
                ) : (
                  <>
                    <span className="text-4xl">👥</span>
                    User Management Dashboard
                  </>
                )}
              </h1>
              <p className="text-indigo-100 text-sm mt-1 flex items-center gap-2">
                <span className="text-lg">⚡</span>
                {roleBased === "subAdmin" ? "Manage your job postings with ease" : "Manage users, jobs and addresses with ease"}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="hidden md:flex items-center gap-2 bg-white/10 px-4 py-2 rounded-xl backdrop-blur-sm">
              <span className="text-lg">👤</span>
              <span className="font-medium">{roleBased}</span>
            </div>
            <button
              onClick={logout}
              className="bg-red-500 hover:bg-red-600 text-white px-6 py-3 rounded-xl shadow-lg transition-all duration-200 hover:shadow-xl hover:scale-105 flex items-center gap-2 font-medium"
            >
              <span>🚪</span>
              Logout
            </button>
          </div>
        </div>
      </div>

      {roleBased === "superAdmin" ? (
        <div className="relative">
          {/* SIDEBAR */}
          <div className={`fixed top-0 left-0 h-full w-80 bg-gradient-to-b from-white via-slate-50 to-indigo-50 p-6 rounded-r-3xl shadow-2xl border-r border-indigo-200 z-50 transform transition-all duration-300 ease-in-out ${
            sidebarOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full shadow-lg'
          }`}>
            <div className="flex justify-between items-center mb-8">
              <h2 className="text-2xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent flex items-center gap-3">
                <span className="text-3xl">🎯</span>
                Admin Panel
              </h2>
              <button
                onClick={() => setSidebarOpen(false)}
                className="p-2 rounded-xl hover:bg-red-50 transition-all duration-200 hover:scale-110"
              >
                <span className="text-red-500 text-xl font-bold">✕</span>
              </button>
            </div>

            <div className="space-y-3">
              <button
                onClick={() => {
                  setActiveSection("users");
                  setSidebarOpen(false);
                }}
                className={`w-full text-left p-4 rounded-2xl transition-all duration-200 flex items-center gap-4 font-medium ${
                  activeSection === "users"
                    ? "bg-gradient-to-r from-indigo-500 to-purple-600 text-white shadow-lg transform scale-105"
                    : "bg-white/80 hover:bg-white hover:shadow-md text-gray-700 hover:scale-102"
                }`}
              >
                <span className="text-2xl">{activeSection === "users" ? "👥" : "👤"}</span>
                <div>
                  <div className="font-semibold">Users</div>
                  <div className={`text-sm ${activeSection === "users" ? "text-indigo-100" : "text-gray-500"}`}>
                    Manage user accounts
                  </div>
                </div>
              </button>

              <button
                onClick={() => {
                  setActiveSection("jobs");
                  setSidebarOpen(false);
                  setJobsPage(1);
                }}
                className={`w-full text-left p-4 rounded-2xl transition-all duration-200 flex items-center gap-4 font-medium ${
                  activeSection === "jobs"
                    ? "bg-gradient-to-r from-indigo-500 to-purple-600 text-white shadow-lg transform scale-105"
                    : "bg-white/80 hover:bg-white hover:shadow-md text-gray-700 hover:scale-102"
                }`}
              >
                <span className="text-2xl">{activeSection === "jobs" ? "💼" : "💼"}</span>
                <div>
                  <div className="font-semibold">Jobs</div>
                  <div className={`text-sm ${activeSection === "jobs" ? "text-indigo-100" : "text-gray-500"}`}>
                    View all job postings
                  </div>
                </div>
              </button>
            </div>

            {/* Sidebar Footer */}
            <div className="absolute bottom-6 left-6 right-6">
              <div className="bg-gradient-to-r from-indigo-50 to-purple-50 p-4 rounded-2xl border border-indigo-100">
                <div className="flex items-center gap-3 text-indigo-700">
                  <span className="text-2xl">🚀</span>
                  <div>
                    <div className="font-semibold text-sm">Pro Tip</div>
                    <div className="text-xs text-indigo-600">Use pagination for better performance</div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* OVERLAY */}
          {sidebarOpen && (
            <div
              className="fixed inset-0 bg-black bg-opacity-50 z-40"
              onClick={() => setSidebarOpen(false)}
            ></div>
          )}

          {/* MAIN CONTENT */}
          <div className={`transition-all duration-300 ease-in-out p-6 ${sidebarOpen ? 'ml-80' : 'ml-0'}`}>
            {activeSection === "users" ? (
              <>
                {/* Search and Controls */}
                <div className="mb-8 flex flex-col md:flex-row gap-4">
                  <div className="flex-1 relative">
                    <input
                      type="text"
                      placeholder="Search users by name or email..."
                      value={search}
                      onChange={(e) => searchUsers(e.target.value)}
                      className="w-full pl-12 pr-4 py-4 border-2 border-indigo-200 rounded-2xl shadow-lg focus:ring-4 focus:ring-indigo-300 focus:border-indigo-500 outline-none transition-all duration-200 bg-white/80 backdrop-blur-sm text-lg"
                    />
                    <span className="absolute left-4 top-1/2 transform -translate-y-1/2 text-2xl">🔍</span>
                  </div>
                  <select
                    value={limit}
                    onChange={(e) => setLimit(Number(e.target.value))}
                    className="px-6 py-4 border-2 border-indigo-200 rounded-2xl shadow-lg focus:ring-4 focus:ring-indigo-300 focus:border-indigo-500 outline-none transition-all duration-200 bg-white/80 backdrop-blur-sm font-medium"
                  >
                    <option value="2">2 per page</option>
                    <option value="5">5 per page</option>
                    <option value="10">10 per page</option>
                    <option value="20">20 per page</option>
                    <option value="50">50 per page</option>
                    <option value="100">100 per page</option>
                  </select>
                </div>

                {/* Stats Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                  <div className="bg-gradient-to-br from-blue-500 to-blue-600 text-white p-6 rounded-3xl shadow-xl hover:shadow-2xl transition-all duration-300 hover:scale-105">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-blue-100 text-sm font-medium mb-1">Total Users</p>
                        <h2 className="text-3xl font-bold">{totalUsers}</h2>
                      </div>
                      <span className="text-5xl opacity-80">👥</span>
                    </div>
                  </div>

                  <div className="bg-gradient-to-br from-purple-500 to-purple-600 text-white p-6 rounded-3xl shadow-xl hover:shadow-2xl transition-all duration-300 hover:scale-105">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-purple-100 text-sm font-medium mb-1">Jobs Posted</p>
                        <h2 className="text-3xl font-bold">{jobsTotal}</h2>
                      </div>
                      <span className="text-5xl opacity-80">💼</span>
                    </div>
                  </div>
                </div>

                {/* USERS TABLE */}
                <div className="bg-white/80 backdrop-blur-sm shadow-2xl rounded-3xl overflow-hidden border border-indigo-100">
                  <table className="min-w-full">
                    <thead className="bg-gradient-to-r from-indigo-600 via-purple-600 to-indigo-700 text-white">
                      <tr>
                        <th className="px-8 py-5 text-left font-bold text-lg">#</th>
                        <th className="px-8 py-5 text-left font-bold text-lg">ID</th>
                        <th className="px-8 py-5 text-left font-bold text-lg">User</th>
                        <th className="px-8 py-5 text-left font-bold text-lg">Email</th>
                        <th className="px-8 py-5 text-center font-bold text-lg">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {loading ? (
                        <tr>
                          <td colSpan="5" className="px-6 py-12 text-center">
                            <div className="flex items-center justify-center">
                              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
                              <span className="ml-3 text-gray-600">Loading users...</span>
                            </div>
                          </td>
                        </tr>
                      ) : users.length === 0 ? (
                        <tr>
                          <td colSpan="5" className="px-6 py-12 text-center text-gray-500">
                            No users found
                          </td>
                        </tr>
                      ) : (
                        users.map((user, index) => (
                          <tr
                            key={user.id}
                            className="border-b hover:bg-gray-50 transition"
                          >
                            <td className="px-6 py-4">
                              {(page - 1) * limit + index + 1}
                            </td>
                            <td className="px-6 py-4">{user.id}</td>
                            <td className="px-6 py-4">{user.name}</td>
                            <td className="px-6 py-4 text-gray-600">{user.email}</td>
                            <td className="px-6 py-4 flex gap-2 justify-center">
                              <button
                                onClick={() => viewUser(user.id)}
                                className="bg-blue-500 hover:bg-blue-600 text-white px-3 py-1 rounded-lg text-sm transition"
                              >
                                View
                              </button>
                              <button
                                onClick={() => updateUser(user.id)}
                                className="bg-yellow-500 hover:bg-yellow-600 text-white px-3 py-1 rounded-lg text-sm transition"
                              >
                                Update
                              </button>
                              <button
                                onClick={() => deleteUser(user.id)}
                                className="bg-red-500 hover:bg-red-600 text-white px-3 py-1 rounded-lg text-sm transition"
                              >
                                Delete
                              </button>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>

                {page <= totalPages && (
                  <div className="flex justify-center items-center gap-4 bg-gradient-to-r from-indigo-50 to-purple-50 p-6 rounded-3xl border border-indigo-100 mt-8">
                    <button
                      onClick={() => fetchUsers(page - 1)}
                      disabled={page === 1}
                      className="bg-white hover:bg-indigo-500 hover:text-white text-indigo-600 px-6 py-3 rounded-2xl shadow-lg transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 font-medium hover:scale-105"
                    >
                      <span className="text-lg">⬅️</span>
                      Previous
                    </button>

                    <div className="bg-white px-6 py-3 rounded-2xl shadow-lg border-2 border-indigo-200">
                      <span className="font-bold text-indigo-700 text-lg">
                        Page {page} of {totalPages}
                      </span>
                    </div>

                    <button
                      onClick={() => fetchUsers(page + 1)}
                      disabled={page === totalPages}
                      className="bg-white hover:bg-indigo-500 hover:text-white text-indigo-600 px-6 py-3 rounded-2xl shadow-lg transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 font-medium hover:scale-105"
                    >
                      Next
                      <span className="text-lg">➡️</span>
                    </button>
                  </div>
                )}
              </>
            ) : (
              <>
                {/* JOBS SECTION */}
                <div className="bg-white/80 backdrop-blur-sm p-8 rounded-3xl shadow-2xl border border-indigo-100">
                  <div className="flex justify-between items-center mb-8">
                    <h2 className="text-3xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent flex items-center gap-3">
                      <span className="text-4xl">💼</span>
                      All Jobs ({jobsTotal})
                    </h2>
                    <select
                      value={jobsLimit}
                      onChange={(e) => setJobsLimit(Number(e.target.value))}
                      className="px-6 py-3 border-2 border-indigo-200 rounded-2xl shadow-lg focus:ring-4 focus:ring-indigo-300 focus:border-indigo-500 outline-none transition-all duration-200 bg-white/80 backdrop-blur-sm font-medium"
                    >
                      <option value="3">3 per page</option>
                      <option value="6">6 per page</option>
                      <option value="9">9 per page</option>
                      <option value="12">12 per page</option>
                    </select>
                  </div>
                  {jobsLoading ? (
                    <div className="text-center py-16">
                      <div className="flex items-center justify-center mb-4">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
                      </div>
                      <p className="text-gray-600 text-xl font-medium">Loading jobs...</p>
                    </div>
                  ) : allJobs.length === 0 ? (
                    <div className="text-center py-16">
                      <span className="text-6xl mb-4 block">📭</span>
                      <p className="text-gray-500 text-xl font-medium">No jobs available</p>
                      <p className="text-gray-400 text-sm mt-2">Jobs will appear here once posted</p>
                    </div>
                  ) : (
                    <>
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
                        {allJobs.map((job) => (
                          <div
                            key={job.id}
                            className="bg-gradient-to-br from-white to-indigo-50 border border-indigo-100 rounded-3xl p-6 shadow-xl hover:shadow-2xl transition-all duration-300 hover:scale-105 hover:-translate-y-1"
                          >
                            <div className="flex items-start justify-between mb-4">
                              <div className="bg-gradient-to-r from-indigo-500 to-purple-600 text-white p-3 rounded-2xl">
                                <span className="text-2xl">💼</span>
                              </div>
                              <span className="text-xs bg-indigo-100 text-indigo-700 px-3 py-1 rounded-full font-medium">
                                #{job.id}
                              </span>
                            </div>

                            <h3 className="text-xl font-bold text-gray-800 mb-2 line-clamp-2">
                              {job.job_title}
                            </h3>

                            <div className="flex items-center gap-2 mb-3">
                              <span className="text-lg">🏢</span>
                              <p className="text-gray-700 font-semibold">{job.company}</p>
                            </div>

                            <p className="text-gray-600 text-sm mb-4 line-clamp-3 leading-relaxed">
                              {job.description}
                            </p>

                            <div className="border-t border-indigo-100 pt-4">
                              <div className="flex items-center gap-2 mb-2">
                                <span className="text-lg">👤</span>
                                <p className="text-sm font-medium text-gray-700">
                                  {job.name}
                                </p>
                              </div>
                              <div className="flex items-center gap-2">
                                <span className="text-lg">📧</span>
                                <p className="text-sm text-gray-600">
                                  {job.email}
                                </p>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>

                      {jobsTotalPages > 1 && (
                        <div className="flex justify-center items-center gap-4 bg-gradient-to-r from-indigo-50 to-purple-50 p-6 rounded-3xl border border-indigo-100">
                          <button
                            onClick={() => fetchUsers(page, jobsPage - 1)}
                            disabled={jobsPage === 1}
                            className="bg-white hover:bg-indigo-500 hover:text-white text-indigo-600 px-6 py-3 rounded-2xl shadow-lg transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 font-medium hover:scale-105"
                          >
                            <span className="text-lg">⬅️</span>
                            Previous
                          </button>

                          <div className="bg-white px-6 py-3 rounded-2xl shadow-lg border-2 border-indigo-200">
                            <span className="font-bold text-indigo-700 text-lg">
                              Page {jobsPage} of {jobsTotalPages}
                            </span>
                          </div>

                          <button
                            onClick={() => fetchUsers(page, jobsPage + 1)}
                            disabled={jobsPage === jobsTotalPages}
                            className="bg-white hover:bg-indigo-500 hover:text-white text-indigo-600 px-6 py-3 rounded-2xl shadow-lg transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 font-medium hover:scale-105"
                          >
                            Next
                            <span className="text-lg">➡️</span>
                          </button>
                        </div>
                      )}
                    </>
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      ) : (
        // For subAdmin or other roles, keep the original layout
        <div className="px-8 py-6">
          <div className="mb-6 flex gap-4">
            <input
              type="text"
              placeholder="🔍 Search users by name or email..."
              value={search}
              onChange={(e) => searchUsers(e.target.value)}
              className="flex-1 p-3 border rounded-xl shadow-sm focus:ring-2 focus:ring-indigo-400 outline-none"
            />
            <select
              value={limit}
              onChange={(e) => setLimit(Number(e.target.value))}
              className="border p-3 rounded-xl shadow-sm"
            >
              <option value="2">2</option>
              <option value="5">5</option>
              <option value="10">10</option>
              <option value="20">20</option>
              <option value="50">50</option>
              <option value="100">100</option>
            </select>
          </div>

          {roleBased === "subAdmin" ? (
            <div className="mb-6">
              <button
                onClick={() => setShowJobModal(true)}
                className="bg-green-600 text-white px-5 py-2 rounded-lg shadow hover:bg-green-700 transition"
              >
                + Add Job
              </button>
            </div>
          ) : (
            <div className="mb-6">
              <button
                onClick={() => setShowAllJobs(true)}
                className="bg-indigo-600 text-white px-6 py-3 rounded-xl shadow-lg hover:bg-indigo-700 transition font-semibold"
              >
                View All Jobs
              </button>
            </div>
          )}

          {/* TABLE CARD */}
          <div className="bg-white shadow-xl rounded-2xl overflow-hidden">
            <table className="min-w-full">
              <thead className="bg-indigo-600 text-white text-left">
                <tr>
                  <th className="px-6 py-3">#</th>
                  <th className="px-6 py-3">ID</th>
                  <th className="px-6 py-3">User</th>
                  <th className="px-6 py-3">Email</th>
                  <th className="px-6 py-3 text-center">Actions</th>
                </tr>
              </thead>
              <tbody>
                {roleBased === "subAdmin"
                  ? jobs.map((job, index) => (
                      <tr
                        key={job.id || index}
                        className="border-b hover:bg-gray-50 transition"
                      >
                        <td className="px-6 py-4">
                          {(page - 1) * limit + index + 1}
                        </td>
                        <td className="px-6 py-4">{job.job_title}</td>
                        <td className="px-6 py-4">{job.company}</td>
                        <td className="px-6 py-4">{job.description}</td>
                      </tr>
                    ))
                  : users.map((user, index) => (
                      <tr
                        key={user.id}
                        className="border-b hover:bg-gray-50 transition"
                      >
                        <td className="px-6 py-4">
                          {(page - 1) * limit + index + 1}
                        </td>
                        <td className="px-6 py-4">{user.id}</td>
                        <td className="px-6 py-4">{user.name}</td>
                        <td className="px-6 py-4 text-gray-600">{user.email}</td>
                        <td className="px-6 py-4 flex gap-2 justify-center">
                          <button
                            onClick={() => viewUser(user.id)}
                            className="bg-blue-500 hover:bg-blue-600 text-white px-3 py-1 rounded-lg text-sm transition"
                          >
                            View
                          </button>
                          <button
                            onClick={() => updateUser(user.id)}
                            className="bg-yellow-500 hover:bg-yellow-600 text-white px-3 py-1 rounded-lg text-sm transition"
                          >
                            Update
                          </button>
                          <button
                            onClick={() => deleteUser(user.id)}
                            className="bg-red-500 hover:bg-red-600 text-white px-3 py-1 rounded-lg text-sm transition"
                          >
                            Delete
                          </button>
  
                        </td>
                      </tr>
                    ))}
              </tbody>
            </table>
          </div>

          {page <= totalPages && (
            <div className="flex justify-center items-center gap-6 mt-6">
              <button
                onClick={() => fetchUsers(page - 1)}
                disabled={page === 1}
                className="bg-gray-300 px-4 py-2 rounded disabled:opacity-50"
              >
                Previous
              </button>
              <span className="font-semibold text-lg">
                Page {page} of {totalPages}
              </span>
              <button
                onClick={() => fetchUsers(page + 1)}
                disabled={page === totalPages}
                className="bg-indigo-600 text-white px-4 py-2 rounded disabled:opacity-50"
              >
                Next
              </button>
            </div>
          )}
        </div>
      )}

      {/* MODALS */}
      {showJobModal && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center">
          <div className="bg-white p-8 rounded-2xl w-[450px] shadow-xl">
            <h2 className="text-xl font-bold mb-6 text-center">Add Job</h2>

            {/* Job Title */}
            <input
              type="text"
              placeholder="Job Title"
              value={jobTitle}
              onChange={(e) => setJobTitle(e.target.value)}
              className="w-full border px-3 py-2 rounded-lg mb-4"
            />

            {/* Company */}
            <input
              type="text"
              placeholder="Company Name"
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              className="w-full border px-3 py-2 rounded-lg mb-4"
            />

            {/* Description */}
            <textarea
              placeholder="Job Description"
              value={jobDescription}
              onChange={(e) => setJobDescription(e.target.value)}
              className="w-full border px-3 py-2 rounded-lg mb-6"
            />

            {/* Submit button */}
            <button
              className="w-full bg-green-600 text-white py-2 rounded-lg hover:bg-green-700 mb-3"
              onClick={() => addJob()}
            >
              Submit Job
            </button>

            {/* Cancel */}
            <button
              onClick={() => setShowJobModal(false)}
              className="w-full bg-gray-400 text-white py-2 rounded-lg"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {showAllJobs && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center">
          <div className="bg-white p-8 rounded-2xl w-[700px] shadow-xl max-h-[80vh] overflow-y-auto relative">
            {/* CLOSE BUTTON */}
            <button
              onClick={() => setShowAllJobs(false)}
              className="absolute top-4 right-4 text-gray-500 hover:text-red-500 text-xl font-bold"
            >
              ✕
            </button>

            <h2 className="text-2xl font-bold mb-6 text-center">All Jobs</h2>

            {allJobs.length === 0 ? (
              <p className="text-center text-gray-500">No jobs available</p>
            ) : (
              <div className="grid grid-cols-1 gap-4">
                {allJobs.map((job) => (
                  <div
                    key={job.id}
                    className="border rounded-xl p-4 shadow hover:shadow-lg transition"
                  >
                    <h3 className="text-lg font-bold text-indigo-600">
                      {job.job_title}
                    </h3>

                    <p className="text-gray-700 font-medium">{job.company}</p>

                    <p className="text-gray-500 text-sm mt-2">
                      {job.description}
                    </p>

                    <div className="mt-3 pt-3 border-t text-sm text-gray-600">
                      <p>
                        <span className="font-semibold">Posted By:</span>{" "}
                        {job.name}
                      </p>

                      <p>
                        <span className="font-semibold">Email:</span>{" "}
                        {job.email}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {showModal && selectedUser && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center">
          <div className="bg-white p-8 rounded-2xl w-96 shadow-xl">
            <div className="flex flex-col items-center mb-6 w-full">
              <h2 className="text-xl font-bold mb-4 text-center">
                User Details
              </h2>

              <button
                onClick={() => addAddress(selectedUser.id)}
                className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg transition text-sm"
              >
                + Add Address
              </button>
            </div>
            <div className="space-y-2 mb-6">
              <p>
                <span className="font-semibold">ID:</span> {selectedUser.id}
              </p>

              <p>
                <span className="font-semibold">Name:</span> {selectedUser.name}
              </p>

              <p>
                <span className="font-semibold">Email:</span>{" "}
                {selectedUser.email}
              </p>
            </div>

            <div className="mb-6">
              <p className="font-semibold mb-2">Addresses</p>

              {selectedUser.addresses?.length > 0 ? (
                <ul className="space-y-2">
                  {selectedUser.addresses.map((addr, index) => (
                    <li
                      key={index}
                      className="bg-gray-100 px-3 py-2 rounded-lg text-sm"
                    >
                      {addr.address}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-gray-500 text-sm">No address available</p>
              )}
            </div>

            <button
              onClick={() => setShowModal(false)}
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-2 rounded-lg transition"
            >
              Close
            </button>
          </div>
        </div>
      )}

      {showAddressModal && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center">
          <div className="bg-white p-8 rounded-2xl w-[500px] shadow-xl">
            <h2 className="text-xl font-bold mb-4 text-center">
              Manage Addresses
            </h2>

            {/* Address Input */}

            <div className="flex gap-3 mb-6">
              <input
                type="text"
                placeholder="Enter address"
                value={addressInput}
                onChange={(e) => setAddressInput(e.target.value)}
                className="flex-1 border px-3 py-2 rounded-lg"
              />

              <button
                onClick={submitAddress}
                className="bg-indigo-600 text-white px-4 py-2 rounded-lg"
              >
                Add
              </button>
            </div>

            {/* Address List */}

            {addresses.length === 0 ? (
              <p className="text-gray-500 text-center">No address found</p>
            ) : (
              <ul className="space-y-2 mb-6">
                {addresses.map((addr) => (
                  <li
                    key={addr.id}
                    className="bg-gray-100 px-3 py-2 rounded-lg text-sm"
                  >
                    {addr.address}
                  </li>
                ))}
              </ul>
            )}

            <button
              onClick={() => setShowAddressModal(false)}
              className="w-full bg-gray-400 text-white py-2 rounded-lg"
            >
              Close
            </button>
          </div>
        </div>
      )}

      {showUpdateUser && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center">
          <div className="bg-white p-10 rounded-2xl shadow-2xl w-96">
            <h2 className="text-2xl font-bold mb-6 text-center">Update User</h2>

            <input
              value={preName}
              onChange={(e) => setPrevName(e.target.value)}
              className="w-full mb-4 px-4 py-2 border rounded-lg"
              placeholder="Name"
            />

            <input
              value={prevEmail}
              onChange={(e) => setPrevEmail(e.target.value)}
              className="w-full mb-4 px-4 py-2 border rounded-lg"
              placeholder="Email"
            />

            <input
              value={prevPassword}
              onChange={(e) => setPrevPassword(e.target.value)}
              className="w-full mb-6 px-4 py-2 border rounded-lg"
              placeholder="Password"
            />

            <button
              onClick={handleUpdate}
              className="w-full bg-indigo-600 text-white py-2 rounded-lg hover:bg-indigo-700"
            >
              Update
            </button>

            <button
              onClick={() => setShowUpdateUser(false)}
              className="w-full mt-3 bg-gray-400 text-white py-2 rounded-lg hover:bg-gray-500"
            >
              Back
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default Home;
