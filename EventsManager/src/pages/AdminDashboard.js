import React, { useEffect, useState } from "react";
import "../styles/default.css";
import "../styles/admin_dashboard.css";
import AdminNavbar from "../components/AdminNavbar";
import { useNavigate } from "react-router-dom";
import { Spinner } from "react-bootstrap";

function AdminDashboard() {
     const host = `${process.env.REACT_APP_API_HOST}`;
     const navigate = useNavigate();
     const [waitChecking, setWaitChecking] = useState(true);

     const CheckLogin = async () => {

          let result = await fetch(host + '/profile', {
               method: "GET",
               headers: {
                    "Authorization": "Bearer " + localStorage.getItem("token")
               }
          });

          if (result.status == 200) {
               result = await result.json();
               if (result.data.account_type != 'admin') {
                    navigate(-1);
               } else {
                    setWaitChecking(false);
               }
          } else if (result.status == 502) {
               navigate('/login');
          }
     }

     useEffect(() => {
          CheckLogin();
     }, []);

     return (
          <section className="admin-dashboard-section">
               <AdminNavbar />
               {
                    waitChecking ?
                         <div className="spinner-container2">
                              <Spinner className="spinner" animation="border" />
                         </div>
                         :
                         <>
                              <div className="starting-div">
                                   <h1 className="title">Welcome Admin to your dashboard</h1>
                                   <div className="sub-title">You can control your website by dashboard.</div>
                              </div>
                              <div className="container">
                                   <h1 className="title">Edit Profile</h1>
                                   <div className="sub-title">You can edit your account information</div>
                                   <button className="btn" onClick={() => navigate('/profile')}>Edit Profile</button>
                              </div>
                              <div className="container">
                                   <h1 className="title">Add Regular User</h1>
                                   <div className="sub-title">Add a new user to your website</div>
                                   <button className="btn" onClick={() => navigate('/add-user/regular_user')}>Add User</button>
                              </div>
                              <div className="container">
                                   <h1 className="title">Add Service Provider</h1>
                                   <div className="sub-title">Add a new service provider to your website</div>
                                   <button className="btn" onClick={() => navigate('/add-user/service_provider')}>Add User</button>
                              </div>
                         </>
               }
          </section>
     );
}

export default AdminDashboard;