import React, { useEffect, useState } from "react";
import "../styles/default.css";
import "../styles/add_user.css";
import { useNavigate, useParams } from "react-router-dom";
import { Spinner } from "react-bootstrap";
import toast, { Toaster } from "react-hot-toast";

function AddUser() {
     const host = `${process.env.REACT_APP_API_HOST}`;
     const navigate = useNavigate();
     const [waitChecking, setWaitChecking] = useState(true);
     const [firstName, setFirstName] = useState('');
     const [lastName, setLastName] = useState('');
     const [email, setEmail] = useState('');
     const [password, setPassword] = useState('');
     const [confirmPassword, setConfirmPassword] = useState('');
     const param = useParams();
     const [accountType, setAccountType] = useState(param.type);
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
               if (result.data.account_type != 'admin') {
                    navigate(-1);
               } else {
                    setWaitChecking(false);
               }
          } else if (result.status == 502) {
               navigate('/login');
          }

     }

     const CreateUser = async () => {
          setWait(true);

          const formData = new FormData();
          formData.append('first_name', firstName);
          formData.append('last_name', lastName);
          formData.append('email', email);
          formData.append('password', password);
          formData.append('confirm_password', confirmPassword);
          formData.append('account_type', accountType);

          let result = await fetch(host + '/users', {
               method: "POST",
               body: formData,
               headers: {
                    'Accept': 'application/json',
                    'Authorization': 'Bearer ' + localStorage.getItem('token')
               }
          });

          if (result.status == 201) {
               navigate('/users');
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

     useEffect(() => {
          CheckLogin();
     }, []);

     return (
          <section className="add-user-section">
               {
                    waitChecking ?
                         <div className="spinner-container">
                              <Spinner animation="border" className="spinner" />
                         </div>
                         :
                         <>
                              <form>
                                   <div className="login">Create an account for service provider</div>
                                   <div className="inputs-container">
                                        <div className="container">
                                             <div className="input-title">First Name</div>
                                             <input onChange={(e) => setFirstName(e.target.value)} type="text" placeholder="John" />
                                        </div>
                                        <div className="container">
                                             <div className="input-title">Last Name</div>
                                             <input onChange={(e) => setLastName(e.target.value)} type="text" placeholder="Smith" />
                                        </div>
                                   </div>
                                   <div className="inputs-container">
                                        <div className="container">
                                             <div className="input-title">Email</div>
                                             <input onChange={(e) => setEmail(e.target.value)} type="text" placeholder="your@gmail.com" />
                                        </div>
                                   </div>
                                   <div className="inputs-container">
                                        <div className="container">
                                             <div className="input-title">Password</div>
                                             <input onChange={(e) => setPassword(e.target.value)} type="password" placeholder="Your password" />
                                        </div>
                                        <div className="container">
                                             <div className="input-title">Confirm Password</div>
                                             <input onChange={(e) => setConfirmPassword(e.target.value)} type="password" placeholder="Confirm password" />
                                        </div>
                                   </div>
                                   <button onClick={() => CreateUser()} className="create-btn" type="button">
                                        {
                                             wait ?
                                                  <Spinner animation="border" variant="light" />
                                                  :
                                                  <>Create</>
                                        }
                                   </button>
                              </form>
                              <div className="btn-container">
                                   <a onClick={() => navigate(-1)}>Back</a>
                              </div>
                         </>
               }
               <Toaster />
          </section>
     );
}

export default AddUser;