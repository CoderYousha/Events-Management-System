import React, { useEffect, useState } from "react";
import "../styles/default.css";
import "../styles/user_dashboard.css";
import Navbar from "../components/Navbar";
import Wing from "../background/wing.png";
import { useNavigate } from "react-router-dom";
import { Spinner } from "react-bootstrap";

function UserDashboard() {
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
               if (result.data.account_type != 'regular_user') {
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
          <section className="user-dashboard-section">

               <Navbar />
               {
                    waitChecking ?
                         <div className="spinner-container2">
                              <Spinner className="spinner" animation="border" />
                         </div>
                         :
                         <>
                              <div className="starting-div">
                                   <h1 className="title">Welcome to our website Username</h1>
                                   <div className="sub-title">You can create your own event with simple steps.</div>
                                   <img src={Wing} />
                              </div>
                              <div className="container">
                                   <h1 className="title">Create Event</h1>
                                   <div className="sub-title">Create your event and set its details</div>
                                   <button className="btn" onClick={() => navigate('/create-event')}>Create Event</button>
                              </div>
                              <div className="container">
                                   <h1 className="title">Edit Profile</h1>
                                   <div className="sub-title">You can edit your account information</div>
                                   <button className="btn" onClick={() => navigate('/profile')}>Edit Profile</button>
                              </div>
                         </>

               }
          </section>
     );
}

export default UserDashboard;