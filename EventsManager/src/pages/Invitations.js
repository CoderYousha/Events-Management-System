import React, { useEffect, useState } from "react";
import '../styles/invitations.css';
import Navbar from "../components/Navbar";
import { useNavigate } from "react-router-dom";
import { Spinner } from "react-bootstrap";
import toast, { Toaster } from "react-hot-toast";
import EventIcon from "../background/event-icon.jpg";

function Invitations() {
     const host = `${process.env.REACT_APP_API_HOST}`;
     const navigate = useNavigate();
     const [waitChecking, setWaitChecking] = useState(true);;
     const [eventId, setEventId] = useState(0);
     const [searchWait, setSearchWait] = useState(false);
     const [events, setEvents] = useState([]);
     const [filterType, setFilterType] = useState('invitations');
     const [wait, setWait] = useState(false);
     const [waitAccept, setWaitAccept] = useState(false);
     const [waitReject, setWaitReject] = useState(false);

     const CheckLogin = async () => {
          let result = await fetch(host + '/profile', {
               method: "GET",
               headers: {
                    "Authorization": "Bearer " + localStorage.getItem("token")
               }
          });

          if (result.status == 200) {
               result = await result.json();
               if (result.data.account_type == "regular_user") {
                    await GetInvitations();
               } else {
                    navigate(-1);
               }
          } else if (result.status == 502) {
               navigate('/login');
          }
          setWaitChecking(false);
     }

     const GetInvitations = async () => {
          setWait(true);
          let result = await fetch(host + "/invite-users", {
               method: "GET",
               headers: {
                    'Authorization': "Bearer " + localStorage.getItem('token')
               }
          });

          if (result.status == 200) {
               result = await result.json();
               setEvents(result.data);
          }
          setWait(false);
     }

     const GetParticipatedEvents = async () => {
          setWait(true);
          let result = await fetch(host + "/participant-events", {
               method: "GET",
               headers: {
                    'Authorization': "Bearer " + localStorage.getItem('token')
               }
          });

          if (result.status == 200) {
               result = await result.json();
               setEvents(result.data);
          }
          setWait(false);
     }

     function SetFilterType(filter_type) {
          var invitations_filter = document.getElementById('invitations-filter');
          var requests_filter = document.getElementById('participated-filter');
          setFilterType(filter_type);

          if (filter_type == 'invitations') {
               invitations_filter.style.backgroundColor = 'blue';
               invitations_filter.style.color = 'white';
               requests_filter.style.backgroundColor = 'white';
               requests_filter.style.color = 'blue';
               GetInvitations();
          } else if (filter_type == 'participated') {
               invitations_filter.style.backgroundColor = 'white';
               invitations_filter.style.color = 'blue';
               requests_filter.style.backgroundColor = 'blue';
               requests_filter.style.color = 'white';
               GetParticipatedEvents();
          }
     }

     const AcceptRequest = async (id) => {
          setEventId(id);
          setWaitAccept(true);
          let result = await fetch(host + '/invite-users/accept/' + id, {
               method: "POST",
               headers: {
                    'Authorization': 'Bearer ' + localStorage.getItem('token')
               }
          });
          if (result.status == 200) {
               result = await result.json();
               toast.success(result.success);
               GetInvitations();
          }
          setWaitAccept(false);
     }

     const Reject = async (id) => {
          setEventId(id);
          setWaitReject(true);
          let result = await fetch(host + '/invite-users/reject/' + id, {
               method: "DELETE",
               headers: {
                    'Authorization': 'Bearer ' + localStorage.getItem('token')
               }
          });
          if (result.status == 200) {
               result = await result.json();
               toast.success(result.success);
               GetInvitations();
          }
          setWaitReject(false);
     }

     useEffect(() => {
          CheckLogin();
     }, []);

     return (
          <>
               <Navbar />
               {
                    waitChecking ?
                         <div className="spinner-container2">
                              <Spinner className="spinner" animation="border" />
                         </div>
                         :
                         <section className="invitations-events-section">
                              <div className="starting-div">
                                   <h1 className="title">Events</h1>
                                   <div className="sub-title">Here you will find all events that you participated to it and invitations requests.</div>
                              </div>
                              <div className="filtering">
                                   <div onClick={() => SetFilterType('invitations')} id="invitations-filter" className="filter">Invitations</div>
                                   <div onClick={() => SetFilterType('participated')} id="participated-filter" className="filter">Participated</div>
                              </div>
                              {
                                   wait ?
                                        <div className="spinner-container3">
                                             <Spinner className="spinner" animation="border" />
                                        </div>
                                        :
                                        events.map((event, index) =>
                                             <div key={index} className="container">
                                                  <h1 className="title">{event.event_name}</h1>
                                                  <div className="sub-title">This event from {event.start_date} to {event.end_date}</div>
                                                  <div className="sub-title description">{event.description}</div>
                                                  <img className="card-image" src={EventIcon} />
                                                  <button className="btn" onClick={() => navigate('/events/' + event.id)}>View Details</button>
                                                  {
                                                       filterType == 'invitations' &&
                                                       <>
                                                            <button className="btn accept-btn" onClick={() => AcceptRequest(event.id)}>
                                                                 {
                                                                      waitAccept && eventId == event.id ?
                                                                           <Spinner animation="border" variant="light" />
                                                                           :
                                                                           <>Accept</>
                                                                 }
                                                            </button>
                                                            <button className="btn delete-btn" onClick={() => Reject(event.id)}>
                                                                 {
                                                                      waitReject && eventId == event.id ?
                                                                           <Spinner animation="border" variant="light" />
                                                                           :
                                                                           <>Reject</>
                                                                 }
                                                            </button>
                                                       </>
                                                  }
                                                  {
                                                       filterType == 'participated' &&
                                                       <>
                                                            <button className="btn delete-btn" onClick={() => Reject(event.id)}>
                                                                 {
                                                                      waitReject && eventId == event.id ?
                                                                           <Spinner animation="border" variant="light" />
                                                                           :
                                                                           <>Leave</>
                                                                 }
                                                            </button>
                                                       </>
                                                  }
                                                  <svg onClick={() => navigate('../invited-users/' + event.id)} className="users-svg" xmlns="http://www.w3.org/2000/svg" width="800px" height="800px" viewBox="0 0 24 24" fill="none">
                                                       <g id="User / Users_Group">
                                                            <path id="Vector" d="M17 20C17 18.3431 14.7614 17 12 17C9.23858 17 7 18.3431 7 20M21 17.0004C21 15.7702 19.7659 14.7129 18 14.25M3 17.0004C3 15.7702 4.2341 14.7129 6 14.25M18 10.2361C18.6137 9.68679 19 8.8885 19 8C19 6.34315 17.6569 5 16 5C15.2316 5 14.5308 5.28885 14 5.76389M6 10.2361C5.38625 9.68679 5 8.8885 5 8C5 6.34315 6.34315 5 8 5C8.76835 5 9.46924 5.28885 10 5.76389M12 14C10.3431 14 9 12.6569 9 11C9 9.34315 10.3431 8 12 8C13.6569 8 15 9.34315 15 11C15 12.6569 13.6569 14 12 14Z" stroke="gray" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
                                                       </g>
                                                  </svg>
                                             </div>
                                        )
                              }
                              <Toaster />
                         </section>
               }
          </>
     );
}

export default Invitations;