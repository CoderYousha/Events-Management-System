import React, { useEffect, useState } from "react";
import "../styles/default.css";
import "../styles/edit_password.css";
import { useNavigate } from "react-router-dom";
import toast, { Toaster } from "react-hot-toast";
import { Spinner } from "react-bootstrap";

function EditPassword() {
     const host = `${process.env.REACT_APP_API_HOST}`;
     const navigate = useNavigate();
     const [waitChecking, setWaitChecking] = useState(true);
     const [password, setPassword] = useState('');
     const [newPassword, setNewPassword] = useState('');
     const [confirmNewPassword, setConfirmNewPassword] = useState('');
     const [wait, setWait] = useState(false);

     const CheckLogin = async () => {
          let result = await fetch(host + '/profile', {
               method: "GET",
               headers: {
                    "Authorization": "Bearer " + localStorage.getItem("token")
               }
          });

          if (result.status == 200) {
               result = await result.json();
                    setWaitChecking(false);
          } else if (result.status == 502) {
               navigate('/login');
          }
     }

     useEffect(() => {
          CheckLogin();
     }, []);

     const UpdatePassword = async () => {
          setWait(true);

          const formData = new FormData();
          formData.append('password', password);
          formData.append('new_password', newPassword);
          formData.append('confirm_new_password', confirmNewPassword);

          let result = await fetch(host + '/edit-password', {
               method: 'POST',
               body: formData,
               headers: {
                    'Authorization': 'Bearer ' + localStorage.getItem('token'),
                    'Accept': 'application/json'
               }
          });

          if (result.status == 200) {
               result = await result.json();
               document.getElementById('password').value = null;
               document.getElementById('new-password').value = null;
               document.getElementById('confirm-new-password').value = null;
               setPassword('');
               setNewPassword('');
               setConfirmNewPassword('');

               toast.success(result.success);
          } else if (result.status == 422) {
               result = await result.json();
               if (result.errors?.password) {
                    toast.error(result.errors.password)
               } else if (result.errors?.new_password) {
                    toast.error(result.errors.new_password);
               } else if (result.errors?.confirm_new_password) {
                    toast.error(result.errors?.confirm_new_password);
               } else if (result.error) {
                    toast.error(result.error);
               }
          }

          setWait(false);
     }

     return (
          <section className="edit-password-section">
               {
                    waitChecking ?
                         <div className="spinner-container">
                              <Spinner animation="border" className="spinner" />
                         </div>
                         :
                         <>
                              <h1 className="title">Edit Password</h1>
                              <form>
                                   <div className="input-title">Password</div>
                                   <input id="password" onChange={(e) => setPassword(e.target.value)} type="password" placeholder="Enter your old password" />
                                   <div className="input-title">New Password</div>
                                   <input id="new-password" onChange={(e) => setNewPassword(e.target.value)} type="password" placeholder="Enter your new password" />
                                   <div className="input-title">Confirm Password</div>
                                   <input id="confirm-new-password" onChange={(e) => setConfirmNewPassword(e.target.value)} type="password" placeholder="Confirm your new password" />
                                   <button type="button" onClick={() => UpdatePassword()}>
                                        {
                                             wait ?
                                                  <Spinner animation="border" variant="light" />
                                                  :
                                                  <>Edit</>
                                        }
                                   </button>
                              </form>
                              <div className="back-btn">
                                   <div onClick={() => navigate('/profile')}>Back</div>
                              </div>

                         </>
               }
               <Toaster />
          </section>
     );
}

export default EditPassword;