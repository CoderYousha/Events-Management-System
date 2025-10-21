import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import Welcome from "./pages/Welcome";
import Register from "./pages/Register";
import Login from "./pages/Login";
import CreateEvent from "./pages/CreateEvent";
import UserDashboard from "./pages/UserDashboard";
import GovernmentEvents from "./pages/GovernmentEvents";
import IndividualEvents from "./pages/IndividualEvents";
import MyEvents from "./pages/MyEvents";
import Profile from "./pages/Profile";
import EditPassword from "./pages/EditPassword";
import Halls from "./pages/Halls";
import HallDetails from "./pages/HallDetails";
import ForgotPassword from "./pages/ForgotPassword";
import EditForgotPassword from "./pages/EditForgotPassword";
import ServiceProviderDashboard from "./pages/ServiceProviderDashboard";
import MyHalls from "./pages/MyHalls";
import CreateHall from "./pages/CreateHall";
import EditHall from "./pages/EditHall";
import HallOptions from "./pages/HallOptions";
import SetupEventDetails from "./pages/SetupEventDetails";
import Event from "./pages/Event";
import Schedule from "./pages/Schedule";
import AdminDashboard from "./pages/AdminDashboard";
import Users from "./pages/Users";
import AddUser from "./pages/AddUser";
import EditUser from "./pages/EditUser";
import Notifications from "./pages/Notifications";
import AllHalls from "./pages/AllHalls";
import SpecialEvents from "./pages/SpecialEvents";
import FavoriteHalls from "./pages/FavoriteHalls";
import RegularUsers from "./pages/RegularUsers";
import Friends from "./pages/Friends";
import InvitedUsers from "./pages/InvitedUsers";
import InviteUsers from "./pages/InviteUsers";
import Invitations from "./pages/Invitations";
import Posts from "./pages/Posts";
import SupportRequest from "./pages/SupportRequest";
import Support from "./pages/Support";

function App() {
  return (
    <div className='App'>
      <BrowserRouter>
        <Routes>
          <Route path="/welcome" element={<Welcome />} />
          <Route path="/register" element={<Register />} />
          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="/login" element={<Login />} />
          <Route path="/create-event" element={<CreateEvent />} />
          <Route path="/user-dashboard" element={<UserDashboard />} />
          <Route path="/government-events" element={<GovernmentEvents />} />
          <Route path="/individual-events" element={<IndividualEvents />} />
          <Route path="/private-events" element={<SpecialEvents />} />
          <Route path="/my-events" element={<MyEvents />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/edit-password" element={<EditPassword />} />
          <Route path="/halls" element={<Halls />} />
          <Route path="/halls/:id" element={<HallDetails />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/edit-forgot-password" element={<EditForgotPassword />} />
          <Route path="/service-provider-dashboard" element={<ServiceProviderDashboard />} />
          <Route path="/my-halls" element={<MyHalls />} />
          <Route path="/all-halls" element={<AllHalls />} />
          <Route path="/create-hall" element={<CreateHall />} />
          <Route path="/edit-hall/:id" element={<EditHall />} />
          <Route path="/hall-options/:id" element={<HallOptions />} />
          <Route path="/setup-event-details/:id" element={<SetupEventDetails />} />
          <Route path="/events/:id" element={<Event />} />
          <Route path="/schedule/:id" element={<Schedule />} />
          <Route path="/admin-dashboard" element={<AdminDashboard />} />
          <Route path="/users" element={<Users />} />
          <Route path="/users/:id" element={<EditUser />} />
          <Route path="/add-user/:type" element={<AddUser />} />
          <Route path="/notifications" element={<Notifications />} />
          <Route path="/favorite-halls" element={<FavoriteHalls />} />
          <Route path="regular-users" element={<RegularUsers />} />
          <Route path="/friends" element={<Friends />} />
          <Route path="/invited-users/:id" element={<InvitedUsers />} />
          <Route path="/invite-users/:id" element={<InviteUsers />} />
          <Route path="/invitations" element={<Invitations />} />
          <Route path="/posts" element={<Posts />} />
          <Route path="/support-request" element={<SupportRequest />} />
          <Route path="/support" element={<Support />} />
        </Routes>
      </BrowserRouter>
    </div>
  );
}

export default App;