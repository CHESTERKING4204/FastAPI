import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {bcrypt} from "bcryptjs";

function Update() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  useEffect(() => {
    fetchUser();
  }, []);

  const fetchUser = async () => {
    const response = await fetch(`http://127.0.0.1:8000/user/${id}`);
    const data = await response.json();

    setName(data.name);
    setEmail(data.email);
    setPassword("");
  };

  const handleUpdate = async () => {
    await fetch(`http://127.0.0.1:8000/user/${id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ name, email, password }),
    });

    alert("User Updated Successfully ✅");
    navigate("/allUser");
  };

  return (
    <div className="min-h-screen bg-gray-100 flex justify-center items-center">
      <div className="bg-white p-10 rounded-2xl shadow-2xl w-96">
        <h2 className="text-2xl font-bold mb-6 text-center">
          Update User
        </h2>

        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="w-full mb-4 px-4 py-2 border rounded-lg"
          placeholder="Name"
        />

        <input
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full mb-4 px-4 py-2 border rounded-lg"
          placeholder="Email"
        />

        <input
          value={password}
          onChange={(e) => setPassword(e.target.value)}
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
          onClick={() => navigate("/allUser")}
          className="w-full mt-3 bg-gray-400 text-white py-2 rounded-lg hover:bg-gray-500"
        >
          Back
        </button>
      </div>
    </div>
  );
}

export default Update;