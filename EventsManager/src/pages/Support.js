import React, { useEffect, useState } from "react";
import '../styles/support.css';
import { useNavigate } from "react-router-dom";
import AdminNavbar from "../components/AdminNavbar";
import { Spinner } from "react-bootstrap";
import SupportImage from '../background/support-svgrepo-com.svg';

function Support() {
     const host = `${process.env.REACT_APP_API_HOST}`;
     const navigate = useNavigate();
     const [waitChecking, setWaitChecking] = useState(true);
     const [searchWait, setSearchWait] = useState(false);
     const [supports, setSupports] = useState([]);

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
                    await GetSupport();
               }
          } else if (result.status == 502) {
               navigate('/login');
          }
          setWaitChecking(false);
     }

     const GetSupport = async () => {
          let result = await fetch(host + '/supports', {
               method: "GET",
               headers: {
                    'Authorization': 'Bearer ' + localStorage.getItem('token')
               }
          });

          if (result.status == 200) {
               result = await result.json();
               setSupports(result.data);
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
                              <Spinner className="spinner" animation="border" />
                         </div>
                         :
                         <section className="supports-section">
                              <div className="starting-div">
                                   <h1 className="title">Request Support</h1>
                                   <div className="sub-title">Here you can find all support requests.</div>
                                   <img src={SupportImage} />
                              </div>
                              {
                                   supports.map((support, index) =>
                                        <div key={index} className="container">
                                             <img src={SupportImage} />
                                             <h1 className="title">{support.user.first_name + ' ' + support.user.last_name}</h1>
                                             <div className="sub-title">Request: <span>{support.request}</span></div>
                                        </div>
                                   )
                              }

                         </section>
               }
          </>
     );
}

export default Support;