import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

function RoleLogin() {

  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();

    const response = await fetch("http://127.0.0.1:8000/roleLogin",{
      method:"POST",
      headers:{
        "Content-Type":"application/json"
      },
      body:JSON.stringify({email,password})
    });

    const data = await response.json();
    if(response.ok){
      console.log(data);
      localStorage.setItem("role",data.roles);
      localStorage.setItem("permission",JSON.stringify(data.permissions));
      navigate("/roleBased");
    }
  };

  return (
    <div className="flex justify-center items-center h-screen bg-gray-100">

      <form 
        onSubmit={handleSubmit}
        className="bg-white p-8 rounded-lg shadow-md w-96"
      >

        <h1 className="text-2xl font-bold mb-6 text-center">
          Role Login
        </h1>

        <div className="mb-4">
          <label className="block mb-2 font-medium">Email</label>

          <input
            type="email"
            placeholder="Enter your email"
            className="w-full p-2 border rounded"
            value={email}
            onChange={(e)=>setEmail(e.target.value)}
            required
          />
        </div>

        <div className="mb-6">
          <label className="block mb-2 font-medium">Password</label>

          <input
            type="password"
            placeholder="Enter your password"
            className="w-full p-2 border rounded"
            value={password}
            onChange={(e)=>setPassword(e.target.value)}
            required
          />
        </div>

        <button
          type="submit"
          className="w-full bg-blue-500 text-white p-2 rounded hover:bg-blue-600"
        >
          Login
        </button>

        <button
          type="button"
          onClick={() => navigate("/login")}
          className="w-full mt-4 bg-gray-500 text-white p-2 rounded hover:bg-gray-600"
        >
          Back to Login
        </button>

      </form>

    </div>
  );
}

export default RoleLogin;