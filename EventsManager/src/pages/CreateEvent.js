import React, { useEffect, useState } from "react";
import "../styles/default.css";
import "../styles/create_event.css";
import { useNavigate } from "react-router-dom";
import { Spinner } from "react-bootstrap";
import toast, { Toaster } from "react-hot-toast";

function CreateEvent() {
     const host = `${process.env.REACT_APP_API_HOST}`;
     const navigate = useNavigate();
     const [waitChecking, setWaitChecking] = useState(true);
     const [eventName, setEventName] = useState('');
     const [eventType, setEventType] = useState('government_event');
     const [startDate, setStartDate] = useState('');
     const [endDate, setEndDate] = useState('');
     const [wait, setWait] = useState(false);

     const CheckLogin = async () => {

          let result = await fetch(host + '/profile', {
               method: "GET",
               headers: {
                    "Authorization": "Bearer " + localStorage.getItem("token")
               }
          });


          if (result.status == 200) {
               result = await result.json();
               if (result.data.account_type != 'regular_user') {
                    navigate(-1);
               } else {
                    setWaitChecking(false);
               }
          } else if (result.status == 502) {
               navigate('/login');
          }
     }

     const Create = async () => {
          setWait(true);

          const formData = new FormData();
          formData.append('event_name', eventName);
          formData.append('event_type', eventType);
          formData.append('start_date', startDate);
          formData.append('end_date', endDate);

          let result = await fetch(host + '/events', {
               method: "POST",
               body: formData,
               headers: {
                    'Accept': 'application/json',
                    'Authorization': 'Bearer ' + localStorage.getItem('token')
               }
          });

          if (result.status == 201) {
               navigate('/my-events');
          } else if (result.status == 422) {
               result = await result.json();

               if (result.errors?.event_name) {
                    toast.error(result.errors.event_name);
               } else if (result.errors?.event_type) {
                    toast.error(result.errors.event_type);
               } else if (result.errors?.start_date) {
                    toast.error(result.errors.start_date);
               } else if (result.errors?.end_date) {
                    toast.error(result.errors.end_date);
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
          <section className="create-event-section">
               {
                    waitChecking ?
                         <div className="spinner-container">
                              <Spinner animation="border" className="spinner" />
                         </div>
                         :
                         <>
                              <header>Events</header>
                              <form>
                                   <div className="form-title">Let's create your event</div>
                                   <div className="form-sub-title">An event is the gathering or occasion you're organizing. You can add more details later.</div>
                                   <div className="inputs-container">
                                        <div className="container">
                                             <div className="input-title">Name</div>
                                             <input onChange={(e) => setEventName(e.target.value)} type="text" placeholder="Your event's name" />
                                        </div>
                                        <div className="container">
                                             <div className="input-title">Event Type</div>
                                             <select onChange={(e) => setEventType(e.target.value)}>
                                                  <option value='government_event'>Government Event</option>
                                                  <option value='individual_event'>Individual Event</option>
                                                  <option value='private_event'>Private Event</option>
                                             </select>
                                        </div>
                                   </div>
                                   <div className="inputs-container">
                                        <div className="container">
                                             <div className="input-title">Start Date</div>
                                             <input onChange={(e) => setStartDate(e.target.value)} type="date" />
                                        </div>
                                        <div className="container">
                                             <div className="input-title">End Date</div>
                                             <input onChange={(e) => setEndDate(e.target.value)} type="date" />
                                        </div>
                                   </div>
                                   <button type="button" className="create-btn" onClick={() => Create()}>
                                        {
                                             wait ?
                                                  <Spinner animation="border" variant="light" />
                                                  :
                                                  <>Create Event</>
                                        }
                                   </button>
                              </form>
                              <div className="btn-container">
                                   <div className="back-btn" onClick={() => navigate(-1)}>Back</div>
                              </div>
                         </>
               }
               <Toaster />
          </section>
     );
}

export default CreateEvent;