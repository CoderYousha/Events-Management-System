import React, { useEffect, useState } from "react";
import "../styles/default.css";
import "../styles/welcome.css";
import { useNavigate } from "react-router-dom";
import { Spinner } from "react-bootstrap";

function Welcome() {
     const host = `${process.env.REACT_APP_API_HOST}`;
     const navigate = useNavigate();
     const [waitChecking, setWaitChecking] = useState(true);
     const [profile, setProfile] = useState({});
     const [wait, setWait] = useState(false);

     const CheckLoging = async () => {
          let result = await fetch(host + '/profile', {
               method: "GET",
               headers: {
                    'Authorization': 'Bearer ' + localStorage.getItem('token')
               }
          });

          if (result.status == 200) {
               result = await result.json();
               setProfile(result.data);
          } else if (result.status == 502) {
               setProfile(null);
          }

          setWaitChecking(false);
     }

     useEffect(() => {
          CheckLoging();
     }, []);

     const Logout = async () => {
          setWait(true);

          let result = await fetch(host + '/logout', {
               method: "POST",
               headers: {
                    'Authorization': 'Bearer ' + localStorage.getItem('token')
               }
          });

          if (result.status == 200) {
               localStorage.removeItem('token');
               navigate('/login');
          }

          setWait(false);
     }

     return (
          <section className="welcome-section">
               {
                    waitChecking ?
                         <div className="spinner-container">
                              <Spinner className="spinner" animation="border" />
                         </div>
                         :
                         <>
                              <header>
                                   <h2 className="header-title">Events</h2>
                                   <div className="options">
                                        {
                                             !profile ?
                                                  <>
                                                       <div onClick={() => navigate('/register')}>Register</div>
                                                       <div onClick={() => navigate('/login')} className="login-option">Login</div>
                                                  </>
                                                  :
                                                  <div onClick={() => Logout()} className="login-option">
                                                       {
                                                            wait ?
                                                                 <Spinner animation="border" variant="light" style={{ width: '20px', height: '20px' }} />
                                                                 :
                                                                 <>Logout</>
                                                       }
                                                  </div>
                                        }

                                   </div>
                              </header>
                              <div className="title">
                                   <div className="title1">Because your events</div>
                                   <div className="title2">deserve the best</div>
                              </div>
                              <div className="description">
                                   A platform that helps you organize your events with ease and professionalism. Whether it's a wedding, a conference, or any special event, we provide you with the tools you need to plan every detail meticulously, monitor time, and coordinate arrangements and services. Because you deserve the best, we strive to provide a successful experience.
                              </div>
                              {
                                   profile && profile.account_type == "regular_user" ?
                                        <button className="create-event-btn">Create Your Event Now</button>
                                        :
                                        ''
                              }
                              <div className="properties-title">
                                   <div className="properties-title1">The Most Important Features We Offer You to</div>
                                   <div className="properties-title2">Make Your Event Special</div>
                              </div>
                              <div className="properties-div">
                                   <div className="property-box">
                                        <div className="image">
                                             <svg fill="white" version="1.1" id="Capa_1"
                                                  viewBox="0 0 58.009 58.009">
                                                  <g>
                                                       <g>
                                                            <path d="M4,51.504h50c0.552,0,1-0.447,1-1v-9c0-0.553-0.448-1-1-1h-6v-26c0-0.553-0.448-1-1-1H30v-4h5c0.552,0,1-0.447,1-1v-3
			c0-0.553-0.448-1-1-1h-5v-2h-2v3v3v5H11c-0.552,0-1,0.447-1,1v26H4c-0.552,0-1,0.447-1,1v9C3,51.057,3.448,51.504,4,51.504z
			 M34,6.504v1h-4v-1H34z M12,15.504h16h2h16v25h-3v-23h-2v23h-3v-23h-2v23h-3v-23h-2v23h-4v-23h-2v23h-3v-23h-2v23h-3v-23h-2v23h-3
			V15.504z M5,42.504h6h4v0.021h2v-0.021h3v0.021h2v-0.021h3v0.021h2v-0.021h4v0.021h2v-0.021h3v0.021h2v-0.021h3v0.021h2v-0.021h4
			h6v7h-3v-5h-2v5h-3v-5h-2v5h-3v-5h-2v5h-3v-5h-2v5h-3v-5h-2v5h-3v-5h-2v5h-3v-5h-2v5h-3v-5h-2v5h-3v-5H8v5H5V42.504z"/>
                                                            <rect y="53.504" width="58.009" height="2" />
                                                       </g>
                                                  </g>
                                             </svg>
                                        </div>
                                        <div className="property-details">
                                             <div className="property-title">Halls</div>
                                             <div className="property-information">The system enables you to book a hall for your special event with ease.</div>
                                        </div>
                                   </div>
                                   <div className="property-box">
                                        <div className="image">
                                             <svg width="800px" height="800px" viewBox="0 0 16 16" xmlns="http://www.w3.org/2000/svg" fill="none">

                                                  <g fill="white" fill-rule="evenodd" clip-rule="evenodd">

                                                       <path d="M8.675 4.173a.75.75 0 00-1.35 0l-1.14 2.359-2.546.38a.75.75 0 00-.418 1.273l1.85 1.84-.437 2.6a.75.75 0 001.094.786L8 12.19l2.272 1.22a.75.75 0 001.094-.785l-.437-2.602 1.85-1.839a.75.75 0 00-.418-1.273l-2.545-.38-1.14-2.359zM7.362 7.542L8 6.222l.638 1.32a.75.75 0 00.565.415l1.459.218-1.066 1.059a.75.75 0 00-.21.656l.247 1.476-1.278-.686a.75.75 0 00-.71 0l-1.278.686.248-1.476a.75.75 0 00-.211-.656l-1.066-1.06 1.46-.217a.75.75 0 00.564-.415z" />

                                                       <path d="M12 .75a.75.75 0 00-1.5 0V1h-5V.75a.75.75 0 00-1.5 0V1H2.25A2.25 2.25 0 000 3.25v10.5A2.25 2.25 0 002.25 16h11.5A2.25 2.25 0 0016 13.75V3.25A2.25 2.25 0 0013.75 1H12V.75zm-8 2.5V2.5H2.25a.75.75 0 00-.75.75v10.5c0 .414.336.75.75.75h11.5a.75.75 0 00.75-.75V3.25a.75.75 0 00-.75-.75H12v.75a.75.75 0 01-1.5 0V2.5h-5v.75a.75.75 0 01-1.5 0z" />

                                                  </g>

                                             </svg>
                                        </div>
                                        <div className="property-details">
                                             <div className="property-title">ُEvents</div>
                                             <div className="property-information">You can create your own event on the system and fine-tune its details.</div>
                                        </div>
                                   </div>
                                   <div className="property-box">
                                        <div className="image">
                                             <svg width="800px" height="800px" viewBox="0 0 24 24" version="1.1" xmlns="http://www.w3.org/2000/svg">
                                                  <title>schedule_line</title>
                                                  <g id="页面-1" stroke="none" stroke-width="1" fill="none" fill-rule="evenodd">
                                                       <g id="Business" transform="translate(-864.000000, 0.000000)" fill-rule="nonzero">
                                                            <g id="schedule_line" transform="translate(864.000000, 0.000000)">
                                                                 <path d="M24,0 L24,24 L0,24 L0,0 L24,0 Z M12.5934901,23.257841 L12.5819402,23.2595131 L12.5108777,23.2950439 L12.4918791,23.2987469 L12.4918791,23.2987469 L12.4767152,23.2950439 L12.4056548,23.2595131 C12.3958229,23.2563662 12.3870493,23.2590235 12.3821421,23.2649074 L12.3780323,23.275831 L12.360941,23.7031097 L12.3658947,23.7234994 L12.3769048,23.7357139 L12.4804777,23.8096931 L12.4953491,23.8136134 L12.4953491,23.8136134 L12.5071152,23.8096931 L12.6106902,23.7357139 L12.6232938,23.7196733 L12.6232938,23.7196733 L12.6266527,23.7031097 L12.609561,23.275831 C12.6075724,23.2657013 12.6010112,23.2592993 12.5934901,23.257841 L12.5934901,23.257841 Z M12.8583906,23.1452862 L12.8445485,23.1473072 L12.6598443,23.2396597 L12.6498822,23.2499052 L12.6498822,23.2499052 L12.6471943,23.2611114 L12.6650943,23.6906389 L12.6699349,23.7034178 L12.6699349,23.7034178 L12.678386,23.7104931 L12.8793402,23.8032389 C12.8914285,23.8068999 12.9022333,23.8029875 12.9078286,23.7952264 L12.9118235,23.7811639 L12.8776777,23.1665331 C12.8752882,23.1545897 12.8674102,23.1470016 12.8583906,23.1452862 L12.8583906,23.1452862 Z M12.1430473,23.1473072 C12.1332178,23.1423925 12.1221763,23.1452606 12.1156365,23.1525954 L12.1099173,23.1665331 L12.0757714,23.7811639 C12.0751323,23.7926639 12.0828099,23.8018602 12.0926481,23.8045676 L12.108256,23.8032389 L12.3092106,23.7104931 L12.3186497,23.7024347 L12.3186497,23.7024347 L12.3225043,23.6906389 L12.340401,23.2611114 L12.337245,23.2485176 L12.337245,23.2485176 L12.3277531,23.2396597 L12.1430473,23.1473072 Z" id="MingCute" fill-rule="nonzero">

                                                                 </path>
                                                                 <path d="M16,3 C16.5523,3 17,3.44772 17,4 L17,4 L17,5 L19,5 C20.1046,5 21,5.89543 21,7 L21,7 L21,19 C21,20.1046 20.1046,21 19,21 L19,21 L5,21 C3.89543,21 3,20.1046 3,19 L3,19 L3,7 C3,5.89543 3.89543,5 5,5 L5,5 L7,5 L7,4 C7,3.44772 7.44771,3 8,3 C8.55229,3 9,3.44772 9,4 L9,4 L9,5 L15,5 L15,4 C15,3.44772 15.4477,3 16,3 Z M19,7 L5,7 L5,19 L19,19 L19,7 Z M14.8241,9.37872 C15.2146,8.9882 15.8478,8.9882 16.2383,9.37872 C16.6289,9.76924 16.6289,10.4024 16.2383,10.7929 L16.2383,10.7929 L11.2957,15.7356 C10.9012,16.13 10.2617,16.13 9.86731,15.7356 L9.86731,15.7356 L7.75306,13.6214 C7.36253,13.2308 7.36253,12.5977 7.75306,12.2071 C8.14358,11.8166 8.77675,11.8166 9.16727,12.2071 L9.16727,12.2071 L10.5815,13.6214 Z" id="形状结合" fill="white">

                                                                 </path>
                                                            </g>
                                                       </g>
                                                  </g>
                                             </svg>
                                        </div>
                                        <div className="property-details">
                                             <div className="property-title">Scheduling</div>
                                             <div className="property-information">You can easily set the start and end times for your event.</div>
                                        </div>
                                   </div>
                              </div>
                         </>
               }
          </section>
     );
}

export default Welcome;