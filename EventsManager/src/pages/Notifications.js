import React, { useEffect, useState } from "react";
import "../styles/default.css";
import "../styles/notifications.css";
import AdminNavbar from "../components/AdminNavbar";
import { useNavigate } from "react-router-dom";
import { Spinner } from "react-bootstrap";

function Notifications() {
     const host = `${process.env.REACT_APP_API_HOST}`;
     const navigate = useNavigate();
     const [waitChecking, setWaitChecking] = useState(true);
     const [notifications, setNotifications] = useState([]);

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
                    await GetNotifications();
                    setWaitChecking(false);
               }
          } else if (result.status == 502) {
               navigate('/login');
          }
     }

     const GetNotifications = async () => {
          let result = await fetch(host + '/notifications', {
               method: "GET",
               headers: {
                    'Authorization': 'Bearer ' + localStorage.getItem('token'),
               }
          });

          if (result.status == 200) {
               result = await result.json();
               setNotifications(result.data);
          }
     }

     useEffect(() => {
          CheckLogin();
     }, []);

     return (
          <>
               <AdminNavbar />
               {
                    waitChecking ?
                         <div className="spinner-container2">
                              <Spinner animation="border" className="spinner" />
                         </div>
                         :
                         <section className="notifications-section">
                              <div className="starting-div">
                                   <h1 className="title">Notifications</h1>
                                   <div className="sub-title">Here you will find all user activities in your website</div>
                              </div>
                              {
                                   notifications.map((notification, index) =>
                                        <div key={index} className="notification">
                                             {
                                                  notification.operation_type == 'insert' ?
                                                       <svg width="800px" height="800px" viewBox="0 0 24 24" version="1.1">
                                                            <title>Add-Stroke</title>
                                                            <g id="Page-1" stroke="none" stroke-width="1" fill="none" fill-rule="evenodd">
                                                                 <g id="Add-Stroke">
                                                                      <rect id="Rectangle" fill-rule="nonzero" x="0" y="0" width="24" height="24">

                                                                      </rect>
                                                                      <circle id="Oval" stroke="green" stroke-width="2" stroke-linecap="round" cx="12" cy="12" r="9">

                                                                      </circle>
                                                                      <line x1="12" y1="9" x2="12" y2="15" id="Path" stroke="green" stroke-width="2" stroke-linecap="round">

                                                                      </line>
                                                                      <line x1="9" y1="12" x2="15" y2="12" id="Path" stroke="green" stroke-width="2" stroke-linecap="round">

                                                                      </line>
                                                                 </g>
                                                            </g>
                                                       </svg>
                                                       : notification.operation_type == 'update' ?
                                                            < svg fill="blue" xmlns="http://www.w3.org/2000/svg" width="13.936" height="11" viewBox="0 0 13.936 11">
                                                                 <path id="_" data-name="" d="M1271.937,28.25h-.437V27.5h-.75v-.437l.906-.906,1.188,1.187Zm3.438-5.625a.184.184,0,0,1-.008.258l-2.734,2.734a.177.177,0,1,1-.25-.25l2.734-2.734A.184.184,0,0,1,1275.375,22.625Zm.625,4.64a.245.245,0,0,0-.156-.226.241.241,0,0,0-.273.055l-.5.5a.242.242,0,0,0-.07.172v.984a1.254,1.254,0,0,1-1.25,1.25h-6.5a1.254,1.254,0,0,1-1.25-1.25v-6.5a1.254,1.254,0,0,1,1.25-1.25h6.5a1.361,1.361,0,0,1,.351.047.235.235,0,0,0,.25-.062l.383-.383a.245.245,0,0,0,.07-.227.254.254,0,0,0-.141-.18,2.186,2.186,0,0,0-.914-.2h-6.5a2.251,2.251,0,0,0-2.25,2.25v6.5a2.251,2.251,0,0,0,2.25,2.25h6.5a2.251,2.251,0,0,0,2.25-2.25Zm-.75-5.765L1270,26.75V29h2.25l5.25-5.25Zm3.469,1.031a.759.759,0,0,0,0-1.062l-1.187-1.188a.759.759,0,0,0-1.062,0l-.719.719,2.25,2.25Z" transform="translate(-1265 -20)" fill="blue" />
                                                            </svg>
                                                            :
                                                            <svg width="800px" height="800px" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                                                 <path d="M6 7V18C6 19.1046 6.89543 20 8 20H16C17.1046 20 18 19.1046 18 18V7M6 7H5M6 7H8M18 7H19M18 7H16M10 11V16M14 11V16M8 7V5C8 3.89543 8.89543 3 10 3H14C15.1046 3 16 3.89543 16 5V7M8 7H16" stroke="red" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
                                                            </svg>
                                             }
                                             <div>{notification.description}</div>
                                        </div>
                                   )
                              }
                         </section >
               }
          </>

     );
}

export default Notifications;