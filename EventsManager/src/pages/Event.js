import React, { useEffect, useState } from "react";
import "../styles/default.css";
import "../styles/event.css";
import { useNavigate, useParams } from "react-router-dom";
import { Spinner } from "react-bootstrap";

function Event() {
     const host = `${process.env.REACT_APP_API_HOST}`;
     const navigate = useNavigate();
     const [waitChecking, setWaitChecking] = useState(true);
     const [event, setEvent] = useState({});
     const param = useParams();

     const CheckLogin = async () => {
          let result = await fetch(host + '/profile', {
               method: "GET",
               headers: {
                    "Authorization": "Bearer " + localStorage.getItem("token")
               }
          });

          if (result.status == 200) {
               result = await result.json();
               await GetEvent();
               setWaitChecking(false);
          } else if (result.status == 502) {
               navigate('/login');
          }
     }

     const GetEvent = async () => {
          let result = await fetch(host + '/events/' + param.id, {
               method: "GET",
               headers: {
                    'Authorization': 'Bearer ' + localStorage.getItem('token')
               }
          });

          if (result.status == 200) {
               result = await result.json();
               setEvent(result.data);
          }
     }

     useEffect(() => {
          CheckLogin();
     }, []);

     return (
          <section className="event-section">
               {
                    waitChecking ?
                         <div className="spinner-container">
                              <Spinner animation="border" className="spinner" />
                         </div>
                         :
                         <div className="event-card">
                              <div className="border-1"></div>
                              <div className="border-2">
                                   <h1 className="title">{event.event_name}</h1>
                                   <div className="sub-title">This is a {event.event_type == 'government_event' ? 'government event' : event.event_type == 'individual_event' ? 'individual event' : 'private event'}.</div>
                                   <div className="sub-title">This event starts on {event.start_date} nad ends on {event.end_date}</div>
                                   <div className="sub-title">The event will be held in the hall called {event.hall.hall_name}</div>
                                   <div className="sub-title">Location: <span>{event.hall.location}</span></div>
                                   <div className="sub-title">Number of reserved seats: <span>{event.seats_number}</span></div>
                                   <div className="sub-title">Description:</div>
                                   <div className="description">{event.description}</div>
                                   <div className="sub-title">Additional services available in the hall:</div>
                                   <div className="options">
                                        {
                                             event.options.map((option, index) =>
                                                  <>
                                                       <div className="option">{option.option}</div>
                                                       <div className="option">-</div>
                                                  </>
                                             )
                                        }
                                   </div>
                              </div>
                         </div>
               }
          </section>
     );
}

export default Event;