import React, { useEffect, useState } from "react";
import "../styles/invite_users.css";
import { useNavigate, useParams } from "react-router-dom";
import toast, { Toaster } from "react-hot-toast";
import Navbar from "../components/Navbar";
import { Spinner } from "react-bootstrap";

function InviteUsers() {
     const host = `${process.env.REACT_APP_API_HOST}`;
     const navigate = useNavigate();
     const [waitChecking, setWaitChecking] = useState(true);
     const [users, setUsers] = useState([]);
     const [user, setUser] = useState('');
     const [searchWait, setSearchWait] = useState(false);
     const params = useParams();
     const [event, setEvent] = useState('');
     const [selectedUsers, setSelectedUsers] = useState([]);
     const [invitedUsers, setInvitedUsers] = useState([]);
     const [sendWait, setSendWait] = useState(false);

     const CheckLogin = async () => {
          let result = await fetch(host + '/profile', {
               method: "GET",
               headers: {
                    "Authorization": "Bearer " + localStorage.getItem("token")
               }
          });

          if (result.status == 200) {
               result = await result.json();
               setUser(result.data);
               if(result.data.account_type == "regular_user"){
                    await GetFriends();
                    await GetEvent();
                    await GetInvitedUsers();
               }else{
                    navigate(-1);
               }
          } else if (result.status == 502) {
               navigate('/login');
          }
          setWaitChecking(false);
     }

     const GetEvent = async () => {
          let result = await fetch(host + '/events/' + params.id, {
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

     const GetInvitedUsers = async () => {
          let result = await fetch(host + '/invite-users/' + params.id, {
               method: 'GET',
               headers: {
                    'Authorization': 'Bearer ' + localStorage.getItem('token')
               }
          });

          if (result.status == 200) {
               result = await result.json();
               setInvitedUsers(result.data);
          }
     }

     function SelectUsers(event) {
          const { value, checked } = event.target;
          if (checked) {
               setSelectedUsers((prev) => [...prev, value]);
          } else {
               setSelectedUsers((prev) => prev.filter((item) => item != value));
          }
     }

     const SendSelectedUsers = async () => {
          setSendWait(true);

          const formData = new FormData();
          invitedUsers.forEach((user) => {
               formData.append('users[]', user.user.id);
          });
          selectedUsers.forEach((user) => {
               formData.append('users[]', user);
          });
          let result = await fetch(host + '/invite-users/' + params.id, {
               method: 'POST',
               headers: {
                    'Accept': 'application/json',
                    'Authorization': 'Bearer ' + localStorage.getItem('token')
               },
               body: formData
          });

          if (result.status == 201) {
               result = await result.json();
               navigate('../invited-users/' + params.id);
          } else if (result.status == 422) {
               result = await result.json();
               if (result.errors?.users) {
                    toast.error(result.errors.users);
               }
          }
          setSendWait(false);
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
                                   <h1 className="title">Invite Users</h1>
                                   <div className="sub-title">You can invite your friend to your event.</div>
                              </div>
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
                                             <input defaultChecked={invitedUsers.some((obj) => obj.user.id == user.id)} value={user.id} onChange={SelectUsers} type="checkbox" className="checkbox" />
                                        </div>
                                   )
                              }
                              {
                                   user.id == event.user_id &&
                                   <button onClick={() => SendSelectedUsers()} className="add-btn" >
                                        {
                                             sendWait ?
                                                  <Spinner animation="border" variant="light" />
                                                  :
                                                  <>Send</>
                                        }
                                   </button>
                              }
                         </section>
               }
               <Toaster />
          </>
     );
}

export default InviteUsers;