import React, { useEffect, useState } from "react";
import "../styles/default.css";
import "../styles/schedule.css";
import { useNavigate, useParams } from "react-router-dom";
import { Spinner } from "react-bootstrap";
import toast, { Toaster } from "react-hot-toast";

function Schedule() {
     const host = `${process.env.REACT_APP_API_HOST}`;
     const navigate = useNavigate();
     const [waitChecking, setWaitChecking] = useState(true);
     const param = useParams();
     const [reservations, setReservations] = useState([]);
     const [waitDelete, setWaitDelete] = useState(false);
     const [hall, setHall] = useState({});
     const [reservationId, setReservationId] = useState('');

     const CheckLogin = async () => {

          let result = await fetch(host + '/profile', {
               method: "GET",
               headers: {
                    "Authorization": "Bearer " + localStorage.getItem("token")
               }
          });


          if (result.status == 200) {
               result = await result.json();
               if (result.data.account_type != 'service_provider') {
                    navigate(-1);
               } else {
                    await GetHall();
                    await GetReservations();
                    setWaitChecking(false);
               }
          } else if (result.status == 502) {
               navigate('/login');
          }
     }

     const GetHall = async () => {
          let result = await fetch(host + '/halls/' + param.id, {
               method: "GET",
               headers: {
                    'Authorization': 'Bearer ' + localStorage.getItem('token')
               }
          });

          if (result.status == 200) {
               result = await result.json();
               setHall(result.data);
          }
     }

     const GetReservations = async () => {
          let result = await fetch(host + '/halls/reservations/' + param.id, {
               method: "GET",
               headers: {
                    'Authorization': 'Bearer ' + localStorage.getItem('token')
               }
          });

          if (result.status == 200) {
               result = await result.json();
               setReservations(result.data);
          }
     }

     const RemoveReservation = async (id) => {
          setReservationId(id);
          setWaitDelete(true);

          let result = await fetch(host + '/halls/' + param.id + '/' + id, {
               method: "DELETE",
               headers: {
                    'Authorization': 'Bearer ' + localStorage.getItem('token')
               }
          });

          if (result.status == 200) {
               result = await result.json();
               toast.success(result.success);
               GetReservations();
          }

          setWaitDelete(false);
     }

     useEffect(() => {
          CheckLogin();
     }, []);

     return (
          <section className="schedule-section">
               {
                    waitChecking ?
                         <div className="spinner-container">
                              <Spinner className="spinner" animation="border" />
                         </div>
                         :
                         <>
                              <h1 className="main-title">{hall.hall_name} Schedule</h1>
                              {
                                   reservations.map((reservation, index) =>
                                        <div key={index} className="container">
                                             <h1 className="title">{reservation.event_name}</h1>
                                             <div className="sub-title">Reserved {reservation.start_date == reservation.end_date ? ' in ' + reservation.start_date : ' from ' + reservation.start_date + ' to ' + reservation.end_date}</div>
                                             <div className="sub-title">Event Type: {reservation.event_type == 'government_event' ? 'Government Event' : reservation.event_type == 'individual_event' ? 'Individual Event' : 'Private Event'}</div>
                                             <div className="sub-title">Seats Number: {reservation.seats_number}</div>
                                             <button className="details-btn btn" onClick={() => navigate('/events/' + reservation.id)}>Event Details</button>
                                             <button onClick={() => RemoveReservation(reservation.id)} className="delete-btn btn">
                                                  {
                                                       waitDelete && reservation.id == reservationId ?
                                                            <Spinner animation="border" variant="light" />
                                                            :
                                                            <>Delete</>
                                                  }
                                             </button>
                                             <svg onClick={() => navigate('../invited-users/' + reservation.event_id)} className="users-svg" xmlns="http://www.w3.org/2000/svg" width="800px" height="800px" viewBox="0 0 24 24" fill="none">
                                                  <g id="User / Users_Group">
                                                       <path id="Vector" d="M17 20C17 18.3431 14.7614 17 12 17C9.23858 17 7 18.3431 7 20M21 17.0004C21 15.7702 19.7659 14.7129 18 14.25M3 17.0004C3 15.7702 4.2341 14.7129 6 14.25M18 10.2361C18.6137 9.68679 19 8.8885 19 8C19 6.34315 17.6569 5 16 5C15.2316 5 14.5308 5.28885 14 5.76389M6 10.2361C5.38625 9.68679 5 8.8885 5 8C5 6.34315 6.34315 5 8 5C8.76835 5 9.46924 5.28885 10 5.76389M12 14C10.3431 14 9 12.6569 9 11C9 9.34315 10.3431 8 12 8C13.6569 8 15 9.34315 15 11C15 12.6569 13.6569 14 12 14Z" stroke="gray" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
                                                  </g>
                                             </svg>
                                        </div>
                                   )
                              }
                         </>
               }
               <Toaster />
          </section>
     );
}

export default Schedule;