import React, { useEffect, useRef, useState } from "react";
import "../styles/default.css";
import "../styles/hall_options.css";
import { useNavigate, useParams } from "react-router-dom";
import { Spinner } from "react-bootstrap";
import toast, { Toaster } from "react-hot-toast";

function HallOptions() {
     const host = `${process.env.REACT_APP_API_HOST}`;
     const navigate = useNavigate();
     const param = useParams();
     const [waitChecking, setWaitChecking] = useState(true);
     const [options, setOptions] = useState([]);
     const [option, setOption] = useState("");
     const [waitCreate, setWaitCreate] = useState(false);
     const [waitEdit, setWaitEdit] = useState(false);
     const [optionId, setOptionId] = useState('');
     const optionRef = useRef(null);
     const [waitDelete, setWaitDelete] = useState(false);
     const [profile, setProfile] = useState({});

     const OpenAddOption = () => {
          var addOptionContainer = document.getElementById("add-option-container");
          addOptionContainer.style.display = 'block';
          document.getElementById('option-input').value = null;
     }

     const CloseAddOption = () => {
          var addOptionContainer = document.getElementById("add-option-container");
          document.getElementById('option-input').value = null;
          addOptionContainer.style.display = 'none';
     }

     const OpenUpdateOption = (value, id) => {
          var editOptionContainer = document.getElementById("edit-option-container");
          editOptionContainer.style.display = 'block';
          document.getElementById('option-input-update').value = value;
          setOptionId(id);
     }

     const CloseUpdateOption = () => {
          var editOptionContainer = document.getElementById("edit-option-container");
          document.getElementById('option-input-update').value = null;
          editOptionContainer.style.display = 'none';
          setOptionId('');
     }

     const CheckLoging = async () => {
          let result = await fetch(host + '/profile', {
               method: "GET",
               headers: {
                    'Authorization': 'Bearer ' + localStorage.getItem('token')
               }
          });

          if (result.status == 200) {
               result = await result.json();
               if (result.data.account_type == 'regular_user') {
                    navigate(-1);
               } else {
                    setProfile(result.data);
                    GetOptions();
               }
          } else if (result.status == 502) {
               navigate('/login');
          }

          setWaitChecking(false);
     }

     const GetOptions = async () => {
          let result = await fetch(host + '/options/' + param.id, {
               method: "GET",
               headers: {
                    'Authorization': 'Bearer ' + localStorage.getItem('token')
               }
          });

          if (result.status == 200) {
               result = await result.json();
               setOptions(result.data);
               console.log(options);
          }
     }

     const CreateOption = async () => {
          setWaitCreate(true);

          const formData = new FormData();
          formData.append("option", option);

          let result = await fetch(host + '/options/' + param.id, {
               method: "POST",
               body: formData,
               headers: {
                    'Authorization': 'Bearer ' + localStorage.getItem('token'),
                    'Accept': 'application/json'
               }
          });

          if (result.status == 201) {
               result = await result.json();
               toast.success(result.success);
               GetOptions();
               CloseAddOption();
          } else if (result.status == 422) {
               result = await result.json();
               if (result.errors?.option) {
                    toast.error(result.errors.option);
               }
          }

          setWaitCreate(false);
     }

     const UpdateOption = async () => {
          setWaitEdit(true);

          const formData = new FormData();
          formData.append('option', optionRef.current.value);

          let result = await fetch(host + '/options/option/' + optionId, {
               method: 'POST',
               body: formData,
               headers: {
                    'Accept': 'application/json',
                    'Authorization': 'Bearer ' + localStorage.getItem('token')
               }
          });

          if (result.status == 200) {
               result = await result.json();
               toast.success(result.success);
               GetOptions();
               CloseUpdateOption();
          } else if (result.status == 422) {
               result = await result.json();

               if (result.errors?.option) {
                    toast.error(result.errors.option);
               }
          }

          setWaitEdit(false);
     }

     const DeleteOption = async (id) => {
          setOptionId(id);
          setWaitDelete(true);

          let result = await fetch(host + '/options/' + id, {
               method: "DELETE",
               headers: {
                    'Authorization': 'Bearer ' + localStorage.getItem('token')
               }
          });

          if (result.status == 200) {
               result = await result.json();
               GetOptions();
               toast.success(result.success);
          }

          setWaitDelete(false);
     }

     useEffect(() => {
          CheckLoging();
     }, []);

     return (
          <section className="hall-options-section">
               {
                    waitChecking ?
                         <div className="spinner-container">
                              <Spinner animation="border" className="spinner" />
                         </div>
                         :
                         <>
                              <h1 className="title">Hall Options</h1>
                              <hr />
                              <div className="options-container">
                                   {
                                        options.map((option, index) =>
                                             <div key={index} className="option">
                                                  <div className="option-title">{option.option}</div>
                                                  <div className="btn-container">
                                                       <button className="btn btn-edit" onClick={() => OpenUpdateOption(option.option, option.id)}>Edit Option</button>
                                                       <button className="btn btn-delete" onClick={() => DeleteOption(option.id)}>
                                                            {
                                                                 waitDelete && optionId == option.id ?
                                                                      <Spinner animation="border" variant="light" />
                                                                      :
                                                                      <>Delete Option</>
                                                            }
                                                       </button>
                                                  </div>
                                             </div>
                                        )
                                   }

                              </div>
                              {
                                   profile.account_type == 'service_provider' &&
                                   <button onClick={() => OpenAddOption()} className="add-btn">+</button>
                              }
                              <div id="add-option-container" className="add-option-container">
                                   <form>
                                        <div className="input-title">Option Name</div>
                                        <input id="option-input" type="text" placeholder="Enter option name here" onChange={(e) => setOption(e.target.value)} />
                                        <div className="btn-container">
                                             <button className="add" type="button" onClick={() => CreateOption()}>
                                                  {
                                                       waitCreate ?
                                                            <Spinner animation="border" variant="light" />
                                                            :
                                                            <>Add</>
                                                  }
                                             </button>
                                             <button onClick={() => CloseAddOption()} className="cancel" type="button">Cancel</button>
                                        </div>
                                   </form>
                              </div>
                              <div id="edit-option-container" className="add-option-container">
                                   <form>
                                        <div className="input-title">Option Name</div>
                                        <input id="option-input-update" type="text" placeholder="Enter option name here" ref={optionRef} />
                                        <div className="btn-container">
                                             <button className="add" type="button" onClick={() => UpdateOption()}>
                                                  {
                                                       waitEdit ?
                                                            <Spinner animation="border" variant="light" />
                                                            :
                                                            <>Edit</>
                                                  }
                                             </button>
                                             <button onClick={() => CloseUpdateOption()} className="cancel" type="button">Cancel</button>
                                        </div>
                                   </form>
                              </div>
                         </>
               }
               <Toaster />
          </section>
     );
}

export default HallOptions;