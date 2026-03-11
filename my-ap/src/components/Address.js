import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";

function Address() {

  const { userId } = useParams();
  const [addresses, setAddresses] = useState([]);
  const [addressInput, setAddressInput] = useState("");

  const fetchAddresses = async () => {
    if (!userId) return;

    try {
      const res = await fetch(`http://127.0.0.1:8000/address/${userId}`);
      const data = await res.json();

      if (Array.isArray(data)) {
        setAddresses(data);
      } else {
        setAddresses([]);
      }

    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    fetchAddresses();
  }, [userId]);

  const addAddress = async () => {

    if (!addressInput.trim()) return;

    try {

      await fetch("http://127.0.0.1:8000/address", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          user_id: Number(userId),
          address: addressInput
        })
      });

      setAddressInput("");
      fetchAddresses();

    } catch (error) {
      console.error(error);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 flex justify-center items-center">

      <div className="bg-white shadow-xl rounded-2xl p-8 w-[500px]">

        <h2 className="text-2xl font-bold mb-6 text-center">
          User {userId} Addresses
        </h2>

        <Link
          to="/allUser"
          className="text-blue-500 hover:underline text-sm"
        >
          ← Back to All Users
        </Link>

        {/* Address Input */}

        <div className="flex gap-3 mt-6">

          <input
            type="text"
            placeholder="Enter address"
            value={addressInput}
            onChange={(e) => setAddressInput(e.target.value)}
            className="flex-1 border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />

          <button
            onClick={addAddress}
            className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700"
          >
            Add
          </button>

        </div>

        <hr className="my-6" />

        {/* Address List */}

        {addresses.length === 0 ? (
          <p className="text-gray-500 text-center">
            No address found
          </p>
        ) : (

          <ul className="space-y-3">

            {addresses.map((addr) => (

              <li
                key={addr.id}
                className="bg-gray-50 border rounded-lg px-4 py-3 shadow-sm"
              >
                {addr.address}
              </li>

            ))}

          </ul>

        )}

      </div>

    </div>
  );
}

export default Address;