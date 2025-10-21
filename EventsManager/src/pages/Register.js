import React, { useEffect, useState } from "react";
import '../styles/default.css';
import '../styles/register.css';
import { Alert, Spinner } from "react-bootstrap";
import 'bootstrap/dist/css/bootstrap.min.css';
import { useNavigate } from "react-router-dom";
import toast, { Toaster } from "react-hot-toast";
import VerificationInput from "react-verification-input";

function Register() {
     const host = `${process.env.REACT_APP_API_HOST}`;
     const [firstName, setFirstName] = useState("");
     const [lastName, setLastName] = useState("");
     const [email, setEmail] = useState("");
     const [password, setPassword] = useState("");
     const [confirmPassword, setConfirmPassword] = useState("");
     const [accountType, setAccountType] = useState("");
     const [wait, setWait] = useState(false);
     const [waitCheck, setWaitCheck] = useState(false);
     const [waitResend, setWaitResend] = useState(false);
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

     function SelectAccountType(accountType) {
          var account_type = document.getElementById("account-type");
          var form = document.getElementById("form");

          setAccountType(accountType);
          account_type.style.display = 'none';
          form.style.display = 'block';
     }

     function CloseVerifyEmail() {
          document.getElementById("verify-email").style.display = 'none';
     }

     const Registeration = async () => {
          setWait(true);
          const formData = new FormData();
          formData.append('first_name', firstName);
          formData.append('last_name', lastName);
          formData.append('email', email);
          formData.append('password', password);
          formData.append('confirm_password', confirmPassword);
          formData.append('account_type', accountType);

          let result = await fetch(host + '/register', {
               method: "POST",
               body: formData,
               headers: {
                    'Accept': 'application/json'
               }
          });

          if (result.status == 201) {
               document.getElementById("verify-email").style.display = 'block';
               result = await result.json();
               sessionStorage.setItem("verify-token", result.data);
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

     const VerifyEmail = async (code) => {
          setWaitCheck(true);
          const formData = new FormData();
          formData.append('code', code);

          let result = await fetch(host + '/check-register', {
               method: "POST",
               body: formData,
               headers: {
                    'Authorization': "Bearer " + sessionStorage.getItem('verify-token'),
                    'Accept': 'application/json'
               }
          });

          if (result.status == 201) {
               result = await result.json();
               localStorage.setItem('token', result.data);
               sessionStorage.removeItem("verify-token");
               let user = await fetch(host + '/profile', {
                    method: "GET",
                    headers: {
                         'Authorization': "Bearer " + result.data
                    }
               });
               user = await user.json();
               if (user.data.account_type == 'regular_user') {
                    navigate('/user-dashboard');
               } else if (user.data.account_type == 'service_provider') {
                    navigate('/service-provider-dashboard');
               } else if (user.data.account_type == 'admin') {
                    navigate('/admin-dashboard');
               }
          } else if (result.status == 422) {
               result = await result.json();

               if (result.errors?.code) {
                    toast.error(result.errors.code);
               } else if (result.error) {
                    toast.error(result.error);
               }
          }

          setWaitCheck(false);
     }

     const ResendCode = async () => {
          setWaitResend(true);
          let result = await fetch(host + '/resend-code', {
               method: 'POST',
               headers: {
                    'Authorization': "Bearer " + sessionStorage.getItem("verify-token"),
               }
          });

          if (result.status == 200) {
               result = await result.json();
               toast.success(result.success);
          }

          setWaitResend(false);
     }

     useEffect(() => {
          CheckLogin();
     }, []);

     return (
          <section className="register-section">
               {
                    waitChecking ?
                         <div className="spinner-container">
                              <Spinner className="spinner" animation="border" />
                         </div>
                         :
                         <>
                              <h1>Events</h1>
                              <h2>Welcome to Events</h2>
                              <form id="form">
                                   <div className="login">Create an account or <span onClick={() => navigate('/login')}>Log in</span> to get started</div>
                                   <div className="inputs-container">
                                        <div className="container">
                                             <div className="input-title">First Name</div>
                                             <input type="text" placeholder="John" onChange={(e) => setFirstName(e.target.value)} />
                                        </div>
                                        <div className="container">
                                             <div className="input-title">Last Name</div>
                                             <input type="text" placeholder="Smith" onChange={(e) => setLastName(e.target.value)} />
                                        </div>
                                   </div>
                                   <div className="inputs-container">
                                        <div className="container">
                                             <div className="input-title">Email</div>
                                             <input type="text" placeholder="your@gmail.com" onChange={(e) => setEmail(e.target.value)} />
                                        </div>
                                   </div>
                                   <div className="inputs-container">
                                        <div className="container">
                                             <div className="input-title">Password</div>
                                             <input type="password" placeholder="Your password" onChange={(e) => setPassword(e.target.value)} />
                                        </div>
                                        <div className="container">
                                             <div className="input-title">Confirm Password</div>
                                             <input type="password" placeholder="Confirm password" onChange={(e) => setConfirmPassword(e.target.value)} />
                                        </div>
                                   </div>
                                   <button type="button" onClick={() => Registeration()} className="register-btn">
                                        {
                                             wait ?
                                                  <Spinner animation="border" variant="light" />
                                                  :
                                                  <>Register</>

                                        }
                                   </button>
                              </form>
                              <div id="account-type" className="account-type">
                                   <div className="card" onClick={() => SelectAccountType("regular_user")}>
                                        <svg height="800px" width="800px" version="1.1" id="_x32_"
                                             viewBox="0 0 512 512">
                                             <g>
                                                  <path class="st0" d="M159.131,169.721c5.635,58.338,43.367,96.867,96.871,96.867c53.502,0,91.23-38.53,96.867-96.867l7.988-63.029
		C365.812,44.768,315.281,0,256.002,0c-59.281,0-109.812,44.768-104.86,106.692L159.131,169.721z"/>
                                                  <path class="st0" d="M463.213,422.569l-3.824-24.35c-3.203-20.417-16.035-38.042-34.475-47.361l-80.473-40.693
		c-2.519-1.274-4.57-3.194-6.289-5.338c-23.297,24.632-51.6,39.12-82.15,39.12c-30.549,0-58.856-14.488-82.152-39.12
		c-1.719,2.144-3.77,4.064-6.289,5.338l-80.472,40.693c-18.442,9.319-31.272,26.944-34.475,47.361l-3.826,24.35
		c-1.363,8.692,0.436,21.448,8.222,27.825C67.42,458.907,105.875,512,256.002,512c150.125,0,188.578-53.093,198.988-61.606
		C462.779,444.017,464.576,431.261,463.213,422.569z"/>
                                             </g>
                                        </svg>
                                        <span>Regular User</span>
                                   </div>
                                   <div className="card" onClick={() => SelectAccountType("service_provider")}>
                                        <svg width="800px" height="800px" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                             <path fill-rule="evenodd" clip-rule="evenodd" d="M11.0175 19C10.6601 19 10.3552 18.7347 10.297 18.373C10.2434 18.0804 10.038 17.8413 9.76171 17.75C9.53658 17.6707 9.31645 17.5772 9.10261 17.47C8.84815 17.3365 8.54289 17.3565 8.30701 17.522C8.02156 17.7325 7.62943 17.6999 7.38076 17.445L6.41356 16.453C6.15326 16.186 6.11944 15.7651 6.33361 15.458C6.49878 15.2105 6.52257 14.8914 6.39601 14.621C6.31262 14.4332 6.23906 14.2409 6.17566 14.045C6.08485 13.7363 5.8342 13.5051 5.52533 13.445C5.15287 13.384 4.8779 13.0559 4.87501 12.669V11.428C4.87303 10.9821 5.18705 10.6007 5.61601 10.528C5.94143 10.4645 6.21316 10.2359 6.33751 9.921C6.37456 9.83233 6.41356 9.74433 6.45451 9.657C6.61989 9.33044 6.59705 8.93711 6.39503 8.633C6.1424 8.27288 6.18119 7.77809 6.48668 7.464L7.19746 6.735C7.54802 6.37532 8.1009 6.32877 8.50396 6.625L8.52638 6.641C8.82735 6.84876 9.21033 6.88639 9.54428 6.741C9.90155 6.60911 10.1649 6.29424 10.2375 5.912L10.2473 5.878C10.3275 5.37197 10.7536 5.00021 11.2535 5H12.1115C12.6248 4.99976 13.0629 5.38057 13.1469 5.9L13.1625 5.97C13.2314 6.33617 13.4811 6.63922 13.8216 6.77C14.1498 6.91447 14.5272 6.87674 14.822 6.67L14.8707 6.634C15.2842 6.32834 15.8528 6.37535 16.2133 6.745L16.8675 7.417C17.1954 7.75516 17.2366 8.28693 16.965 8.674C16.7522 8.99752 16.7251 9.41325 16.8938 9.763L16.9358 9.863C17.0724 10.2045 17.3681 10.452 17.7216 10.521C18.1837 10.5983 18.5235 11.0069 18.525 11.487V12.6C18.5249 13.0234 18.2263 13.3846 17.8191 13.454C17.4842 13.5199 17.2114 13.7686 17.1083 14.102C17.0628 14.2353 17.0121 14.3687 16.9562 14.502C16.8261 14.795 16.855 15.1364 17.0323 15.402C17.2662 15.7358 17.2299 16.1943 16.9465 16.485L16.0388 17.417C15.7792 17.6832 15.3698 17.7175 15.0716 17.498C14.8226 17.3235 14.5001 17.3043 14.2331 17.448C14.0428 17.5447 13.8475 17.6305 13.6481 17.705C13.3692 17.8037 13.1636 18.0485 13.1099 18.346C13.053 18.7203 12.7401 18.9972 12.3708 19H11.0175Z" stroke="#000000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />
                                             <path fill-rule="evenodd" clip-rule="evenodd" d="M13.9747 12C13.9747 13.2885 12.9563 14.333 11.7 14.333C10.4437 14.333 9.42533 13.2885 9.42533 12C9.42533 10.7115 10.4437 9.66699 11.7 9.66699C12.9563 9.66699 13.9747 10.7115 13.9747 12Z" stroke="#000000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />
                                        </svg>
                                        <span>Service Provider</span>
                                   </div>
                              </div>
                              <div className="verify-email" id="verify-email">
                                   <h1>Verify Your Account</h1>
                                   <div className="input-title">We sent verification code to your email address</div>

                                   <VerificationInput classNames="verification-input" placeholder="0" autoFocus="true" length={6} validChars="0-9" onComplete={VerifyEmail} />

                                   <div className="btn-container">
                                        <a onClick={() => ResendCode()}>
                                             {
                                                  waitResend ?
                                                       <Spinner animation="border" variant="dark" />
                                                       :
                                                       (
                                                            <>Resend Verification Code</>
                                                       )
                                             }
                                        </a>
                                        <a onClick={() => CloseVerifyEmail()}>Back</a>
                                   </div>
                              </div>
                         </>
               }
               <Toaster />
          </section>
     );
}

export default Register;