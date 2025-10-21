import React, { useEffect, useState } from "react";
import "../styles/default.css";
import "../styles/users.css";
import AdminNavbar from "../components/AdminNavbar";
import { useNavigate } from "react-router-dom";
import { Spinner } from "react-bootstrap";
import toast from "react-hot-toast";

function Users() {
     const host = `${process.env.REACT_APP_API_HOST}`;
     const navigate = useNavigate();
     const [waitChecking, setWaitChecking] = useState(true);
     const [users, setUsers] = useState([]);
     const [accountType, setAccountType] = useState('regular_user');
     const [waitDelete, setWaitDelete] = useState(false);
     const [userId, setUserId] = useState('');
     const [search, setSearch] = useState('');
     const [searchWait, setSearchWait] = useState(false);

     function SetAccountType(account_type) {
          var regular_user_filter = document.getElementById('regular-user-filter');
          var service_provider_filter = document.getElementById('service-provider-filter');
          setAccountType(account_type);

          if (account_type == 'regular_user') {
               regular_user_filter.style.backgroundColor = 'blue';
               regular_user_filter.style.color = 'white';
               service_provider_filter.style.backgroundColor = 'white';
               service_provider_filter.style.color = 'blue';
          } else if (account_type == 'service_provider') {
               regular_user_filter.style.backgroundColor = 'white';
               regular_user_filter.style.color = 'blue';
               service_provider_filter.style.backgroundColor = 'blue';
               service_provider_filter.style.color = 'white';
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
               if (result.data.account_type != 'admin') {
                    navigate(-1);
               } else {
                    await GetUsers();
               }
          } else if (result.status == 502) {
               navigate('/login');
          }
          setWaitChecking(false);
     }

     const GetUsers = async () => {
          setSearchWait(true);
          let result = await fetch(host + '/users?account_type=' + accountType + "&search=" + search, {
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

     const DeleteUser = async (id) => {
          setUserId(id);
          setWaitDelete(true);

          let result = await fetch(host + '/users/' + id, {
               method: "DELETE",
               headers: {
                    'Authorization': 'Bearer ' + localStorage.getItem('token'),
               }
          });

          if (result.status == 200) {
               result = await result.json();
               GetUsers();
               toast.success(result.success);
          }

          setWaitDelete(false);
     }

     useEffect(() => {
          CheckLogin();
     }, [search, accountType]);

     return (
          <>
               <AdminNavbar />
               {
                    waitChecking ?
                         <div className="spinner-container2">
                              <Spinner animation="border" className="spinner" />
                         </div>
                         :
                         <section className="users-section">
                              <div className="starting-div">
                                   <h1 className="title">Users</h1>
                                   <div className="sub-title">Here you can find all users in system and you can manage their accounts.</div>
                              </div>
                              <div className="filtering">
                                   <div onClick={() => SetAccountType('regular_user')} id="regular-user-filter" className="filter">Regular User</div>
                                   <div onClick={() => SetAccountType('service_provider')} id="service-provider-filter" className="filter">Service Provider</div>
                              </div>
                              <div className="search-div">
                                   <input type="search" className="search-input" onKeyUp={(e) => setSearch(e.target.value)} placeholder="Username, Email Address" />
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
                                             <button onClick={() => navigate('/users/' + user.id)} className="btn2">Edit</button>
                                             <button onClick={() => DeleteUser(user.id)} className="btn2 delete-btn">
                                                  {
                                                       waitDelete && userId == user.id ?
                                                            <Spinner animation="border" variant="light" />
                                                            :
                                                            <>Delete</>
                                                  }
                                             </button>
                                        </div>
                                   )
                              }
                              <button className="add-btn" onClick={() => navigate('/add-user/' + accountType)}>+</button>
                         </section>
               }
          </>
     );
}

export default Users;