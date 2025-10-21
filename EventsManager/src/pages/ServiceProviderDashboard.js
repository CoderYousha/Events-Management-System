import React, { useEffect, useState } from "react";
import "../styles/default.css";
import "../styles/service_provider_dashboard.css";
import ServiceProviderNavbar from "../components/ServiceProviderNavbar";
import Wing from "../background/wing.png";
import { useNavigate } from "react-router-dom";
import { Spinner } from "react-bootstrap";

function ServiceProviderDashboard() {
     const host = `${process.env.REACT_APP_API_HOST}`;
     const navigate = useNavigate();
     const [waitChecking, setWaitChecking] = useState(true);
     const [profile, setProfile] = useState({});

     const CheckLogin = async () => {

          let result = await fetch(host + '/profile', {
               method: "GET",
               headers: {
                    "Authorization": "Bearer " + localStorage.getItem("token")
               }
          });


          if (result.status == 200) {
               result = await result.json();
               if (result.data.account_type != 'service_provider') {
                    navigate(-1);
               } else {
                    setProfile(result.data);
                    setWaitChecking(false);
               }
          } else if (result.status == 502) {
               navigate('/login');
          }

     }

     useEffect(() => {
          CheckLogin();
     },[]);
     return (
          <section className="service-provider-dashboard-section">
               <ServiceProviderNavbar />
               {
                    waitChecking ?
                         <div className="spinner-container2">
                              <Spinner className="spinner" animation="border" />
                         </div>
                         :
                         <>
                              <div className="starting-div">
                                   <h1 className="title">Welcome to our website {profile.first_name + ' ' + profile.last_name}</h1>
                                   <div className="sub-title">You can create your own event halls with simple steps.</div>
                                   <img src={Wing} />
                              </div>
                              <div className="container">
                                   <h1 className="title">Create Hall</h1>
                                   <div className="sub-title">Create your event hall and set its details</div>
                                   <button className="btn" onClick={()=>navigate('/create-hall')}>Create Hall</button>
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

export default ServiceProviderDashboard;