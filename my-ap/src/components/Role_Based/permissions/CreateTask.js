import React, { useState ,useEffect } from "react";
import { useNavigate } from "react-router-dom";

function CreateTask() {
  const navigate = useNavigate();

  const [task, setTask] = useState("");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState("pending");
  const [priority, setPriority] = useState("medium");
  const [dueDate, setDueDate] = useState("");
  const [assignedTo, setAssignedTo] = useState("");
  const [users,setUsers] = useState([]);

  const chip = (value, label, color, state, setState) => (
    <button
      onClick={() => setState(value)}
      className={`px-3 py-1 rounded-full text-xs font-semibold transition
      ${
        state === value
          ? `${color} text-white shadow`
          : "bg-white/60 backdrop-blur border hover:scale-105"
      }`}
    >
      {label}
    </button>
  );

  const createTask = async () => {
    const createdBy = localStorage.getItem("user_id");

    const response = await fetch("http://127.0.0.1:8000/createTask", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        task,
        description,
        status,
        priority,
        due_date: dueDate,
        assigned_to: assignedTo,
        created_by: createdBy,
      }),
    });

    if (response.ok) {
      alert("Task Created 🚀");
      navigate(-1);
    }
  };

  useEffect(() => {
    const fetchUsers = async () => {
      const res = await fetch("http://127.0.0.1:8000/users");
      const data = await res.json();

      setUsers(data);
    };

    fetchUsers();
  }, []);

  return (
    <div
      className="h-screen flex items-center justify-center bg-cover bg-center"
      style={{
        backgroundImage:
          "url(https://images.unsplash.com/photo-1519389950473-47ba0277781c)",
      }}
    >
      <div className="w-[520px] bg-white/70 backdrop-blur-lg shadow-xl rounded-2xl p-6">
        {/* Header */}
        <div className="flex justify-between items-center mb-4">
          <button
            onClick={() => navigate(-1)}
            className="text-sm bg-gray-100 px-3 py-1 rounded-lg hover:bg-gray-200"
          >
            ⬅ Back
          </button>

          <h1 className="text-lg font-bold text-gray-700">Create Task</h1>
        </div>

        {/* Task */}
        <input
          type="text"
          placeholder="Task title..."
          value={task}
          onChange={(e) => setTask(e.target.value)}
          className="w-full mb-3 p-2 text-sm border rounded-lg"
        />

        {/* Description */}
        <textarea
          rows="2"
          placeholder="Description..."
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="w-full mb-4 p-2 text-sm border rounded-lg"
        />

        {/* Status + Priority */}
        <div className="flex justify-between mb-4">
          <div>
            <p className="text-xs font-semibold mb-1">Status</p>
            <div className="flex gap-2">
              {chip("pending", "Pending", "bg-red-500", status, setStatus)}
              {chip(
                "in_progress",
                "Progress",
                "bg-yellow-500",
                status,
                setStatus,
              )}
              {chip("completed", "Done", "bg-green-500", status, setStatus)}
            </div>
          </div>

          <div>
            <p className="text-xs font-semibold mb-1">Priority</p>
            <div className="flex gap-2">
              {chip("low", "Low", "bg-green-500", priority, setPriority)}
              {chip("medium", "Med", "bg-yellow-500", priority, setPriority)}
              {chip("high", "High", "bg-red-500", priority, setPriority)}
            </div>
          </div>
        </div>

        {/* Date + Assign */}
        <div className="flex gap-3 mb-4">
          <input
            type="date"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            className="w-1/2 p-2 text-sm border rounded-lg"
          />

          <input
            type="number"
            placeholder="Assign user id"
            value={assignedTo}
            onChange={(e) => setAssignedTo(e.target.value)}
            className="w-1/2 p-2 text-sm border rounded-lg"
          />
        </div>

        {/* Button */}
        <button
          onClick={createTask}
          className="w-full bg-indigo-500 text-white text-sm py-2 rounded-lg hover:bg-indigo-600"
        >
          Create Task 🚀
        </button>
      </div>
    </div>
  );
}

export default CreateTask;
