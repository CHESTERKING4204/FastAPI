import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { gsap } from "gsap";
import Particles from "react-tsparticles";

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);


  const navigate = useNavigate();

  const cardRef = useRef(null);
  const titleRef = useRef(null);

  useEffect(() => {

    gsap.from(cardRef.current, {
      y: 80,
      opacity: 0,
      duration: 1,
      ease: "power3.out"
    });

    gsap.from(titleRef.current, {
      y: -30,
      opacity: 0,
      delay: 0.3,
      duration: 0.8
    });

  }, []);

  const handleLogin = async () => {
    setLoading(true);
    setError("");

    try {

      const response = await fetch("http://127.0.0.1:8000/login", {

        method: "POST",

        headers: {
          "Content-Type": "application/json"
        },

        body: JSON.stringify({ email, password })

      });

      const data = await response.json();

      if (response.ok) {

        localStorage.setItem("token", data.token);
        localStorage.setItem("role", data.role);
        localStorage.setItem("ID", data.ID);

        navigate("/allUser");

      } else {

        if (Array.isArray(data.detail)) {
          setError(data.detail[0].msg);
        } else {
          setError(data.detail);
        }

      }

    } catch (error) {

      console.error(error);
      setError("Something went wrong");

    } finally {
      setLoading(false);
    }

  };

  const RoleBased = () =>{
    navigate("/roleLogin")
  }

  return (

    <div className="relative min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-500 overflow-hidden">

      {/* Particles Background */}

      <Particles
        options={{
          particles: {
            number: { value: 40 },
            size: { value: 3 },
            move: { speed: 1 },
            opacity: { value: 0.3 }
          }
        }}
        className="absolute inset-0"
      />

      {/* Login Card */}

      <div
        ref={cardRef}
        className="relative backdrop-blur-lg bg-white/95 p-10 rounded-3xl shadow-2xl w-full max-w-md border border-white/40"
      >

        <div className="text-center mb-8">
          <h2
            ref={titleRef}
            className="text-4xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent mb-2 flex items-center justify-center gap-3"
          >
            <span className="text-3xl">👋</span>
            Welcome Back
          </h2>
          <button onClick={()=>RoleBased()}>Welcome To Role Based World</button>
        </div>

        {/* Email */}
        <div className="relative mb-6">
          <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center gap-2">
            <span className="text-lg">📧</span>
            Email Address
          </label>
          <input
            type="email"
            placeholder="Enter your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full px-4 py-4 pl-12 border-2 border-indigo-200 rounded-2xl focus:ring-4 focus:ring-indigo-300 focus:border-indigo-500 outline-none transition-all duration-200 bg-white/80 backdrop-blur-sm text-lg"
          />
          <span className="absolute left-4 top-12 text-xl text-gray-400">📧</span>
        </div>

        {/* Password */}
        <div className="relative mb-6">
          <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center gap-2">
            <span className="text-lg">🔒</span>
            Password
          </label>
          <input
            type="password"
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full px-4 py-4 pl-12 border-2 border-indigo-200 rounded-2xl focus:ring-4 focus:ring-indigo-300 focus:border-indigo-500 outline-none transition-all duration-200 bg-white/80 backdrop-blur-sm text-lg"
          />
          <span className="absolute left-4 top-12 text-xl text-gray-400">🔒</span>
        </div>

        {/* Button */}
        <button
          onClick={handleLogin}
          disabled={loading}
          className="w-full bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 disabled:from-gray-400 disabled:to-gray-500 text-white py-4 rounded-2xl shadow-xl transition-all duration-200 hover:scale-105 hover:shadow-2xl disabled:hover:scale-100 disabled:cursor-not-allowed font-bold text-lg flex items-center justify-center gap-3 mb-6"
        >
          {loading ? (
            <>
              <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
              Signing In...
            </>
          ) : (
            <>
              <span className="text-xl">🚀</span>
              Sign In
            </>
          )}
        </button>

        {/* Error */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-2xl p-4 mb-6 flex items-center gap-3">
            <span className="text-2xl">⚠️</span>
            <p className="text-red-700 font-medium">{error}</p>
          </div>
        )}

        {/* Links */}
        <div className="text-center space-y-3">
          <p className="text-gray-600">
            Don't have an account?{" "}
            <button
              onClick={() => navigate("/")}
              className="text-indigo-600 hover:text-indigo-700 font-semibold hover:underline transition-colors"
            >
              Create one here
            </button>
          </p>

          <p className="text-gray-600">
            Forgot your password?{" "}
            <button
              onClick={() => navigate("/forgot-password")}
              className="text-indigo-600 hover:text-indigo-700 font-semibold hover:underline transition-colors"
            >
              Reset it here
            </button>
          </p>
        </div>

    </div>
    </div>
  );
}

export default Login;