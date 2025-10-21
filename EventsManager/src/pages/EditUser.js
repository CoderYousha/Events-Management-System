import React, { useEffect, useRef, useState } from "react";
import "../styles/default.css";
import "../styles/edit_user.css";
import { useNavigate, useParams } from "react-router-dom";
import toast, { Toaster } from "react-hot-toast";
import { Spinner } from "react-bootstrap";

function EditUser() {
     const host = `${process.env.REACT_APP_API_HOST}`;
     const navigate = useNavigate();
     const [waitChecking, setWaitChecking] = useState(true);
     const [user, setUser] = useState({});
     const [waitGetting, setWaitGetting] = useState(false);
     const [wait, setWait] = useState(false);
     const param = useParams();
     const firstNameRef = useRef(null);
     const lastNameRef = useRef(null);
     const emailRef = useRef(null);
     const passwordRef = useRef(null);
     const confirmPasswordRef = useRef(null);
     const [waitActivation, setWaitActivation] = useState(false);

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
                    GetUser();
                    setWaitChecking(false);
               }
          } else if (result.status == 502) {
               navigate('/login');
          }
          setWaitGetting(false);
     }

     const GetUser = async () => {
          let result = await fetch(host + '/users/' + param.id, {
               method: "GET",
               headers: {
                    'Authorization': 'Bearer ' + localStorage.getItem('token')
               }
          });

          if (result.status == 200) {
               result = await result.json();

               setUser(result.data);
          }
     }

     const UpdateUser = async () => {
          setWait(true);

          const formData = new FormData();
          formData.append('first_name', firstNameRef.current.value);
          formData.append('last_name', lastNameRef.current.value);
          formData.append('email', emailRef.current.value);
          formData.append('password', passwordRef.current.value);
          formData.append('confirm_password', confirmPasswordRef.current.value);

          let result = await fetch(host + '/users/' + param.id, {
               method: "POST",
               body: formData,
               headers: {
                    'Accept': 'application/json',
                    'Authorization': 'Bearer ' + localStorage.getItem('token')
               }
          });

          if (result.status == 200) {
               result = await result.json();
               document.getElementById('password-input').value = null;
               document.getElementById('confirm-password-input').value = null;
               toast.success(result.success);
          } else if (result.status == 422) {
               result = await result.json();

               if (result.errors?.first_name) {
                    toast.error(result.errors.first_name);
               } else if (result.errors?.last_name) {
                    toast.error(result.errors.last_name);
               } else if (result.errors?.email) {
                    toast.error(result.errors.email);
               } else if (result.errors?.password) {
                    toast.error(result.errors.password);
               } else if (result.errors?.confirm_password) {
                    toast.error(result.errors.confirm_password);
               } else if (result.error) {
                    toast.error(result.error);
               }
          }

          setWait(false);
     }

     const UserActivation = async () => {
          setWaitActivation(true);
          let result = await fetch(host + "/users/set-status/" + user.id, {
               method: "POST",
               headers: {
                    'Authorization': "Bearer " + localStorage.getItem('token')
               }
          });

          if (result.status == 200) {
               await GetUser();
               result = await result.json();
               toast.success(result.success);
          }
          setWaitActivation(false);
     }

     useEffect(() => {
          CheckLogin();
     }, []);

     return (
          <section className="edit-user-section">
               {
                    waitChecking || waitGetting ?
                         <div className="spinner-container">
                              <Spinner className="spinner" animation="border" />
                         </div>
                         :
                         <>
                              <form>
                                   <div className="login">Edit {user.first_name} account</div>
                                   <div className="inputs-container">
                                        <div className="container">
                                             <div className="input-title">First Name</div>
                                             <input ref={firstNameRef} defaultValue={user.first_name} type="text" placeholder="John" />
                                        </div>
                                        <div className="container">
                                             <div className="input-title">Last Name</div>
                                             <input ref={lastNameRef} defaultValue={user.last_name} type="text" placeholder="Smith" />
                                        </div>
                                   </div>
                                   <div className="inputs-container">
                                        <div className="container">
                                             <div className="input-title">Email</div>
                                             <input ref={emailRef} defaultValue={user.email} type="text" placeholder="your@gmail.com" />
                                        </div>
                                   </div>
                                   <div className="inputs-container">
                                        <div className="container">
                                             <div className="input-title">Password</div>
                                             <input ref={passwordRef} id="password-input" type="password" placeholder="Your password" />
                                        </div>
                                        <div className="container">
                                             <div className="input-title">Confirm Password</div>
                                             <input ref={confirmPasswordRef} id="confirm-password-input" type="password" placeholder="Confirm password" />
                                        </div>
                                   </div>
                                   <button className="activate-btn" type="button" onClick={() => UserActivation()}>
                                        {
                                             waitActivation ?
                                                  <Spinner animation="border" variant="light" />
                                                  :
                                                  user.status ?
                                                       <>Deactivate</>
                                                       :
                                                       <>Activate</>
                                        }
                                   </button>
                                   <button className="edit-btn" type="button" onClick={() => UpdateUser()}>
                                        {
                                             wait ?
                                                  <Spinner animation="border" variant="light" />
                                                  :
                                                  <>Edit</>
                                        }
                                   </button>
                              </form>
                              <div className="btn-container">
                                   <a onClick={() => navigate('/users')}>Back</a>
                              </div>
                         </>
               }

               <Toaster />
          </section>
     );
}

export default EditUser;