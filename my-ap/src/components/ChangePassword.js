import { useState } from "react";
import { useNavigate } from "react-router-dom";

const ChangePassword = () => {

    const email = window.location.pathname.split("/").pop();
    const navigate = useNavigate();

    const [pass,setPass] = useState("");

    const checkPassword = async () => {

        try{
            const response = await fetch("http://127.0.0.1:8000/changePassword",{
                method:"POST",
                headers:{
                    "Content-Type":"application/json"
                },
                body:JSON.stringify({
                    email:email,
                    password:pass
                })
            });

            const data = await response.json();

            if(response.ok){
                navigate("/login");
            }else{
                alert(data.detail);
            }

        }catch(error){
            console.error(error);
        }
    }

    return(

        <div className="flex justify-center items-center h-screen bg-gray-100">

            <div className="bg-white p-8 rounded shadow-md w-80">

                <h2 className="text-xl font-bold mb-4 text-center">
                    Change Password
                </h2>

                <input
                    type="password"
                    placeholder="Enter New Password"
                    className="border p-2 w-full mb-4"
                    onChange={(e)=>setPass(e.target.value)}
                />

                <button
                    className="bg-blue-500 text-white w-full p-2 rounded"
                    onClick={checkPassword}
                >
                    Change Password
                </button>

            </div>

        </div>
    );
}

export default ChangePassword;