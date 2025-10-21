import React, { useState } from "react";
import "../styles/default.css";
import "../styles/forgot_password.css";
import { Alert, Spinner } from "react-bootstrap";
import toast, { Toaster } from "react-hot-toast";
import { useNavigate } from "react-router-dom";
import VerificationInput from "react-verification-input";

function ForgotPassword() {
     const host = `${process.env.REACT_APP_API_HOST}`;
     const [email, setEmail] = useState("");
     // const [code, setCode] = useState("");
     const [waitSending, setWaitSending] = useState(false);
     const [waitVerifying, setWaitVerifying] = useState(false);
     const [waitResend, setWaitResend] = useState(false);
     const navigate = useNavigate();

     function Back() {
          document.getElementById('email-container').style.display = 'block';
          document.getElementById('code-container').style.display = 'none';
     }

     const SendEmail = async () => {
          setWaitSending(true);

          const formData = new FormData();
          formData.append('email', email);

          let result = await fetch(host + '/forgot-password', {
               method: "POST",
               body: formData,
               headers: {
                    'Accept': 'application/json'
               }
          });

          if (result.status == 201) {
               result = await result.json();
               sessionStorage.setItem("verify-token", result.data);
               document.getElementById('email-container').style.display = 'none';
               document.getElementById('code-container').style.display = 'block';
          } else if (result.status == 422) {
               result = await result.json();
               if (result.errors?.email) {
                    toast.error(result.errors.email);
               }
          }

          setWaitSending(false);
     }

     const CheckVerification = async (code) => {
          setWaitVerifying(true);

          const formData = new FormData();
          formData.append('code', code);
          let result = await fetch(host + '/check-forgot-password-code', {
               method: "POST",
               body: formData,
               headers: {
                    'Authorization': "Bearer " + sessionStorage.getItem('verify-token'),
                    'Accept': 'application/json'
               }
          });

          if (result.status == 200) {
               result = await result.json();
               sessionStorage.setItem('reset-password-token', result.data);
               sessionStorage.removeItem('verify-token');
               navigate('/edit-forgot-password');
          } else if (result.status == 422) {
               result = await result.json();
               if (result.errors?.code) {
                    toast.error(result.errors.code);
               } else if (result.error) {
                    toast.error(result.error);
               }
          }

          setWaitVerifying(false);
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

     return (
          <section className="forgot-password-section">
               <div id="email-container" className="container email-container">
                    <div className="input-title">Email Address</div>
                    <input onChange={(e) => setEmail(e.target.value)} type="text" placeholder="Enter your email address" />
                    <button onClick={() => SendEmail()}>
                         {
                              waitSending ?
                                   <Spinner animation="border" variant="light" />
                                   :
                                   <>Next</>
                         }
                    </button>
               </div>
               <div id="code-container" className="container code-container">
                    <div className="input-title">Enter code that we sent to your email address</div>
                    <VerificationInput classNames="verification-input" placeholder="0" autoFocus="true" length={6} validChars="0-9" onComplete={CheckVerification} />

                    <a onClick={() => Back()}>back</a>
                    <div className="btn-container">
                         <a onClick={() => ResendCode()}>
                              {
                                   waitResend ?
                                        <Spinner animation="border" variant="dark" />
                                        :
                                        <>Resend Code</>
                              }
                         </a>
                    </div>
               </div>
               <Toaster />
          </section>
     );
}

export default ForgotPassword;