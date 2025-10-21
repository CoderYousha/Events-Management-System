import React, { useEffect, useState } from "react";
import "../styles/default.css";
import "../styles/individual_events.css";
import Navbar from "../components/Navbar";
import individualIcon from "../background/individual-icon.png";
import individualIcon2 from "../background/individual2.png";
import { useNavigate } from "react-router-dom";
import toast, { Toaster } from "react-hot-toast";
import AdminNavbar from "../components/AdminNavbar";
import { Spinner } from "react-bootstrap";

function IndividualEvents() {
     const host = `${process.env.REACT_APP_API_HOST}`;
     const navigate = useNavigate();
     const [waitChecking, setWaitChecking] = useState(true);
     const [events, setEvents] = useState([]);
     const [waitDelete, setWaitDelete] = useState(false);
     const [eventId, setEventId] = useState('');
     const [profile, setProfile] = useState({});
     const [search, setSearch] = useState('');
     const [searchWait, setSearchWait] = useState(false);

     const CheckLogin = async () => {
          let result = await fetch(host + '/profile', {
               method: "GET",
               headers: {
                    "Authorization": "Bearer " + localStorage.getItem("token")
               }
          });

          if (result.status == 200) {
               result = await result.json();
               if (result.data.account_type != 'regular_user' && result.data.account_type != 'admin') {
                    navigate(-1);
               } else {
                    setProfile(result.data);
                    await GetEvents();
                    setWaitChecking(false);
               }
          } else if (result.status == 502) {
               navigate('/login');
          }
     }

     const GetEvents = async () => {
          setSearchWait(true);
          let result = await fetch(host + '/events?event_type=individual_event&search=' + search, {
               method: "GET",
               headers: {
                    'Authorization': 'Bearer ' + localStorage.getItem('token')
               }
          });

          if (result.status == 200) {
               result = await result.json();
               setEvents(result.data);
          }
          setSearchWait(false);
     }

     const DeleteEvent = async (id) => {
          setEventId(id);
          setWaitDelete(true);

          let result = await fetch(host + '/events/' + id, {
               method: "DELETE",
               headers: {
                    'Authorization': 'Bearer ' + localStorage.getItem('token')
               }
          });

          if (result.status == 200) {
               result = await result.json();
               GetEvents();
               toast.success(result.success);
          }

          setWaitDelete(false);
     }

     useEffect(() => {
          CheckLogin();
     }, [search]);

     return (
          <>
               {
                    localStorage.getItem('account_type') == 'regular_user' ?
                         <Navbar />
                         :
                         <AdminNavbar />
               }
               {
                    waitChecking ?
                         <div className="spinner-container2">
                              <Spinner className="spinner" animation="border" />
                         </div>
                         :
                         <section className="individual-events-section">
                              <div className="starting-div">
                                   <h1 className="title">Individual Events</h1>
                                   <div className="sub-title">Here you will find all the individual events created through our website.</div>
                                   <img src={individualIcon} />
                              </div>
                              <div className="search-div">
                                   <input type="search" className="search-input" onKeyUp={(e) => setSearch(e.target.value)} placeholder="Event Name, User Name" />
                              </div>
                              {
                                   searchWait &&
                                   <div className="spinner-container4">
                                        <Spinner className="spinner" animation="border" />
                                   </div>
                              }
                              {
                                   !searchWait &&
                                   events.map((event, index) =>
                                        <div key={index} className="container">
                                             <h1 className="title">{event.event_name}</h1>
                                             <div className="sub-title">This event from {event.start_date} to 0{event.end_date}</div>
                                             <div className="sub-title description">{event.description}</div>
                                             <button className="btn" onClick={() => navigate('/events/' + event.id)}>View Details</button>
                                             {
                                                  profile.account_type == 'admin' &&
                                                  <button onClick={() => DeleteEvent(event.id)} className="delete-btn btn">
                                                       {
                                                            waitDelete && event.id == eventId ?
                                                                 <Spinner animation="border" variant="light" />
                                                                 :
                                                                 <>Delete</>
                                                       }
                                                  </button>
                                             }
                                             <img className="card-image" src={individualIcon2} />
                                             <svg onClick={() => navigate('../invited-users/' + event.id)} className="users-svg" xmlns="http://www.w3.org/2000/svg" width="800px" height="800px" viewBox="0 0 24 24" fill="none">
                                                  <g id="User / Users_Group">
                                                       <path id="Vector" d="M17 20C17 18.3431 14.7614 17 12 17C9.23858 17 7 18.3431 7 20M21 17.0004C21 15.7702 19.7659 14.7129 18 14.25M3 17.0004C3 15.7702 4.2341 14.7129 6 14.25M18 10.2361C18.6137 9.68679 19 8.8885 19 8C19 6.34315 17.6569 5 16 5C15.2316 5 14.5308 5.28885 14 5.76389M6 10.2361C5.38625 9.68679 5 8.8885 5 8C5 6.34315 6.34315 5 8 5C8.76835 5 9.46924 5.28885 10 5.76389M12 14C10.3431 14 9 12.6569 9 11C9 9.34315 10.3431 8 12 8C13.6569 8 15 9.34315 15 11C15 12.6569 13.6569 14 12 14Z" stroke="gray" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
                                                  </g>
                                             </svg>
                                        </div>
                                   )
                              }
                         </section>
               }
               <Toaster />
          </>
     );
}

export default IndividualEvents;