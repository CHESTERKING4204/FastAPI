import { useState , useEffect} from "react";
import { useNavigate } from "react-router-dom";
import { useSearchParams } from "react-router-dom";


function Create() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token");
  const tokenEmail = searchParams.get("email");

  useEffect (()=>{
    if(tokenEmail){
      setEmail(tokenEmail)
    }
  },[tokenEmail])

  const navigate = useNavigate();

  const submitData = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch("http://127.0.0.1:8000/user", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name,
          email,
          password,
          token
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        if (Array.isArray(data.detail)) {
          setError(data.detail[0].msg);
        } else {
          setError(data.detail);
        }
        return;
      }

      navigate("/login");

    } catch (error) {
      setError("Server error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 p-4">

      <div className="bg-white/90 backdrop-blur-sm p-10 rounded-3xl shadow-2xl w-full max-w-md border border-indigo-100">

        <div className="text-center mb-8">
          <h2 className="text-4xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent mb-2 flex items-center justify-center gap-3">
            <span className="text-5xl">🎉</span>
            Create Account
          </h2>
          <p className="text-gray-600">Join our amazing community</p>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-2xl mb-6 flex items-center gap-3">
            <span className="text-2xl">⚠️</span>
            <span>{error}</span>
          </div>
        )}

        <div className="space-y-6">
          <div className="relative">
            <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center gap-2">
              <span className="text-lg">👤</span>
              Full Name
            </label>
            <input
              type="text"
              placeholder="Enter your full name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-4 py-4 pl-12 border-2 border-indigo-200 rounded-2xl focus:ring-4 focus:ring-indigo-300 focus:border-indigo-500 outline-none transition-all duration-200 bg-white/80 backdrop-blur-sm text-lg"
            />
            <span className="absolute left-4 top-12 text-xl text-gray-400">👤</span>
          </div>

          <div className="relative">
            <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center gap-2">
              <span className="text-lg">📧</span>
              Email Address
            </label>
            <input
              type="email"
              placeholder="Enter your email"
              value={email}
              disabled = {token ? true : false}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-4 pl-12 border-2 border-indigo-200 rounded-2xl focus:ring-4 focus:ring-indigo-300 focus:border-indigo-500 outline-none transition-all duration-200 bg-white/80 backdrop-blur-sm text-lg"
            />
            <span className="absolute left-4 top-12 text-xl text-gray-400">📧</span>
          </div>

          <div className="relative">
            <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center gap-2">
              <span className="text-lg">🔒</span>
              Password
            </label>
            <input
              type="password"
              placeholder="Create a strong password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-4 pl-12 border-2 border-indigo-200 rounded-2xl focus:ring-4 focus:ring-indigo-300 focus:border-indigo-500 outline-none transition-all duration-200 bg-white/80 backdrop-blur-sm text-lg"
            />
            <span className="absolute left-4 top-12 text-xl text-gray-400">🔒</span>
          </div>

          <button
            onClick={submitData}
            disabled={loading}
            className="w-full bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 disabled:from-gray-400 disabled:to-gray-500 text-white py-4 rounded-2xl shadow-xl transition-all duration-200 hover:scale-105 hover:shadow-2xl disabled:hover:scale-100 disabled:cursor-not-allowed font-bold text-lg flex items-center justify-center gap-3"
          >
            {loading ? (
              <>
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                Creating Account...
              </>
            ) : (
              <>
                <span className="text-xl">🚀</span>
                Create Account
              </>
            )}
          </button>
        </div>

        <div className="text-center mt-8">
          <p className="text-gray-600">
            Already have an account?{" "}
            <button
              onClick={() => navigate("/login")}
              className="text-indigo-600 hover:text-indigo-700 font-semibold hover:underline transition-colors"
            >
              Sign in here
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}

export default Create;