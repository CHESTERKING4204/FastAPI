import { useState, useRef } from "react";
import {useNavigate} from "react-router-dom";

function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [otp, setOtp] = useState(["", "", "", ""]);

  const inputRefs = useRef([]);
    const navigate = useNavigate();
  const getOTP = async () => {
    try {
      const response = await fetch("http://127.0.0.1:8000/forgot-password", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email }),
      });

      const data = await response.json();

      if (response.ok) {
        console.log("OTP sent successfully");
        setOtpSent(true);
      } else {
        console.error("Failed to send OTP:", data.detail);
      }
    } catch (error) {
      console.log("Error in sending OTP");
    }
  };

  const handleOtpChange = (value, index) => {
    if (!/^[0-9]?$/.test(value)) return;

    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);

    if (value && index < 3) {
      inputRefs.current[index + 1].focus();
    }
  };

  const handleKeyDown = (e, index) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      inputRefs.current[index - 1].focus();
    }
  };

  const CheckOTP = async () => {
    const finalOtp = otp.join("");

    try {
      const response = await fetch("http://127.0.0.1:8000/verify-otp", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: email,
          otp: finalOtp,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        navigate(`/changePassword/${email}`);
        console.log(data);
      } else {
        alert(data.detail);
      }
    } catch (error) {
      console.log("Error verifying OTP");
    }
  };

  return (
    <div className="flex flex-col items-center gap-4 mt-20">
      <h2 className="text-xl font-bold">Forgot Password</h2>

      <input
        className="border p-2 w-64"
        type="email"
        placeholder="Enter Email"
        onChange={(e) => setEmail(e.target.value)}
      />

      <button
        className="bg-blue-500 text-white px-4 py-2 rounded"
        onClick={getOTP}
      >
        Send OTP
      </button>

      {otpSent && (
        <div className="flex flex-col items-center gap-3">
          <p>Enter the 4 digit OTP</p>

          <div className="flex gap-2">
            {otp.map((digit, index) => (
              <input
                key={index}
                ref={(el) => (inputRefs.current[index] = el)}
                type="text"
                maxLength="1"
                className="border w-10 h-10 text-center text-lg"
                value={digit}
                onChange={(e) => handleOtpChange(e.target.value, index)}
                onKeyDown={(e) => handleKeyDown(e, index)}
              />
            ))}
          </div>

          <button
            className="bg-green-500 text-white px-4 py-2 rounded"
            onClick={CheckOTP}
          >
            Verify OTP
          </button>
        </div>
      )}
    </div>
  );
}

export default ForgotPassword;
