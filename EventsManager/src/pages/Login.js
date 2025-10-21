import React, { useEffect, useState } from "react";
import '../styles/default.css';
import '../styles/login.css';
import { Spinner } from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import toast, { Toaster } from "react-hot-toast";

function Login() {
     const host = `${process.env.REACT_APP_API_HOST}`;
     const [email, setEmail] = useState("");
     const [password, setPassword] = useState("");
     const [wait, setWait] = useState(false);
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
               if (result.data.account_type == 'regular_user') {
                    navigate('/user-dashboard');
               } else if (result.data.account_type == 'service_provider') {
                    navigate('/service-provider-dashboard');
               } else if (result.data.account_type == 'admin') {
                    navigate('/admin-dashboard');
               }
          }
          setWaitChecking(false);
     }

     const Loging = async () => {
          setWait(true);

          const formData = new FormData();
          formData.append('email', email);
          formData.append('password', password);
          let result = await fetch(host + '/login', {
               method: 'POST',
               body: formData,
               headers: {
                    'Accept': 'application/json'
               }
          });

          if (result.status == 200) {
               result = await result.json();
               localStorage.setItem('token', result.data);
               let user = await fetch(host + '/profile', {
                    method: "GET",
                    headers: {
                         'Authorization': "Bearer " + result.data
                    }
               });
               user = await user.json();
               localStorage.setItem('account_type', user.data.account_type);
               if (user.data.account_type == 'regular_user') {
                    navigate('/user-dashboard');
               } else if (user.data.account_type == 'service_provider') {
                    navigate('/service-provider-dashboard');
               } else if (user.data.account_type == 'admin') {
                    navigate('/admin-dashboard');
               }
          } else if (result.status == 422) {
               result = await result.json();
               if (result.errors?.email) {
                    toast.error(result.errors.email);
               } else if (result.errors?.password) {
                    toast.error(result.errors.password);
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
          <section className="login-section">
               {
                    waitChecking ?
                         <div className="spinner-container">
                              <Spinner animation="border" className="spinner" />
                         </div>
                         :
                         <>
                              <h1>Events</h1>
                              <h2>Welcome back</h2>
                              <div className="register">Don't have an account? <span onClick={() => navigate('/register')}>Sign up</span></div>
                              <form>
                                   <div className="input-title">Email</div>
                                   <input onChange={(e) => setEmail(e.target.value)} type="text" placeholder="hello@gmail.com" />
                                   <div className="input-title">Password</div>
                                   <input onChange={(e) => setPassword(e.target.value)} type="password" placeholder="Your password" />
                                   <div className="forget-password" onClick={() => navigate('/forgot-password')}>Forgot password?</div>
                                   <button onClick={() => Loging()} className="login-btn" type="button">
                                        {
                                             wait ?
                                                  <Spinner animation="border" variant="light" />
                                                  :
                                                  <>Login</>
                                        }
                                   </button>
                              </form>
                         </>
               }
               <Toaster />
          </section>
     );
}

export default Login;