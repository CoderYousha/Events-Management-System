import React, { useEffect, useRef, useState } from "react";
import "../styles/default.css";
import "../styles/setup_event_details.css";
import hallImage from "../background/hall.svg";
import { useNavigate, useParams } from "react-router-dom";
import { Spinner } from "react-bootstrap";
import toast, { Toaster } from "react-hot-toast";

function SetupEventDetails() {
     const host = `${process.env.REACT_APP_API_HOST}`;
     const navigate = useNavigate();
     const [waitChecking, setWaitChecking] = useState(true);
     const [event, setEvent] = useState({});
     const param = useParams();
     const [waitHalls, setWaitHalls] = useState(false);
     const [halls, setHalls] = useState([]);
     const [hall, setHall] = useState({});
     const [options, setOptions] = useState([]);
     const [hallId, setHallId] = useState('');
     const eventNameRef = useRef(null);
     const eventTypeRef = useRef(null);
     const startDateRef = useRef(null);
     const endDateRef = useRef(null);
     const seatsNumberRef = useRef(null);
     const descriptionRef = useRef(null);
     const [selectedOptions, setSelectedOptions] = useState([]);
     const [wait, setWait] = useState(false);
     const [myOptions, setMyOptions] = useState([]);

     function OpenEventHalls() {
          var eventHalls = document.getElementById("event-halls");
          GetHalls();
          eventHalls.style.display = "flex";
     }

     function CloseEventHalls() {
          var eventHalls = document.getElementById("event-halls");
          eventHalls.style.display = "none";
     }

     function SelectHall(hall) {
          setHall(hall);
          setOptions(hall.options);
          setHallId(hall.id);
          CloseEventHalls();
     }


     function SelecOptions(event) {
          const { value, checked } = event.target;
          if (checked) {
               setSelectedOptions((prev) => [...prev, value]);
          } else {
               setSelectedOptions((prev) => prev.filter((item) => item != value));
          }
     }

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
                    await GetEvent();
                    setWaitChecking(false);
               }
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
               setHall(result.data.hall ? result.data.hall : {});
               setHallId(result.data.hall ? result.data.hall_id : '');
               setOptions(result.data.hall ? result.data.hall.options : []);
               setMyOptions(result.data.options);
               setSelectedOptions([]);
               result.data.options.forEach((option) => {
                    setSelectedOptions((prev) => [...prev, option.id]);
               });
          }
     }

     const GetHalls = async () => {
          setWaitHalls(true);

          let result = await fetch(host + '/halls', {
               method: "GET",
               headers: {
                    'Authorization': 'Bearer ' + localStorage.getItem('token')
               }
          });

          if (result.status == 200) {
               result = await result.json();
               setHalls(result.data);
          }

          setWaitHalls(false);
     }

     const SetupEvent = async () => {
          setWait(true);

          const formData = new FormData();
          formData.append('event_name', eventNameRef.current.value);
          formData.append('event_type', eventTypeRef.current.value);
          formData.append('start_date', startDateRef.current.value);
          formData.append('end_date', endDateRef.current.value);
          formData.append('hall', hallId);
          formData.append('seats_number', seatsNumberRef.current.value);
          formData.append('description', descriptionRef.current.value);

          selectedOptions.forEach((option) => {
               formData.append('options[]', option);
          })

          let result = await fetch(host + '/events/' + param.id, {
               method: "POST",
               body: formData,
               headers: {
                    'Accept': 'application/json',
                    'Authorization': 'Bearer ' + localStorage.getItem('token')
               }
          });

          if (result.status == 200) {
               result = await result.json();
               toast.success(result.success);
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
               } else if (result.errors?.hall) {
                    toast.error(result.errors.hall);
               } else if (result.errors?.seats_number) {
                    toast.error(result.errors.seats_number);
               } else if (result.errors?.description) {
                    toast.error(result.errors.description);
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
          <section className="setup-event-details-section">
               {
                    waitChecking ?
                         <div className="spinner-container">
                              <Spinner className="spinner" animation="border" />
                         </div>
                         :
                         <>
                              <form>
                                   <div className="form-title">Let's enter your event details</div>
                                   <div className="inputs-container">
                                        <div className="container">
                                             <div className="input-title">Name</div>
                                             <input ref={eventNameRef} defaultValue={event.event_name} type="text" placeholder="Your event's name" />
                                        </div>
                                        <div className="container">
                                             <div className="input-title">Event Type</div>
                                             <select ref={eventTypeRef}>
                                                  <option value='government_event' selected={event.event_type == 'government_event' ? true : false}>Government Event</option>
                                                  <option value='individual_event' selected={event.event_type == 'individual_event' ? true : false}>Individual Event</option>
                                                  <option value='private_event' selected={event.event_type == 'private_event' ? true : false}>Private Event</option>
                                             </select>
                                        </div>
                                   </div>
                                   <div className="inputs-container">
                                        <div className="container">
                                             <div className="input-title">Start Date</div>
                                             <input ref={startDateRef} defaultValue={event.start_date} type="date" />
                                        </div>
                                        <div className="container">
                                             <div className="input-title">End Date</div>
                                             <input ref={endDateRef} defaultValue={event.end_date} type="date" />
                                        </div>
                                   </div>
                                   <div className="inputs-container">
                                        <div className="container">
                                             <div className="input-title">Select Hall</div>
                                             <div onClick={() => OpenEventHalls()} className="hall-input">
                                                  {
                                                       hall.hall_name ?
                                                            <>{hall.hall_name}</>
                                                            :
                                                            <>Enter Here To Select Hall</>
                                                  }
                                             </div>
                                        </div>
                                        <div className="container">
                                             <div className="input-title">Seats Number</div>
                                             <input ref={seatsNumberRef} defaultValue={event.seats_number} type="number" placeholder="Enter seats number here" />
                                        </div>
                                   </div>
                                   <div className="input-title">Description</div>
                                   <textarea ref={descriptionRef} cols={4}>{event.description}</textarea>
                                   <div className="options-title">Options</div>
                                   <div className="options-container">
                                        {
                                             options.map((option, index) =>
                                                  <div key={index} className="option">
                                                       <input defaultChecked={myOptions.some((obj) => obj.id === option.id)} value={option.id} onChange={SelecOptions} type="checkbox" />
                                                       <span>{option.option}</span>
                                                  </div>
                                             )
                                        }
                                   </div>
                                   <button type="button" onClick={() => SetupEvent()} className="create-btn">
                                        {
                                             wait ?
                                                  <Spinner animation="border" variant="light" />
                                                  :
                                                  <>Create Event</>
                                        }

                                   </button>
                              </form>
                              <div className="btn-container">
                                   <div className="back-btn" onClick={() => navigate('/my-events')}>Back</div>
                              </div>
                              <div id="event-halls" className="event-halls-section">
                                   <div className="close-btn">
                                        <svg onClick={() => CloseEventHalls()} className="close-btn" width="800px" height="800px" viewBox="0 0 1024 1024" fill="#000000" version="1.1" xmlns="http://www.w3.org/2000/svg"><path d="M176.662 817.173c-8.19 8.471-7.96 21.977 0.51 30.165 8.472 8.19 21.978 7.96 30.166-0.51l618.667-640c8.189-8.472 7.96-21.978-0.511-30.166-8.471-8.19-21.977-7.96-30.166 0.51l-618.666 640z" fill="" /><path d="M795.328 846.827c8.19 8.471 21.695 8.7 30.166 0.511 8.471-8.188 8.7-21.694 0.511-30.165l-618.667-640c-8.188-8.471-21.694-8.7-30.165-0.511-8.471 8.188-8.7 21.694-0.511 30.165l618.666 640z" fill="" /></svg>
                                   </div>
                                   {
                                        waitHalls ?
                                             <div className="spinner-container">
                                                  <Spinner className="spinner" animation="border" />
                                             </div>
                                             :
                                             <>
                                                  {
                                                       halls.map((hall, index) =>
                                                            <div onClick={() => SelectHall(hall)} key={index} className="container">
                                                                 <img className="card-image" src={hallImage} />
                                                                 <h1 className="title">{hall.hall_name}</h1>
                                                                 <div className="sub-title">{hall.description}</div>
                                                                 <div className="sub-title">Seats Number: {hall.seats_number}</div>
                                                                 <div className="stars-container">
                                                                      {
                                                                           hall.total_rate == 0 ?
                                                                                <>
                                                                                     <svg height="800px" width="800px" version="1.1" id="_x32_"
                                                                                          viewBox="0 0 512 512" fill="gray">
                                                                                          <g>
                                                                                               <path class="st0" d="M510.698,196.593c-3.61-11.2-14.034-18.795-25.794-18.795H329.21L281.791,30.155
          c-3.599-11.2-14.018-18.808-25.791-18.808c-11.772,0-22.192,7.608-25.791,18.808l-47.418,147.642H27.097
          c-11.761,0-22.185,7.594-25.795,18.795c-3.599,11.2,0.436,23.449,9.999,30.302l126.246,90.643l-48.598,147.54
          c-3.694,11.193,0.278,23.47,9.801,30.398c9.529,6.926,22.44,6.897,31.94-0.058L256,403.594l125.312,91.824
          c9.5,6.956,22.411,6.985,31.941,0.058c9.522-6.927,13.494-19.205,9.811-30.398l-48.61-147.54L500.7,226.895
          C510.262,220.042,514.298,207.792,510.698,196.593z"/>
                                                                                          </g>
                                                                                     </svg>
                                                                                     <svg height="800px" width="800px" version="1.1" id="_x32_"
                                                                                          viewBox="0 0 512 512" fill="gray">
                                                                                          <g>
                                                                                               <path class="st0" d="M510.698,196.593c-3.61-11.2-14.034-18.795-25.794-18.795H329.21L281.791,30.155
          c-3.599-11.2-14.018-18.808-25.791-18.808c-11.772,0-22.192,7.608-25.791,18.808l-47.418,147.642H27.097
          c-11.761,0-22.185,7.594-25.795,18.795c-3.599,11.2,0.436,23.449,9.999,30.302l126.246,90.643l-48.598,147.54
          c-3.694,11.193,0.278,23.47,9.801,30.398c9.529,6.926,22.44,6.897,31.94-0.058L256,403.594l125.312,91.824
          c9.5,6.956,22.411,6.985,31.941,0.058c9.522-6.927,13.494-19.205,9.811-30.398l-48.61-147.54L500.7,226.895
          C510.262,220.042,514.298,207.792,510.698,196.593z"/>
                                                                                          </g>
                                                                                     </svg>
                                                                                     <svg height="800px" width="800px" version="1.1" id="_x32_"
                                                                                          viewBox="0 0 512 512" fill="gray">
                                                                                          <g>
                                                                                               <path class="st0" d="M510.698,196.593c-3.61-11.2-14.034-18.795-25.794-18.795H329.21L281.791,30.155
          c-3.599-11.2-14.018-18.808-25.791-18.808c-11.772,0-22.192,7.608-25.791,18.808l-47.418,147.642H27.097
          c-11.761,0-22.185,7.594-25.795,18.795c-3.599,11.2,0.436,23.449,9.999,30.302l126.246,90.643l-48.598,147.54
          c-3.694,11.193,0.278,23.47,9.801,30.398c9.529,6.926,22.44,6.897,31.94-0.058L256,403.594l125.312,91.824
          c9.5,6.956,22.411,6.985,31.941,0.058c9.522-6.927,13.494-19.205,9.811-30.398l-48.61-147.54L500.7,226.895
          C510.262,220.042,514.298,207.792,510.698,196.593z"/>
                                                                                          </g>
                                                                                     </svg>
                                                                                     <svg height="800px" width="800px" version="1.1" id="_x32_"
                                                                                          viewBox="0 0 512 512" fill="gray">
                                                                                          <g>
                                                                                               <path class="st0" d="M510.698,196.593c-3.61-11.2-14.034-18.795-25.794-18.795H329.21L281.791,30.155
          c-3.599-11.2-14.018-18.808-25.791-18.808c-11.772,0-22.192,7.608-25.791,18.808l-47.418,147.642H27.097
          c-11.761,0-22.185,7.594-25.795,18.795c-3.599,11.2,0.436,23.449,9.999,30.302l126.246,90.643l-48.598,147.54
          c-3.694,11.193,0.278,23.47,9.801,30.398c9.529,6.926,22.44,6.897,31.94-0.058L256,403.594l125.312,91.824
          c9.5,6.956,22.411,6.985,31.941,0.058c9.522-6.927,13.494-19.205,9.811-30.398l-48.61-147.54L500.7,226.895
          C510.262,220.042,514.298,207.792,510.698,196.593z"/>
                                                                                          </g>
                                                                                     </svg>
                                                                                     <svg height="800px" width="800px" version="1.1" id="_x32_"
                                                                                          viewBox="0 0 512 512" fill="gray">
                                                                                          <g>
                                                                                               <path class="st0" d="M510.698,196.593c-3.61-11.2-14.034-18.795-25.794-18.795H329.21L281.791,30.155
          c-3.599-11.2-14.018-18.808-25.791-18.808c-11.772,0-22.192,7.608-25.791,18.808l-47.418,147.642H27.097
          c-11.761,0-22.185,7.594-25.795,18.795c-3.599,11.2,0.436,23.449,9.999,30.302l126.246,90.643l-48.598,147.54
          c-3.694,11.193,0.278,23.47,9.801,30.398c9.529,6.926,22.44,6.897,31.94-0.058L256,403.594l125.312,91.824
          c9.5,6.956,22.411,6.985,31.941,0.058c9.522-6.927,13.494-19.205,9.811-30.398l-48.61-147.54L500.7,226.895
          C510.262,220.042,514.298,207.792,510.698,196.593z"/>
                                                                                          </g>
                                                                                     </svg>
                                                                                </>
                                                                                : hall.total_rate >= 1 && hall.total_rate < 2 ?
                                                                                     <>
                                                                                          <svg height="800px" width="800px" version="1.1" id="_x32_"
                                                                                               viewBox="0 0 512 512" fill="yellow">
                                                                                               <g>
                                                                                                    <path class="st0" d="M510.698,196.593c-3.61-11.2-14.034-18.795-25.794-18.795H329.21L281.791,30.155
          c-3.599-11.2-14.018-18.808-25.791-18.808c-11.772,0-22.192,7.608-25.791,18.808l-47.418,147.642H27.097
          c-11.761,0-22.185,7.594-25.795,18.795c-3.599,11.2,0.436,23.449,9.999,30.302l126.246,90.643l-48.598,147.54
          c-3.694,11.193,0.278,23.47,9.801,30.398c9.529,6.926,22.44,6.897,31.94-0.058L256,403.594l125.312,91.824
          c9.5,6.956,22.411,6.985,31.941,0.058c9.522-6.927,13.494-19.205,9.811-30.398l-48.61-147.54L500.7,226.895
          C510.262,220.042,514.298,207.792,510.698,196.593z"/>
                                                                                               </g>
                                                                                          </svg>
                                                                                          <svg height="800px" width="800px" version="1.1" id="_x32_"
                                                                                               viewBox="0 0 512 512" fill="gray">
                                                                                               <g>
                                                                                                    <path class="st0" d="M510.698,196.593c-3.61-11.2-14.034-18.795-25.794-18.795H329.21L281.791,30.155
          c-3.599-11.2-14.018-18.808-25.791-18.808c-11.772,0-22.192,7.608-25.791,18.808l-47.418,147.642H27.097
          c-11.761,0-22.185,7.594-25.795,18.795c-3.599,11.2,0.436,23.449,9.999,30.302l126.246,90.643l-48.598,147.54
          c-3.694,11.193,0.278,23.47,9.801,30.398c9.529,6.926,22.44,6.897,31.94-0.058L256,403.594l125.312,91.824
          c9.5,6.956,22.411,6.985,31.941,0.058c9.522-6.927,13.494-19.205,9.811-30.398l-48.61-147.54L500.7,226.895
          C510.262,220.042,514.298,207.792,510.698,196.593z"/>
                                                                                               </g>
                                                                                          </svg>
                                                                                          <svg height="800px" width="800px" version="1.1" id="_x32_"
                                                                                               viewBox="0 0 512 512" fill="gray">
                                                                                               <g>
                                                                                                    <path class="st0" d="M510.698,196.593c-3.61-11.2-14.034-18.795-25.794-18.795H329.21L281.791,30.155
          c-3.599-11.2-14.018-18.808-25.791-18.808c-11.772,0-22.192,7.608-25.791,18.808l-47.418,147.642H27.097
          c-11.761,0-22.185,7.594-25.795,18.795c-3.599,11.2,0.436,23.449,9.999,30.302l126.246,90.643l-48.598,147.54
          c-3.694,11.193,0.278,23.47,9.801,30.398c9.529,6.926,22.44,6.897,31.94-0.058L256,403.594l125.312,91.824
          c9.5,6.956,22.411,6.985,31.941,0.058c9.522-6.927,13.494-19.205,9.811-30.398l-48.61-147.54L500.7,226.895
          C510.262,220.042,514.298,207.792,510.698,196.593z"/>
                                                                                               </g>
                                                                                          </svg>
                                                                                          <svg height="800px" width="800px" version="1.1" id="_x32_"
                                                                                               viewBox="0 0 512 512" fill="gray">
                                                                                               <g>
                                                                                                    <path class="st0" d="M510.698,196.593c-3.61-11.2-14.034-18.795-25.794-18.795H329.21L281.791,30.155
          c-3.599-11.2-14.018-18.808-25.791-18.808c-11.772,0-22.192,7.608-25.791,18.808l-47.418,147.642H27.097
          c-11.761,0-22.185,7.594-25.795,18.795c-3.599,11.2,0.436,23.449,9.999,30.302l126.246,90.643l-48.598,147.54
          c-3.694,11.193,0.278,23.47,9.801,30.398c9.529,6.926,22.44,6.897,31.94-0.058L256,403.594l125.312,91.824
          c9.5,6.956,22.411,6.985,31.941,0.058c9.522-6.927,13.494-19.205,9.811-30.398l-48.61-147.54L500.7,226.895
          C510.262,220.042,514.298,207.792,510.698,196.593z"/>
                                                                                               </g>
                                                                                          </svg>
                                                                                          <svg height="800px" width="800px" version="1.1" id="_x32_"
                                                                                               viewBox="0 0 512 512" fill="gray">
                                                                                               <g>
                                                                                                    <path class="st0" d="M510.698,196.593c-3.61-11.2-14.034-18.795-25.794-18.795H329.21L281.791,30.155
          c-3.599-11.2-14.018-18.808-25.791-18.808c-11.772,0-22.192,7.608-25.791,18.808l-47.418,147.642H27.097
          c-11.761,0-22.185,7.594-25.795,18.795c-3.599,11.2,0.436,23.449,9.999,30.302l126.246,90.643l-48.598,147.54
          c-3.694,11.193,0.278,23.47,9.801,30.398c9.529,6.926,22.44,6.897,31.94-0.058L256,403.594l125.312,91.824
          c9.5,6.956,22.411,6.985,31.941,0.058c9.522-6.927,13.494-19.205,9.811-30.398l-48.61-147.54L500.7,226.895
          C510.262,220.042,514.298,207.792,510.698,196.593z"/>
                                                                                               </g>
                                                                                          </svg>
                                                                                     </>
                                                                                     : hall.total_rate >= 2 && hall.total_rate < 3 ?
                                                                                          <>
                                                                                               <svg height="800px" width="800px" version="1.1" id="_x32_"
                                                                                                    viewBox="0 0 512 512" fill="yellow">
                                                                                                    <g>
                                                                                                         <path class="st0" d="M510.698,196.593c-3.61-11.2-14.034-18.795-25.794-18.795H329.21L281.791,30.155
          c-3.599-11.2-14.018-18.808-25.791-18.808c-11.772,0-22.192,7.608-25.791,18.808l-47.418,147.642H27.097
          c-11.761,0-22.185,7.594-25.795,18.795c-3.599,11.2,0.436,23.449,9.999,30.302l126.246,90.643l-48.598,147.54
          c-3.694,11.193,0.278,23.47,9.801,30.398c9.529,6.926,22.44,6.897,31.94-0.058L256,403.594l125.312,91.824
          c9.5,6.956,22.411,6.985,31.941,0.058c9.522-6.927,13.494-19.205,9.811-30.398l-48.61-147.54L500.7,226.895
          C510.262,220.042,514.298,207.792,510.698,196.593z"/>
                                                                                                    </g>
                                                                                               </svg>
                                                                                               <svg height="800px" width="800px" version="1.1" id="_x32_"
                                                                                                    viewBox="0 0 512 512" fill="yellow">
                                                                                                    <g>
                                                                                                         <path class="st0" d="M510.698,196.593c-3.61-11.2-14.034-18.795-25.794-18.795H329.21L281.791,30.155
          c-3.599-11.2-14.018-18.808-25.791-18.808c-11.772,0-22.192,7.608-25.791,18.808l-47.418,147.642H27.097
          c-11.761,0-22.185,7.594-25.795,18.795c-3.599,11.2,0.436,23.449,9.999,30.302l126.246,90.643l-48.598,147.54
          c-3.694,11.193,0.278,23.47,9.801,30.398c9.529,6.926,22.44,6.897,31.94-0.058L256,403.594l125.312,91.824
          c9.5,6.956,22.411,6.985,31.941,0.058c9.522-6.927,13.494-19.205,9.811-30.398l-48.61-147.54L500.7,226.895
          C510.262,220.042,514.298,207.792,510.698,196.593z"/>
                                                                                                    </g>
                                                                                               </svg>
                                                                                               <svg height="800px" width="800px" version="1.1" id="_x32_"
                                                                                                    viewBox="0 0 512 512" fill="gray">
                                                                                                    <g>
                                                                                                         <path class="st0" d="M510.698,196.593c-3.61-11.2-14.034-18.795-25.794-18.795H329.21L281.791,30.155
          c-3.599-11.2-14.018-18.808-25.791-18.808c-11.772,0-22.192,7.608-25.791,18.808l-47.418,147.642H27.097
          c-11.761,0-22.185,7.594-25.795,18.795c-3.599,11.2,0.436,23.449,9.999,30.302l126.246,90.643l-48.598,147.54
          c-3.694,11.193,0.278,23.47,9.801,30.398c9.529,6.926,22.44,6.897,31.94-0.058L256,403.594l125.312,91.824
          c9.5,6.956,22.411,6.985,31.941,0.058c9.522-6.927,13.494-19.205,9.811-30.398l-48.61-147.54L500.7,226.895
          C510.262,220.042,514.298,207.792,510.698,196.593z"/>
                                                                                                    </g>
                                                                                               </svg>
                                                                                               <svg height="800px" width="800px" version="1.1" id="_x32_"
                                                                                                    viewBox="0 0 512 512" fill="gray">
                                                                                                    <g>
                                                                                                         <path class="st0" d="M510.698,196.593c-3.61-11.2-14.034-18.795-25.794-18.795H329.21L281.791,30.155
          c-3.599-11.2-14.018-18.808-25.791-18.808c-11.772,0-22.192,7.608-25.791,18.808l-47.418,147.642H27.097
          c-11.761,0-22.185,7.594-25.795,18.795c-3.599,11.2,0.436,23.449,9.999,30.302l126.246,90.643l-48.598,147.54
          c-3.694,11.193,0.278,23.47,9.801,30.398c9.529,6.926,22.44,6.897,31.94-0.058L256,403.594l125.312,91.824
          c9.5,6.956,22.411,6.985,31.941,0.058c9.522-6.927,13.494-19.205,9.811-30.398l-48.61-147.54L500.7,226.895
          C510.262,220.042,514.298,207.792,510.698,196.593z"/>
                                                                                                    </g>
                                                                                               </svg>
                                                                                               <svg height="800px" width="800px" version="1.1" id="_x32_"
                                                                                                    viewBox="0 0 512 512" fill="gray">
                                                                                                    <g>
                                                                                                         <path class="st0" d="M510.698,196.593c-3.61-11.2-14.034-18.795-25.794-18.795H329.21L281.791,30.155
          c-3.599-11.2-14.018-18.808-25.791-18.808c-11.772,0-22.192,7.608-25.791,18.808l-47.418,147.642H27.097
          c-11.761,0-22.185,7.594-25.795,18.795c-3.599,11.2,0.436,23.449,9.999,30.302l126.246,90.643l-48.598,147.54
          c-3.694,11.193,0.278,23.47,9.801,30.398c9.529,6.926,22.44,6.897,31.94-0.058L256,403.594l125.312,91.824
          c9.5,6.956,22.411,6.985,31.941,0.058c9.522-6.927,13.494-19.205,9.811-30.398l-48.61-147.54L500.7,226.895
          C510.262,220.042,514.298,207.792,510.698,196.593z"/>
                                                                                                    </g>
                                                                                               </svg>
                                                                                          </>
                                                                                          : hall.total_rate >= 3 && hall.total_rate < 4 ?
                                                                                               <>
                                                                                                    <svg height="800px" width="800px" version="1.1" id="_x32_"
                                                                                                         viewBox="0 0 512 512" fill="yellow">
                                                                                                         <g>
                                                                                                              <path class="st0" d="M510.698,196.593c-3.61-11.2-14.034-18.795-25.794-18.795H329.21L281.791,30.155
          c-3.599-11.2-14.018-18.808-25.791-18.808c-11.772,0-22.192,7.608-25.791,18.808l-47.418,147.642H27.097
          c-11.761,0-22.185,7.594-25.795,18.795c-3.599,11.2,0.436,23.449,9.999,30.302l126.246,90.643l-48.598,147.54
          c-3.694,11.193,0.278,23.47,9.801,30.398c9.529,6.926,22.44,6.897,31.94-0.058L256,403.594l125.312,91.824
          c9.5,6.956,22.411,6.985,31.941,0.058c9.522-6.927,13.494-19.205,9.811-30.398l-48.61-147.54L500.7,226.895
          C510.262,220.042,514.298,207.792,510.698,196.593z"/>
                                                                                                         </g>
                                                                                                    </svg>
                                                                                                    <svg height="800px" width="800px" version="1.1" id="_x32_"
                                                                                                         viewBox="0 0 512 512" fill="yellow">
                                                                                                         <g>
                                                                                                              <path class="st0" d="M510.698,196.593c-3.61-11.2-14.034-18.795-25.794-18.795H329.21L281.791,30.155
          c-3.599-11.2-14.018-18.808-25.791-18.808c-11.772,0-22.192,7.608-25.791,18.808l-47.418,147.642H27.097
          c-11.761,0-22.185,7.594-25.795,18.795c-3.599,11.2,0.436,23.449,9.999,30.302l126.246,90.643l-48.598,147.54
          c-3.694,11.193,0.278,23.47,9.801,30.398c9.529,6.926,22.44,6.897,31.94-0.058L256,403.594l125.312,91.824
          c9.5,6.956,22.411,6.985,31.941,0.058c9.522-6.927,13.494-19.205,9.811-30.398l-48.61-147.54L500.7,226.895
          C510.262,220.042,514.298,207.792,510.698,196.593z"/>
                                                                                                         </g>
                                                                                                    </svg>
                                                                                                    <svg height="800px" width="800px" version="1.1" id="_x32_"
                                                                                                         viewBox="0 0 512 512" fill="yellow">
                                                                                                         <g>
                                                                                                              <path class="st0" d="M510.698,196.593c-3.61-11.2-14.034-18.795-25.794-18.795H329.21L281.791,30.155
          c-3.599-11.2-14.018-18.808-25.791-18.808c-11.772,0-22.192,7.608-25.791,18.808l-47.418,147.642H27.097
          c-11.761,0-22.185,7.594-25.795,18.795c-3.599,11.2,0.436,23.449,9.999,30.302l126.246,90.643l-48.598,147.54
          c-3.694,11.193,0.278,23.47,9.801,30.398c9.529,6.926,22.44,6.897,31.94-0.058L256,403.594l125.312,91.824
          c9.5,6.956,22.411,6.985,31.941,0.058c9.522-6.927,13.494-19.205,9.811-30.398l-48.61-147.54L500.7,226.895
          C510.262,220.042,514.298,207.792,510.698,196.593z"/>
                                                                                                         </g>
                                                                                                    </svg>
                                                                                                    <svg height="800px" width="800px" version="1.1" id="_x32_"
                                                                                                         viewBox="0 0 512 512" fill="gray">
                                                                                                         <g>
                                                                                                              <path class="st0" d="M510.698,196.593c-3.61-11.2-14.034-18.795-25.794-18.795H329.21L281.791,30.155
          c-3.599-11.2-14.018-18.808-25.791-18.808c-11.772,0-22.192,7.608-25.791,18.808l-47.418,147.642H27.097
          c-11.761,0-22.185,7.594-25.795,18.795c-3.599,11.2,0.436,23.449,9.999,30.302l126.246,90.643l-48.598,147.54
          c-3.694,11.193,0.278,23.47,9.801,30.398c9.529,6.926,22.44,6.897,31.94-0.058L256,403.594l125.312,91.824
          c9.5,6.956,22.411,6.985,31.941,0.058c9.522-6.927,13.494-19.205,9.811-30.398l-48.61-147.54L500.7,226.895
          C510.262,220.042,514.298,207.792,510.698,196.593z"/>
                                                                                                         </g>
                                                                                                    </svg>
                                                                                                    <svg height="800px" width="800px" version="1.1" id="_x32_"
                                                                                                         viewBox="0 0 512 512" fill="gray">
                                                                                                         <g>
                                                                                                              <path class="st0" d="M510.698,196.593c-3.61-11.2-14.034-18.795-25.794-18.795H329.21L281.791,30.155
          c-3.599-11.2-14.018-18.808-25.791-18.808c-11.772,0-22.192,7.608-25.791,18.808l-47.418,147.642H27.097
          c-11.761,0-22.185,7.594-25.795,18.795c-3.599,11.2,0.436,23.449,9.999,30.302l126.246,90.643l-48.598,147.54
          c-3.694,11.193,0.278,23.47,9.801,30.398c9.529,6.926,22.44,6.897,31.94-0.058L256,403.594l125.312,91.824
          c9.5,6.956,22.411,6.985,31.941,0.058c9.522-6.927,13.494-19.205,9.811-30.398l-48.61-147.54L500.7,226.895
          C510.262,220.042,514.298,207.792,510.698,196.593z"/>
                                                                                                         </g>
                                                                                                    </svg>
                                                                                               </>
                                                                                               : hall.total_rate >= 4 && hall.total_rate < 5 ?
                                                                                                    <>
                                                                                                         <svg height="800px" width="800px" version="1.1" id="_x32_"
                                                                                                              viewBox="0 0 512 512" fill="yellow">
                                                                                                              <g>
                                                                                                                   <path class="st0" d="M510.698,196.593c-3.61-11.2-14.034-18.795-25.794-18.795H329.21L281.791,30.155
          c-3.599-11.2-14.018-18.808-25.791-18.808c-11.772,0-22.192,7.608-25.791,18.808l-47.418,147.642H27.097
          c-11.761,0-22.185,7.594-25.795,18.795c-3.599,11.2,0.436,23.449,9.999,30.302l126.246,90.643l-48.598,147.54
          c-3.694,11.193,0.278,23.47,9.801,30.398c9.529,6.926,22.44,6.897,31.94-0.058L256,403.594l125.312,91.824
          c9.5,6.956,22.411,6.985,31.941,0.058c9.522-6.927,13.494-19.205,9.811-30.398l-48.61-147.54L500.7,226.895
          C510.262,220.042,514.298,207.792,510.698,196.593z"/>
                                                                                                              </g>
                                                                                                         </svg>
                                                                                                         <svg height="800px" width="800px" version="1.1" id="_x32_"
                                                                                                              viewBox="0 0 512 512" fill="yellow">
                                                                                                              <g>
                                                                                                                   <path class="st0" d="M510.698,196.593c-3.61-11.2-14.034-18.795-25.794-18.795H329.21L281.791,30.155
          c-3.599-11.2-14.018-18.808-25.791-18.808c-11.772,0-22.192,7.608-25.791,18.808l-47.418,147.642H27.097
          c-11.761,0-22.185,7.594-25.795,18.795c-3.599,11.2,0.436,23.449,9.999,30.302l126.246,90.643l-48.598,147.54
          c-3.694,11.193,0.278,23.47,9.801,30.398c9.529,6.926,22.44,6.897,31.94-0.058L256,403.594l125.312,91.824
          c9.5,6.956,22.411,6.985,31.941,0.058c9.522-6.927,13.494-19.205,9.811-30.398l-48.61-147.54L500.7,226.895
          C510.262,220.042,514.298,207.792,510.698,196.593z"/>
                                                                                                              </g>
                                                                                                         </svg>
                                                                                                         <svg height="800px" width="800px" version="1.1" id="_x32_"
                                                                                                              viewBox="0 0 512 512" fill="yellow">
                                                                                                              <g>
                                                                                                                   <path class="st0" d="M510.698,196.593c-3.61-11.2-14.034-18.795-25.794-18.795H329.21L281.791,30.155
          c-3.599-11.2-14.018-18.808-25.791-18.808c-11.772,0-22.192,7.608-25.791,18.808l-47.418,147.642H27.097
          c-11.761,0-22.185,7.594-25.795,18.795c-3.599,11.2,0.436,23.449,9.999,30.302l126.246,90.643l-48.598,147.54
          c-3.694,11.193,0.278,23.47,9.801,30.398c9.529,6.926,22.44,6.897,31.94-0.058L256,403.594l125.312,91.824
          c9.5,6.956,22.411,6.985,31.941,0.058c9.522-6.927,13.494-19.205,9.811-30.398l-48.61-147.54L500.7,226.895
          C510.262,220.042,514.298,207.792,510.698,196.593z"/>
                                                                                                              </g>
                                                                                                         </svg>
                                                                                                         <svg height="800px" width="800px" version="1.1" id="_x32_"
                                                                                                              viewBox="0 0 512 512" fill="yellow">
                                                                                                              <g>
                                                                                                                   <path class="st0" d="M510.698,196.593c-3.61-11.2-14.034-18.795-25.794-18.795H329.21L281.791,30.155
          c-3.599-11.2-14.018-18.808-25.791-18.808c-11.772,0-22.192,7.608-25.791,18.808l-47.418,147.642H27.097
          c-11.761,0-22.185,7.594-25.795,18.795c-3.599,11.2,0.436,23.449,9.999,30.302l126.246,90.643l-48.598,147.54
          c-3.694,11.193,0.278,23.47,9.801,30.398c9.529,6.926,22.44,6.897,31.94-0.058L256,403.594l125.312,91.824
          c9.5,6.956,22.411,6.985,31.941,0.058c9.522-6.927,13.494-19.205,9.811-30.398l-48.61-147.54L500.7,226.895
          C510.262,220.042,514.298,207.792,510.698,196.593z"/>
                                                                                                              </g>
                                                                                                         </svg>
                                                                                                         <svg height="800px" width="800px" version="1.1" id="_x32_"
                                                                                                              viewBox="0 0 512 512" fill="gray">
                                                                                                              <g>
                                                                                                                   <path class="st0" d="M510.698,196.593c-3.61-11.2-14.034-18.795-25.794-18.795H329.21L281.791,30.155
          c-3.599-11.2-14.018-18.808-25.791-18.808c-11.772,0-22.192,7.608-25.791,18.808l-47.418,147.642H27.097
          c-11.761,0-22.185,7.594-25.795,18.795c-3.599,11.2,0.436,23.449,9.999,30.302l126.246,90.643l-48.598,147.54
          c-3.694,11.193,0.278,23.47,9.801,30.398c9.529,6.926,22.44,6.897,31.94-0.058L256,403.594l125.312,91.824
          c9.5,6.956,22.411,6.985,31.941,0.058c9.522-6.927,13.494-19.205,9.811-30.398l-48.61-147.54L500.7,226.895
          C510.262,220.042,514.298,207.792,510.698,196.593z"/>
                                                                                                              </g>
                                                                                                         </svg>
                                                                                                    </>
                                                                                                    :
                                                                                                    <>
                                                                                                         <svg height="800px" width="800px" version="1.1" id="_x32_"
                                                                                                              viewBox="0 0 512 512" fill="yellow">
                                                                                                              <g>
                                                                                                                   <path class="st0" d="M510.698,196.593c-3.61-11.2-14.034-18.795-25.794-18.795H329.21L281.791,30.155
          c-3.599-11.2-14.018-18.808-25.791-18.808c-11.772,0-22.192,7.608-25.791,18.808l-47.418,147.642H27.097
          c-11.761,0-22.185,7.594-25.795,18.795c-3.599,11.2,0.436,23.449,9.999,30.302l126.246,90.643l-48.598,147.54
          c-3.694,11.193,0.278,23.47,9.801,30.398c9.529,6.926,22.44,6.897,31.94-0.058L256,403.594l125.312,91.824
          c9.5,6.956,22.411,6.985,31.941,0.058c9.522-6.927,13.494-19.205,9.811-30.398l-48.61-147.54L500.7,226.895
          C510.262,220.042,514.298,207.792,510.698,196.593z"/>
                                                                                                              </g>
                                                                                                         </svg>
                                                                                                         <svg height="800px" width="800px" version="1.1" id="_x32_"
                                                                                                              viewBox="0 0 512 512" fill="yellow">
                                                                                                              <g>
                                                                                                                   <path class="st0" d="M510.698,196.593c-3.61-11.2-14.034-18.795-25.794-18.795H329.21L281.791,30.155
          c-3.599-11.2-14.018-18.808-25.791-18.808c-11.772,0-22.192,7.608-25.791,18.808l-47.418,147.642H27.097
          c-11.761,0-22.185,7.594-25.795,18.795c-3.599,11.2,0.436,23.449,9.999,30.302l126.246,90.643l-48.598,147.54
          c-3.694,11.193,0.278,23.47,9.801,30.398c9.529,6.926,22.44,6.897,31.94-0.058L256,403.594l125.312,91.824
          c9.5,6.956,22.411,6.985,31.941,0.058c9.522-6.927,13.494-19.205,9.811-30.398l-48.61-147.54L500.7,226.895
          C510.262,220.042,514.298,207.792,510.698,196.593z"/>
                                                                                                              </g>
                                                                                                         </svg>
                                                                                                         <svg height="800px" width="800px" version="1.1" id="_x32_"
                                                                                                              viewBox="0 0 512 512" fill="yellow">
                                                                                                              <g>
                                                                                                                   <path class="st0" d="M510.698,196.593c-3.61-11.2-14.034-18.795-25.794-18.795H329.21L281.791,30.155
          c-3.599-11.2-14.018-18.808-25.791-18.808c-11.772,0-22.192,7.608-25.791,18.808l-47.418,147.642H27.097
          c-11.761,0-22.185,7.594-25.795,18.795c-3.599,11.2,0.436,23.449,9.999,30.302l126.246,90.643l-48.598,147.54
          c-3.694,11.193,0.278,23.47,9.801,30.398c9.529,6.926,22.44,6.897,31.94-0.058L256,403.594l125.312,91.824
          c9.5,6.956,22.411,6.985,31.941,0.058c9.522-6.927,13.494-19.205,9.811-30.398l-48.61-147.54L500.7,226.895
          C510.262,220.042,514.298,207.792,510.698,196.593z"/>
                                                                                                              </g>
                                                                                                         </svg>
                                                                                                         <svg height="800px" width="800px" version="1.1" id="_x32_"
                                                                                                              viewBox="0 0 512 512" fill="yellow">
                                                                                                              <g>
                                                                                                                   <path class="st0" d="M510.698,196.593c-3.61-11.2-14.034-18.795-25.794-18.795H329.21L281.791,30.155
          c-3.599-11.2-14.018-18.808-25.791-18.808c-11.772,0-22.192,7.608-25.791,18.808l-47.418,147.642H27.097
          c-11.761,0-22.185,7.594-25.795,18.795c-3.599,11.2,0.436,23.449,9.999,30.302l126.246,90.643l-48.598,147.54
          c-3.694,11.193,0.278,23.47,9.801,30.398c9.529,6.926,22.44,6.897,31.94-0.058L256,403.594l125.312,91.824
          c9.5,6.956,22.411,6.985,31.941,0.058c9.522-6.927,13.494-19.205,9.811-30.398l-48.61-147.54L500.7,226.895
          C510.262,220.042,514.298,207.792,510.698,196.593z"/>
                                                                                                              </g>
                                                                                                         </svg>
                                                                                                         <svg height="800px" width="800px" version="1.1" id="_x32_"
                                                                                                              viewBox="0 0 512 512" fill="yellow">
                                                                                                              <g>
                                                                                                                   <path class="st0" d="M510.698,196.593c-3.61-11.2-14.034-18.795-25.794-18.795H329.21L281.791,30.155
          c-3.599-11.2-14.018-18.808-25.791-18.808c-11.772,0-22.192,7.608-25.791,18.808l-47.418,147.642H27.097
          c-11.761,0-22.185,7.594-25.795,18.795c-3.599,11.2,0.436,23.449,9.999,30.302l126.246,90.643l-48.598,147.54
          c-3.694,11.193,0.278,23.47,9.801,30.398c9.529,6.926,22.44,6.897,31.94-0.058L256,403.594l125.312,91.824
          c9.5,6.956,22.411,6.985,31.941,0.058c9.522-6.927,13.494-19.205,9.811-30.398l-48.61-147.54L500.7,226.895
          C510.262,220.042,514.298,207.792,510.698,196.593z"/>
                                                                                                              </g>
                                                                                                         </svg>
                                                                                                    </>
                                                                      }
                                                                 </div>
                                                            </div>
                                                       )
                                                  }
                                             </>
                                   }
                              </div>
                         </>
               }
               <Toaster />
          </section>
     );
}

export default SetupEventDetails;