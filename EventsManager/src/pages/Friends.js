import React, { useEffect, useState } from "react";
import '../styles/friends.css';
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import { Spinner } from "react-bootstrap";
import toast, { Toaster } from "react-hot-toast";

function Friends() {
     const host = `${process.env.REACT_APP_API_HOST}`;
     const navigate = useNavigate();
     const [waitChecking, setWaitChecking] = useState(true);
     const [users, setUsers] = useState([]);
     const [userId, setUserId] = useState('');
     const [searchWait, setSearchWait] = useState(false);
     const [filterType, setFilterType] = useState('friends');
     const [acceptWait, setAcceptWait] = useState(false);
     const [rejectWait, setRejectWait] = useState(false);

     function SetFilterType(filter_type) {
          var friends_filter = document.getElementById('friends-filter');
          var requests_filter = document.getElementById('requests-filter');
          setFilterType(filter_type);

          if (filter_type == 'friends') {
               friends_filter.style.backgroundColor = 'blue';
               friends_filter.style.color = 'white';
               requests_filter.style.backgroundColor = 'white';
               requests_filter.style.color = 'blue';
               GetFriends();
          } else if (filter_type == 'requests') {
               friends_filter.style.backgroundColor = 'white';
               friends_filter.style.color = 'blue';
               requests_filter.style.backgroundColor = 'blue';
               requests_filter.style.color = 'white';
               GetFriendRequests();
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
                    await GetFriends();
               }
          } else if (result.status == 502) {
               navigate('/login');
          }
          setWaitChecking(false);
     }

     const GetFriends = async () => {
          setSearchWait(true);
          let result = await fetch(host + '/friends', {
               method: 'GET',
               headers: {
                    'Authorization': 'Bearer ' + localStorage.getItem('token')
               }
          });

          if (result.status == 200) {
               result = await result.json();
               setUsers(result.data);
          }
          setSearchWait(false);
     }

     const GetFriendRequests = async () => {
          setSearchWait(true);
          let result = await fetch(host + '/friends/requests', {
               method: 'GET',
               headers: {
                    'Authorization': 'Bearer ' + localStorage.getItem('token')
               }
          });

          if (result.status == 200) {
               result = await result.json();
               setUsers(result.data);
          }
          setSearchWait(false);
     }

     const AcceptFriendRequest = async (id) => {
          setUserId(id);
          setAcceptWait(true);
          let result = await fetch(host + '/friends/accept/' + id, {
               method: "POST",
               headers: {
                    'Authorization': "Bearer " + localStorage.getItem('token')
               }
          });

          if (result.status == 200) {
               result = await result.json();
               toast.success(result.success);
               await GetFriendRequests();
          }

          setAcceptWait(false);
     }

     const RejectFriendRequest = async (id) => {
          setUserId(id);
          setRejectWait(true);
          let result = await fetch(host + '/friends/denie/' + id, {
               method: "DELETE",
               headers: {
                    'Authorization': "Bearer " + localStorage.getItem('token')
               }
          });

          if (result.status == 200) {
               result = await result.json();
               toast.success(result.success);
               await GetFriendRequests();
          }

          setRejectWait(false);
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
                              <Spinner animation="border" className="spinner" />
                         </div>
                         :
                         <section className="users-section">
                              <div className="starting-div">
                                   <h1 className="title">Friends</h1>
                                   <div className="sub-title">Here you can find all your friends.</div>
                              </div>
                              <div className="filtering">
                                   <div id="friends-filter" onClick={() => SetFilterType('friends')} className="filter">Friends</div>
                                   <div id="requests-filter" onClick={() => SetFilterType('requests')} className="filter">FriendRequests</div>
                              </div>
                              {
                                   searchWait &&
                                   <div className="spinner-container3">
                                        <Spinner className="spinner" animation="border" />
                                   </div>
                              }
                              {
                                   !searchWait && users &&
                                   users.map((user, index) =>
                                        <div key={index} className="container">
                                             <svg width="800px" height="800px" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                                  <path d="M18 18.86H17.24C16.44 18.86 15.68 19.17 15.12 19.73L13.41 21.42C12.63 22.19 11.36 22.19 10.58 21.42L8.87 19.73C8.31 19.17 7.54 18.86 6.75 18.86H6C4.34 18.86 3 17.53 3 15.89V4.97998C3 3.33998 4.34 2.01001 6 2.01001H18C19.66 2.01001 21 3.33998 21 4.97998V15.89C21 17.52 19.66 18.86 18 18.86Z" stroke="#292D32" stroke-width="1.5" stroke-miterlimit="10" stroke-linecap="round" stroke-linejoin="round" />
                                                  <path d="M11.9999 10.0001C13.2868 10.0001 14.33 8.95687 14.33 7.67004C14.33 6.38322 13.2868 5.34009 11.9999 5.34009C10.7131 5.34009 9.66992 6.38322 9.66992 7.67004C9.66992 8.95687 10.7131 10.0001 11.9999 10.0001Z" stroke="#292D32" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />
                                                  <path d="M16 15.6601C16 13.8601 14.21 12.4001 12 12.4001C9.79 12.4001 8 13.8601 8 15.6601" stroke="#292D32" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />
                                             </svg>
                                             <h1 className="title">{user.first_name + ' ' + user.last_name}</h1>
                                             <div className="sub-title">Email: <span>{user.email}</span></div>
                                             {
                                                  filterType == 'requests' &&
                                                  <button onClick={() => AcceptFriendRequest(user.id)} className="btn btn-accept">
                                                       {
                                                            acceptWait && userId == user.id ?
                                                                 <Spinner animation="border" variant="light" />
                                                                 :
                                                                 <>Accept</>
                                                       }
                                                  </button>
                                             }
                                             {
                                                  filterType == 'requests' &&
                                                  <button onClick={() => RejectFriendRequest(user.id)} className="btn delete-btn">
                                                       {
                                                            rejectWait && userId == user.id ?
                                                                 <Spinner animation="border" variant="light" />
                                                                 :
                                                                 <>Reject</>
                                                       }
                                                  </button>
                                             }
                                        </div>
                                   )
                              }
                              <Toaster />
                         </section>
               }
          </>
     );
}

export default Friends;