import React, { useEffect, useState } from "react";
import '../styles/posts.css';
import { useNavigate } from "react-router-dom";
import ServiceProviderNavbar from "../components/ServiceProviderNavbar";
import AdminNavbar from "../components/AdminNavbar";
import Navbar from "../components/Navbar";
import { Spinner } from "react-bootstrap";
import Post from '../background/post-it-svgrepo-com.svg';
import User from '../background/user.jpg';
import toast, { Toaster } from "react-hot-toast";
import Photo from '../background/add-image-svgrepo-com (2).svg';

function Posts() {
     const host = `${process.env.REACT_APP_API_HOST}`;
     const host2 = `${process.env.REACT_APP_HOST}`;
     const navigate = useNavigate();
     const [waitChecking, setWaitChecking] = useState(true);
     const [wait, setWait] = useState(false);
     const [profile, setProfile] = useState({});
     const [filter, setFilter] = useState('all');
     const [posts, setPosts] = useState([]);
     const [comments, setComments] = useState([]);
     const [waitPublish, setWaitPublish] = useState(false);
     const [post, setPost] = useState('');

     const CheckLogin = async () => {
          let result = await fetch(host + '/profile', {
               method: "GET",
               headers: {
                    "Authorization": "Bearer " + localStorage.getItem("token")
               }
          });

          if (result.status == 200) {
               result = await result.json();
               setProfile(result.data);
               await GetPosts();
               setWaitChecking(false);
          } else if (result.status == 502) {
               navigate('/login');
          }
     }

     const GetPosts = async () => {
          setWait(true);
          let result = await fetch(host + '/posts?filter=' + filter, {
               method: "GET",
               headers: {
                    'Authorization': 'Bearer ' + localStorage.getItem('token')
               }
          });

          if (result.status == 200) {
               result = await result.json();
               setPosts(result.data);
          }
          setWait(false);
     }

     function SetFilter(filter_type) {
          var all_filter = document.getElementById('all-filter');
          var mine_filter = document.getElementById('mine-filter');
          setFilter(filter_type);

          if (filter_type == 'all') {
               all_filter.style.backgroundColor = 'blue';
               all_filter.style.color = 'white';
               mine_filter.style.backgroundColor = 'white';
               mine_filter.style.color = 'blue';
          } else if (filter_type == 'mine') {
               all_filter.style.backgroundColor = 'white';
               all_filter.style.color = 'blue';
               mine_filter.style.backgroundColor = 'blue';
               mine_filter.style.color = 'white';
          }
     }

     const SendComment = async (id, selectorId) => {
          var input = document.querySelectorAll('.comment-input')[selectorId];
          const formData = new FormData();
          formData.append('comment', input.value);
          let result = await fetch(host + '/comments/' + id, {
               method: "POST",
               headers: {
                    'Accept': "application/json",
                    'Authorization': 'Bearer ' + localStorage.getItem('token')
               },
               body: formData
          });

          if (result.status == 201) {
               result = await result.json();
               input.value = '';
               toast.success(result.success);
          } else if (result.status == 422) {
               result = await result.json();
               if (result.errors?.comment) {
                    toast.error(result.errors.comment);
               }
          }
     }

     const GetComments = async (id) => {
          let result = await fetch(host + '/comments/' + id, {
               method: "GET",
               headers: {
                    'Authorization': "Bearer " + localStorage.getItem('token')
               }
          });
          if (result.status == 200) {
               result = await result.json();
               setComments(result.data);
          }
          document.getElementById('comments-section').style.display = 'block';
          document.getElementById('background').addEventListener('click', () => {
               document.getElementById('comments-section').style.display = 'none';
          });
     }

     const DeleteComment = async (id, post_id) => {
          let result = await fetch(host + '/comments/' + id, {
               method: "DELETE",
               headers: {
                    'Authorization': "Bearer " + localStorage.getItem('token')
               }
          });

          if (result.status == 200) {
               result = await result.json();
               toast.success(result.success);
               GetComments(post_id);
          }
     }

     function ViewImage() {
          const inputPhoto = document.getElementById('file');
          const previewImage = document.getElementById('image');

          inputPhoto.addEventListener('change', function () {
               const file = this.files[0];
               if (file) {
                    const reader = new FileReader();
                    reader.addEventListener("load", function () {
                         previewImage.setAttribute("src", this.result);
                    });
                    reader.readAsDataURL(file);
               }
          });
     }

     function ViewImage2() {
          const inputPhoto = document.getElementById('file2');
          const previewImage = document.getElementById('image2');

          inputPhoto.addEventListener('change', function () {
               const file = this.files[0];
               if (file) {
                    const reader = new FileReader();
                    reader.addEventListener("load", function () {
                         previewImage.setAttribute("src", this.result);
                    });
                    reader.readAsDataURL(file);
               }
          });
     }

     function OpenCreatePostWindow() {
          var create_post_section = document.getElementById('create-posts');
          create_post_section.style.display = 'block';
          ViewImage();
     }

     function CloseCreatePostWindow() {
          var create_post_section = document.getElementById('create-posts');
          create_post_section.style.display = 'none';
     }

     function OpenUpdatePostWindow(p) {
          var update_post_section = document.getElementById('update-posts');
          var description = document.getElementById('description2');
          update_post_section.style.display = 'block';
          description.value = p.description;
          setPost(p);
          ViewImage2();
     }

     function CloseUpdatePostWindow() {
          var update_post_section = document.getElementById('update-posts');
          update_post_section.style.display = 'none';
     }

     const PublishPost = async () => {
          var create_post_section = document.getElementById('create-posts');
          var file = document.getElementById('file');
          var description = document.getElementById('description');

          setWaitPublish(true);
          const formData = new FormData();
          formData.append('description', description.value);
          formData.append('image', file.files[0]);
          let result = await fetch(host + '/posts', {
               method: "POST",
               headers: {
                    'Accept': "application/json",
                    'Authorization': "Bearer " + localStorage.getItem('token')
               },
               body: formData,
          });

          if (result.status == 201) {
               result = await result.json();
               toast.success(result.success);
               description.value = '';
               file.value = '';
               create_post_section.style.display = 'none';
               GetPosts();
          } else if (result.status == 422) {
               result = await result.json();
               if (result.errors?.description) {
                    toast.error(result.errors.description);
               } else if (result.errors?.image) {
                    toast.error(result.errors.image);
               }
          }
          setWaitPublish(false);
     }

     const UpdatePost = async () => {
          var update_post_section = document.getElementById('update-posts');
          var file = document.getElementById('file2');
          var description = document.getElementById('description2');
          setWaitPublish(true);
          const formData = new FormData();
          formData.append('description', description.value);
          formData.append('image', file.files[0]);
          let result = await fetch(host + '/posts/' + post.id, {
               method: "POST",
               headers: {
                    'Accept': "application/json",
                    'Authorization': "Bearer " + localStorage.getItem('token')
               },
               body: formData,
          });

          if (result.status == 200) {
               result = await result.json();
               toast.success(result.success);
               update_post_section.style.display = 'none';
               GetPosts();
          } else if (result.status == 422) {
               result = await result.json();
               if (result.errors?.description) {
                    toast.error(result.errors.description);
               } else if (result.errors?.image) {
                    toast.error(result.errors.image);
               }
          }
          setWaitPublish(false);
     }

     const DeletePost = async (id) => {
          let result = await fetch(host + '/posts/' + id, {
               method: "DELETE",
               headers: {
                    'Authorization': "Bearer " + localStorage.getItem('token')
               }
          });

          if (result.status == 200) {
               result = await result.json();
               toast.success(result.success);
               GetPosts();
          }
     }

     useEffect(() => {
          CheckLogin();
     }, []);

     useEffect(() => {
          GetPosts();
     }, [filter]);

     return (
          <>
               {
                    localStorage.getItem('account_type') == 'regular_user' ?
                         <Navbar />
                         :
                         localStorage.getItem('account_type') == 'admin' ?
                              <AdminNavbar />
                              :
                              <ServiceProviderNavbar />
               }
               {
                    waitChecking ?
                         <div className="spinner-container2">
                              <Spinner className="spinner" animation="border" />
                         </div>
                         :
                         <section className="posts-section">
                              <div className="starting-div">
                                   <h1 className="title">Posts</h1>
                                   <div className="sub-title">Here you will find all published posts.</div>
                                   <img src={Post} />
                                   {
                                        profile.account_type == 'regular_user' || profile.account_type == 'service_provider' ?
                                             <button onClick={() => OpenCreatePostWindow()}>Create Post</button>
                                             :
                                             ''
                                   }
                              </div>
                              <div className="filtering">
                                   <div onClick={() => SetFilter('all')} id="all-filter" className="filter">All</div>
                                   <div onClick={() => SetFilter('mine')} id="mine-filter" className="filter">Mine</div>
                              </div>
                              {
                                   wait &&
                                   <div className="spinner-container3">
                                        <Spinner className="spinner" animation="border" />
                                   </div>
                              }
                              {
                                   !wait &&
                                   posts.map((post, index) =>
                                        <div className="post-container">
                                             <div className="user-information">
                                                  <img src={User} />
                                                  <span>{post.user.first_name} {post.user.last_name}</span>
                                             </div>
                                             <div className="options-btn">
                                                  {
                                                       profile.id == post.user_id ?
                                                            <svg onClick={() => OpenUpdatePostWindow(post)} xmlns="http://www.w3.org/2000/svg" width="13.936" height="11" viewBox="0 0 13.936 11" fill="green">
                                                                 <path id="_" data-name="" d="M1271.937,28.25h-.437V27.5h-.75v-.437l.906-.906,1.188,1.187Zm3.438-5.625a.184.184,0,0,1-.008.258l-2.734,2.734a.177.177,0,1,1-.25-.25l2.734-2.734A.184.184,0,0,1,1275.375,22.625Zm.625,4.64a.245.245,0,0,0-.156-.226.241.241,0,0,0-.273.055l-.5.5a.242.242,0,0,0-.07.172v.984a1.254,1.254,0,0,1-1.25,1.25h-6.5a1.254,1.254,0,0,1-1.25-1.25v-6.5a1.254,1.254,0,0,1,1.25-1.25h6.5a1.361,1.361,0,0,1,.351.047.235.235,0,0,0,.25-.062l.383-.383a.245.245,0,0,0,.07-.227.254.254,0,0,0-.141-.18,2.186,2.186,0,0,0-.914-.2h-6.5a2.251,2.251,0,0,0-2.25,2.25v6.5a2.251,2.251,0,0,0,2.25,2.25h6.5a2.251,2.251,0,0,0,2.25-2.25Zm-.75-5.765L1270,26.75V29h2.25l5.25-5.25Zm3.469,1.031a.759.759,0,0,0,0-1.062l-1.187-1.188a.759.759,0,0,0-1.062,0l-.719.719,2.25,2.25Z" transform="translate(-1265 -20)" fill="green" />
                                                            </svg>
                                                            :
                                                            ''
                                                  }
                                                  {
                                                       profile.id == post.user_id || profile.account_type == 'admin' ?
                                                            <svg onClick={() => DeletePost(post.id)} xmlns="http://www.w3.org/2000/svg" width="800px" height="800px" viewBox="0 0 24 24" fill="none">
                                                                 <path d="M6 7V18C6 19.1046 6.89543 20 8 20H16C17.1046 20 18 19.1046 18 18V7M6 7H5M6 7H8M18 7H19M18 7H16M10 11V16M14 11V16M8 7V5C8 3.89543 8.89543 3 10 3H14C15.1046 3 16 3.89543 16 5V7M8 7H16" stroke="red" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
                                                            </svg>
                                                            :
                                                            ''
                                                  }
                                             </div>
                                             <hr />
                                             <div className="description">{post.description}</div>
                                             <img className="post-image" src={host2 + "/" + post.image} />
                                             <div onClick={() => GetComments(post.id)} className="comments-btn-container">
                                                  <svg xmlns="http://www.w3.org/2000/svg" version="1.0" id="Layer_1" width="800px" height="800px" viewBox="0 0 64 64" enable-background="new 0 0 64 64">
                                                       <path fill="#231F20" d="M60,0H4C1.789,0,0,1.789,0,4v40c0,2.211,1.789,4,4,4h8v15c0,0.404,0.243,0.77,0.617,0.924  C12.741,63.976,12.871,64,13,64c0.26,0,0.516-0.102,0.707-0.293L29.414,48H60c2.211,0,4-1.789,4-4V4C64,1.789,62.211,0,60,0z M15,14  h16c0.553,0,1,0.447,1,1s-0.447,1-1,1H15c-0.553,0-1-0.447-1-1S14.447,14,15,14z M45,34H15c-0.553,0-1-0.447-1-1s0.447-1,1-1h30  c0.553,0,1,0.447,1,1S45.553,34,45,34z M14,27c0-0.553,0.447-1,1-1h24c0.553,0,1,0.447,1,1s-0.447,1-1,1H15  C14.447,28,14,27.553,14,27z M49,22H15c-0.553,0-1-0.447-1-1s0.447-1,1-1h34c0.553,0,1,0.447,1,1S49.553,22,49,22z" />
                                                  </svg>
                                             </div>
                                             <div className="create-comment-container">
                                                  <img src={User} />
                                                  <input className="comment-input" type="text" placeholder="Write your comment..." />
                                                  <svg onClick={() => SendComment(post.id, index)} className="send-btn" xmlns="http://www.w3.org/2000/svg" width="800px" height="800px" viewBox="0 0 24 24" fill="none">
                                                       <path d="M20.7639 12H10.0556M3 8.00003H5.5M4 12H5.5M4.5 16H5.5M9.96153 12.4896L9.07002 15.4486C8.73252 16.5688 8.56376 17.1289 8.70734 17.4633C8.83199 17.7537 9.08656 17.9681 9.39391 18.0415C9.74792 18.1261 10.2711 17.8645 11.3175 17.3413L19.1378 13.4311C20.059 12.9705 20.5197 12.7402 20.6675 12.4285C20.7961 12.1573 20.7961 11.8427 20.6675 11.5715C20.5197 11.2598 20.059 11.0295 19.1378 10.5689L11.3068 6.65342C10.2633 6.13168 9.74156 5.87081 9.38789 5.95502C9.0808 6.02815 8.82627 6.24198 8.70128 6.53184C8.55731 6.86569 8.72427 7.42461 9.05819 8.54246L9.96261 11.5701C10.0137 11.7411 10.0392 11.8266 10.0493 11.9137C10.0583 11.991 10.0582 12.069 10.049 12.1463C10.0387 12.2334 10.013 12.3188 9.96153 12.4896Z" stroke="blue" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
                                                  </svg>
                                             </div>
                                        </div>
                                   )
                              }
                              <div id="comments-section" className="comments-container">
                                   <div className="background" id="background"></div>
                                   <div className="comments">
                                        {
                                             comments &&
                                             comments.map((comment, index) =>
                                                  <>
                                                       <div className="comment">
                                                            <div className="user-information">
                                                                 <img src={User} />
                                                                 <span>{comment.user.first_name} {comment.user.last_name}</span>
                                                            </div>
                                                            <div className="comment-text">{comment.comment}</div>
                                                            {
                                                                 profile.id == comment.user_id &&
                                                                 <svg onClick={() => DeleteComment(comment.id, comment.post_id)} xmlns="http://www.w3.org/2000/svg" width="800px" height="800px" viewBox="0 0 24 24" fill="none">
                                                                      <path d="M6 7V18C6 19.1046 6.89543 20 8 20H16C17.1046 20 18 19.1046 18 18V7M6 7H5M6 7H8M18 7H19M18 7H16M10 11V16M14 11V16M8 7V5C8 3.89543 8.89543 3 10 3H14C15.1046 3 16 3.89543 16 5V7M8 7H16" stroke="red" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
                                                                 </svg>
                                                            }
                                                       </div>
                                                       <hr />
                                                  </>
                                             )
                                        }
                                   </div>
                              </div>
                              <div id="create-posts" className="create-post-container">
                                   <div onClick={() => CloseCreatePostWindow()} className="background"></div>
                                   <div className="container">
                                        <textarea id="description" type="text" placeholder="Enter description..."></textarea>
                                        <div className="input-image-container">
                                             <img id="image" src={Photo} />
                                             <input id="file" type="file" accept="image/*" />
                                        </div>
                                        <button onClick={() => PublishPost()}>
                                             {
                                                  waitPublish ?
                                                       <Spinner animation="border" variant="light" />
                                                       :
                                                       <>Publish</>
                                             }
                                        </button>
                                   </div>
                              </div>
                              <div id="update-posts" className="create-post-container">
                                   <div onClick={() => CloseUpdatePostWindow()} className="background"></div>
                                   <div className="container">
                                        <textarea id="description2" type="text" placeholder="Enter description..." defaultValue={post.description}>{post.description}</textarea>
                                        <div className="input-image-container">
                                             <img id="image2" src={host2 + '/' + post.image} />
                                             <input id="file2" type="file" accept="image/*" />
                                        </div>
                                        <button onClick={() => UpdatePost()}>
                                             {
                                                  waitPublish ?
                                                       <Spinner animation="border" variant="light" />
                                                       :
                                                       <>Update</>
                                             }
                                        </button>
                                   </div>
                              </div>
                         </section>
               }
               <Toaster />
          </>
     );
}

export default Posts;