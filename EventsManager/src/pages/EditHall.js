import React, { useEffect, useRef, useState } from "react";
import "../styles/default.css";
import "../styles/edit_hall.css";
import image from "../background/government.png";
import { useNavigate, useParams } from "react-router-dom";
import toast, { Toaster } from "react-hot-toast";
import { Spinner } from "react-bootstrap";

function EditHall() {
     const host = `${process.env.REACT_APP_API_HOST}`;
     const imageHost = `${process.env.REACT_APP_HOST}`;
     const navigate = useNavigate();
     const [waitChecking, setWaitChecking] = useState(true);
     const [hall, setHall] = useState({});
     const [images, setImages] = useState([]);
     const param = useParams();
     const [waitDelete, setWaitDelete] = useState(false);
     const [imageId, setImageId] = useState("");
     const hallName = useRef(null);
     const seatsNumber = useRef(null);
     const location = useRef(null);
     const description = useRef(null);
     const [hallImages, setHallImages] = useState([]);
     const [wait, setWait] = useState(false);

     function UploadMultipleImages(files) {
          const imageInput = document.getElementById('image-input');
          const imageContainer = document.getElementById('image-container');
          let filesArray = [];

          filesArray = Array.from(files);
          displayImages(filesArray);
          setHallImages(filesArray);

          function displayImages(files) {
               imageContainer.innerHTML = '';

               files.forEach((file, index) => {
                    const reader = new FileReader();
                    reader.onload = (e) => {
                         const imageWrapper = document.createElement('div');
                         const separator = document.createElement('div');
                         imageWrapper.classList.add('image-wrapper');
                         separator.classList.add('image-separator');
                         const img = document.createElement('img');
                         img.src = e.target.result;

                         const removeBtn = document.createElement('button');
                         removeBtn.textContent = 'x';
                         removeBtn.classList.add('remove-btn');
                         removeBtn.addEventListener('click', () => {
                              filesArray.splice(index, 1);
                              updateInputFiles();
                              displayImages(filesArray);
                         });

                         imageWrapper.appendChild(img);
                         imageWrapper.appendChild(removeBtn);
                         imageContainer.appendChild(imageWrapper);
                         imageContainer.appendChild(separator);
                    };
                    reader.readAsDataURL(file);
               });
          }

          function updateInputFiles() {
               const dataTransfer = new DataTransfer();
               filesArray.forEach(file => dataTransfer.items.add(file));
               imageInput.files = dataTransfer.files;
          }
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
               }
          } else if (result.status == 502) {
               navigate('/login');
          }

          setWaitChecking(false);
     }

     const GetHall = async () => {
          let result = await fetch(host + '/halls/' + param.id, {
               method: "GET",
               headers: {
                    'Authorization': 'Bearer ' + localStorage.getItem('token'),
               }
          });

          if (result.status == 200) {
               result = await result.json();
               setHall(result.data);
               setImages(result.data.images);
          }
     }

     useEffect(() => {
          CheckLoging();
          GetHall();
     }, []);

     const DeleteImage = async (id) => {
          setImageId(id);
          setWaitDelete(true);

          let result = await fetch(host + '/halls/image/' + id, {
               method: "DELETE",
               headers: {
                    'Authorization': 'Bearer ' + localStorage.getItem('token')
               }
          });

          if (result.status == 200) {
               document.getElementById('image-input').files = null;
               result = await result.json();
               GetHall();

               toast.success(result.success);
          }

          setWaitDelete(false);
     }

     const UpdateHall = async () => {
          setWait(true);

          const formData = new FormData();
          formData.append('hall_name', hallName.current.value);
          formData.append('seats_number', seatsNumber.current.value);
          formData.append('location', location.current.value);
          formData.append('description', description.current.value);
          hallImages.forEach((image) => {
               formData.append("images[]", image);
          });

          let result = await fetch(host + '/halls/' + param.id, {
               method: "POST",
               body: formData,
               headers: {
                    'Accept': 'application/json',
                    'Authorization': 'Bearer ' + localStorage.getItem('token')
               }
          });

          if (result.status == 200) {
               UploadMultipleImages([]);
               result = await result.json();
               GetHall();
               toast.success(result.success);
          } else if (result.status == 422) {
               result = await result.json();

               if (result.errors?.hall_name) {
                    toast.error(result.errors.hall_name);
               } else if (result.errors?.seats_number) {
                    toast.error(result.errors.seats_number);
               } else if (result.errors?.location) {
                    toast.error(result.errors.location);
               } else if (result.errors?.description) {
                    toast.error(result.errors.description);
               }
          }

          setWait(false);
     }

     return (
          <section className="edit-hall-section">
               {
                    waitChecking ?
                         <div className="spinner-container">
                              <Spinner animation="border" className="spinner" />
                         </div>
                         :
                         <>
                              <h1 className="title">Edit Event Hall</h1>
                              <form>
                                   <div className="input-container">
                                        <div className="container">
                                             <div className="input-title">Hall Name</div>
                                             <input ref={hallName} type="text" placeholder="Enter hall name here" defaultValue={hall.hall_name} />
                                        </div>
                                        <div className="container">
                                             <div className="input-title">Seats Number</div>
                                             <input ref={seatsNumber} type="number" placeholder="Enter seats number here" defaultValue={hall.seats_number} />
                                        </div>
                                   </div>
                                   <div className="input-title">Location</div>
                                   <input ref={location} type="text" placeholder="Enter hall location here" defaultValue={hall.location} />
                                   <div className="input-title">Description</div>
                                   <textarea ref={description} defaultValue={hall.description}>{hall.description}</textarea>
                                   <div className="image-input-container">
                                        <input onChange={(e) => UploadMultipleImages(e.target.files)} id="image-input" type="file" multiple accept="image/*" />
                                        <svg width="800px" height="800px" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">

                                             <rect x="0" fill="none" width="24" height="24" />

                                             <g>

                                                  <path d="M23 4v2h-3v3h-2V6h-3V4h3V1h2v3h3zm-8.5 7c.828 0 1.5-.672 1.5-1.5S15.328 8 14.5 8 13 8.672 13 9.5s.672 1.5 1.5 1.5zm3.5 3.234l-.513-.57c-.794-.885-2.18-.885-2.976 0l-.655.73L9 9l-3 3.333V6h7V4H6c-1.105 0-2 .895-2 2v12c0 1.105.895 2 2 2h12c1.105 0 2-.895 2-2v-7h-2v3.234z" />

                                             </g>

                                        </svg>
                                   </div>
                                   <div id="image-container" className="image-container"></div>
                                   <div className="images">
                                        {
                                             images.map((image, index) =>
                                                  <div key={index} className="container">
                                                       <img src={imageHost + '/' + image.image} />
                                                       <button type="button" className="remove-btn" onClick={() => DeleteImage(image.id)}>
                                                            {
                                                                 waitDelete && imageId == image.id ?
                                                                      <Spinner className="spinner" animation="border" variant="light" />
                                                                      :
                                                                      <>x</>
                                                            }
                                                       </button>
                                                  </div>
                                             )
                                        }
                                   </div>
                                   <button onClick={() => UpdateHall()} type="button">
                                        {
                                             wait ?
                                                  <Spinner animation="border" variant="light" />
                                                  :
                                                  <>Save Changes</>
                                        }
                                   </button>
                              </form>
                         </>
               }

               <Toaster />
          </section>
     );
}

export default EditHall;