import React, { useEffect, useState } from "react";
import '../styles/support_request.css';
import { useNavigate } from "react-router-dom";
import ServiceProviderNavbar from "../components/ServiceProviderNavbar";
import Navbar from "../components/Navbar";
import { Spinner } from "react-bootstrap";
import Support from "../background/support-svgrepo-com.svg";
import toast, { Toaster } from "react-hot-toast";

function SupportRequest() {
     const host = `${process.env.REACT_APP_API_HOST}`;
     const navigate = useNavigate();
     const [waitChecking, setWaitChecking] = useState(true);
     const [wait, setWait] = useState(false);
     const [support, setSupport] = useState('');

     const CheckLogin = async () => {
          let result = await fetch(host + '/profile', {
               method: "GET",
               headers: {
                    'Accept': "application/json",
                    'Content-Type': 'application/json',
                    "Authorization": "Bearer " + localStorage.getItem("token")
               }
          });

          if (result.status == 200) {
               result = await result.json();
               if (result.data.account_type == 'admin') {
                    navigate(-1);
               }
          } else if (result.status == 502) {
               navigate('/login');
          }
          setWaitChecking(false);
     }

     const SendSupport = async () => {
          var request = document.getElementById('request');
          setWait(true);
          const formData = new FormData();
          formData.append('support_request', support);
          let result = await fetch(host + '/supports', {
               method: "POST",
               headers: {
                    'Authorization': "Bearer " + localStorage.getItem('token')
               },
               body: formData
          });

          if (result.status == 201) {
               result = await result.json();
               toast.success(result.success);
               request.value = '';
               setSupport('');
          } else if (result.status == 422) {
               result = await result.json();
               if (result.errors?.support_request) {
                    toast.error(result.errors.support_request);
               }
          }
          setWait(false);
     }

     useEffect(() => {
          CheckLogin();
     }, []);

     return (
          <>
               {
                    localStorage.getItem('account_type') == 'regular_user' ?
                         <Navbar />
                         :
                         <ServiceProviderNavbar />
               }
               {
                    waitChecking ?
                         <div className="spinner-container2">
                              <Spinner className="spinner" animation="border" />
                         </div>
                         :
                         <section className="support-section">
                              <div className="starting-div">
                                   <h1 className="title">Request Support</h1>
                                   <div className="sub-title">Here you can send support request to admin.</div>
                                   <img src={Support} />
                              </div>
                              <div className="container">
                                   <input onChange={(e) => setSupport(e.target.value)} id="request" type="text" placeholder="Enter your request here..." />
                                   <button onClick={() => SendSupport()}>
                                        {
                                             wait ?
                                                  <Spinner animation="border" variant="light" />
                                                  :
                                                  <>Send</>
                                        }
                                   </button>
                              </div>
                              <Toaster />
                         </section>
               }
          </>
     );
}

export default SupportRequest;