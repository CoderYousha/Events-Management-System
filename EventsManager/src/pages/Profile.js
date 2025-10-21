import React, { useEffect, useRef, useState } from "react";
import "../styles/default.css";
import "../styles/profile.css";
import { useNavigate } from "react-router-dom";
import { Spinner } from "react-bootstrap";
import toast, { Toaster } from "react-hot-toast";

function Profile() {
     const host = `${process.env.REACT_APP_API_HOST}`;
     const navigate = useNavigate();
     const [profile, setProfile] = useState({});
     const [waitChecking, setWaitChecking] = useState(true);
     const [wait, setWait] = useState(false);
     const firstName = useRef(null);
     const lastName = useRef(null);

     const GetProfile = async () => {
          let result = await fetch(host + '/profile', {
               method: 'GET',
               headers: {
                    'Authorization': 'Bearer ' + localStorage.getItem('token')
               }
          });

          if (result.status == 200) {
               result = await result.json();
               setProfile(result.data);
               setWaitChecking(false);
          } else if (result.status == 502) {
               navigate('/login');
          }
     }

     useEffect(() => {
          GetProfile();
     }, []);

     const UpdateProfile = async () => {
          setWait(true);

          const formData = new FormData();
          formData.append('first_name', firstName.current.value);
          formData.append('last_name', lastName.current.value);

          let result = await fetch(host + '/profile', {
               method: "POST",
               body: formData,
               headers: {
                    'Authorization': 'Bearer ' + localStorage.getItem('token'),
                    'Accept': 'application/json'
               }
          });

          if (result.status == 200) {
               result = await result.json();
               toast.success(result.success);
          } else if (result.status == 422) {
               result = await result.json();
               if (result.errors?.first_name) {
                    toast.error(result.errors.first_name);
               } else if (result.errors?.last_name) {
                    toast.error(result.errors.last_name);
               }
          }

          setWait(false);
     }

     const Back = () => {
          if (profile.account_type == 'regular_user') {
               navigate('/user-dashboard');
          } else if (profile.account_type == 'service_provider') {
               navigate('/service-provider-dashboard');
          } else if (profile.account_type == 'admin') {
               navigate('/admin-dashboard');
          }
     }

     return (
          <section className="profile-section">
               {
                    waitChecking ?
                         <div className="spinner-container">
                              <Spinner className="spinner" animation="border" />
                         </div>
                         :
                         <>
                              <h1 className="title">{profile.first_name + " " + profile.last_name} Profile</h1>
                              <form>
                                   <div className="inputs-container">
                                        <div className="container">
                                             <div className="input-title">First Name</div>
                                             <input ref={firstName} type="text" placeholder="John" defaultValue={profile.first_name} />
                                        </div>
                                        <div className="container">
                                             <div className="input-title">Last Name</div>
                                             <input ref={lastName} type="text" placeholder="Smith" defaultValue={profile.last_name} />
                                        </div>
                                   </div>
                                   <div className="inputs-container">
                                        <div className="container">
                                             <div className="input-title">Email</div>
                                             <input value={profile.email} type="text" placeholder="your@gmail.com" readOnly />
                                        </div>
                                   </div>
                                   <button onClick={() => UpdateProfile()} type="button" className="register-btn">
                                        {
                                             wait ?
                                                  <Spinner animation="border" variant="light" />
                                                  :
                                                  <>Save Changes</>
                                        }
                                   </button>
                                   <div className="edit-password-btn">
                                        <div onClick={() => navigate('/edit-password')}>Edit Your Password</div>
                                   </div>
                                   <div className="edit-password-btn">
                                        <div onClick={() => Back()}>Back</div>
                                   </div>
                              </form>
                         </>
               }
               <Toaster />
          </section>
     );
}

export default Profile;