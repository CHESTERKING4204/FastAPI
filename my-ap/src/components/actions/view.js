import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";

function ViewUser() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [user, setUser] = useState(null);

  useEffect(() => {
    fetchUser();
  }, [] );

  const fetchUser = async () => {
    try {
      const response = await fetch(`http://127.0.0.1:8000/user/${id}`);
      const data = await response.json();
      setUser(data);
    } catch (error) {
      console.error("Error fetching user:", error);
    }
  };

  if (!user) {
    return <div className="text-center mt-20 text-xl">Loading...</div>;
  }

  return (
    <div className="min-h-screen bg-gray-100 flex justify-center items-center">
      <div className="bg-white p-10 rounded-2xl shadow-2xl w-96">

        <h2 className="text-2xl font-bold mb-6 text-center">
          User Details
        </h2>

        <p className="mb-2"><strong>ID:</strong> {user.id}</p>
        <p className="mb-2"><strong>Name:</strong> {user.name}</p>
        <p className="mb-6"><strong>Email:</strong> {user.email}</p>

        <button
          onClick={() => navigate("/allUser")}
          className="w-full bg-indigo-600 text-white py-2 rounded-lg hover:bg-indigo-700"
        >
          Back
        </button>

      </div>
    </div>
  );
}

export default ViewUser;