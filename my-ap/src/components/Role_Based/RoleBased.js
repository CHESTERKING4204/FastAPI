import React from "react";
import NavBar from "./NavBar";

function RoleBased() {

  const role = localStorage.getItem("role");
  const permission = JSON.parse(localStorage.getItem("permission") || "[]");

  const colors = [
    "from-indigo-500 to-purple-500",
    "from-green-500 to-emerald-500",
    "from-pink-500 to-rose-500",
    "from-orange-500 to-red-500",
    "from-cyan-500 to-blue-500"
  ];

  return (

    <div
      className="min-h-screen bg-cover bg-center flex flex-col"
      style={{
        backgroundImage:
          "url(https://images.unsplash.com/photo-1508780709619-79562169bc64)"
      }}
    >

      <NavBar permission={permission} />

      {/* Center Content */}
      <div className="flex justify-center items-center flex-grow">

        <div className="w-[650px] bg-white/80 backdrop-blur-lg shadow-2xl rounded-3xl p-8">

          {/* Title */}
          <h1 className="text-2xl font-bold text-center text-gray-800 mb-6">
            Role Dashboard
          </h1>

          {/* Role Card */}
          <div className="flex justify-center mb-8">

            <div className="bg-gradient-to-r from-indigo-500 to-purple-500 text-white px-10 py-4 rounded-2xl shadow-lg text-center">

              <p className="text-xs uppercase opacity-80">
                Your Role
              </p>

              <h2 className="text-2xl font-bold">
                {role}
              </h2>

            </div>

          </div>

          {/* Permission Title */}
          <h3 className="text-center text-gray-700 font-semibold mb-4">
            Permissions
          </h3>

          {/* Permissions Grid */}

          <div className="grid grid-cols-2 gap-4">

            {permission.map((perm, index) => (

              <div
                key={index}
                className={`text-center text-white text-sm font-semibold py-3 rounded-xl
                bg-gradient-to-r ${colors[index % colors.length]}
                hover:scale-105 transition shadow-md`}
              >
                {perm.replace("_"," ").toUpperCase()}
              </div>

            ))}

          </div>

        </div>

      </div>

    </div>

  );
}

export default RoleBased;