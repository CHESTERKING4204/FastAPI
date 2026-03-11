import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

function Invite() {

  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [role, setRole] = useState("");
  const [loading, setLoading] = useState(false);
  const [message,setMessage] = useState("");

  const sendMail = async () => {

    setLoading(true);
    setMessage("");

    try{

      const response = await fetch("http://127.0.0.1:8000/inviteRole", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ email, role })
      });

      const result = await response.json();

      if(response.ok){
        setMessage("✅ Invitation sent successfully!");
        setEmail("");
        setRole("");
      }
      else{
        setMessage(result.detail || "Something went wrong");
      }

    }
    catch(error){
      setMessage("Server error. Please try again.");
    }

    setLoading(false);

  };

  return (

    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-100 via-blue-50 to-purple-100 p-4">

      <div className="bg-white/80 backdrop-blur-md border border-indigo-100 shadow-2xl rounded-3xl p-10 w-full max-w-md">

        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-800 flex items-center justify-center gap-2">
            📩 Invite User
          </h1>
          <p className="text-gray-500 mt-2 text-sm">
            Send an invitation link to assign a role
          </p>
        </div>

        {/* Message */}
        {message && (
          <div className="mb-6 text-center text-sm font-medium text-indigo-600 bg-indigo-50 p-3 rounded-xl">
            {message}
          </div>
        )}

        {/* Email */}
        <div className="mb-6">
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Email Address
          </label>

          <input
            type="email"
            placeholder="Enter user's email"
            className="w-full px-4 py-3 border-2 border-indigo-200 rounded-xl focus:ring-4 focus:ring-indigo-200 focus:border-indigo-500 outline-none transition"
            value={email}
            onChange={(e)=>setEmail(e.target.value)}
          />
        </div>

        {/* Role */}
        <div className="mb-8">
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Assign Role
          </label>

          <select
            className="w-full px-4 py-3 border-2 border-indigo-200 rounded-xl focus:ring-4 focus:ring-indigo-200 focus:border-indigo-500 outline-none transition"
            value={role}
            onChange={(e)=>setRole(e.target.value)}
          >
            <option value="">Select Role</option>
            <option value="owner">Owner</option>
            <option value="admin">Admin</option>
            <option value="user">User</option>
          </select>
        </div>

        {/* Send Button */}
        <button
          onClick={sendMail}
          disabled={loading}
          className="w-full bg-gradient-to-r from-indigo-500 to-purple-600 text-white py-3 rounded-xl font-semibold shadow-lg hover:scale-105 hover:shadow-xl transition disabled:opacity-60"
        >
          {loading ? "Sending Invite..." : "🚀 Generate Token & Send Mail"}
        </button>

        {/* Back Button */}
        <button
          onClick={()=>navigate("/roleBased")}
          className="w-full mt-4 bg-gray-500 text-white py-3 rounded-xl font-semibold hover:bg-gray-600 transition"
        >
          ← Back to Dashboard
        </button>

      </div>

    </div>

  );
}

export default Invite;