import { Routes, Route } from "react-router-dom";
import Create from "./components/Create";
import Login from "./components/Login";
import AllUser from "./components/AllUser";
import ViewUser from "./components/actions/view";
import Update from "./components/actions/Update";
import Address from "./components/Address";
import ForgotPassword from "./components/ForgetPassword";
import ChangePassword from "./components/ChangePassword";
import RoleLogin from "./components/Role_Based/RoleLogin";
import RoleBased from "./components/Role_Based/RoleBased";
import CreateTask from "./components/Role_Based/permissions/CreateTask";
import Invite from "./components/Role_Based/permissions/Invite";

function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/" element={<Create />} />
      <Route path="/allUser" element={<AllUser />} />
      <Route path="/user/:id" element={<ViewUser />} />
      <Route path="/update/:id" element={<Update />} />
      <Route path="/address/:userId" element={<Address />} />
      <Route path="/forgot-password" element={<ForgotPassword  />} />
      <Route path="/changePassword/:email" element={<ChangePassword  />} />
      <Route path="/roleBased" element={<RoleBased />} />
      <Route path="/roleLogin" element={<RoleLogin />} />
      <Route path="/invite" element={<Invite />}/>
      <Route path="/create" element={<CreateTask />} />
    </Routes>
  );
}
export default App;
