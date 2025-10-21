import React, { useState } from "react";
import "../styles/default.css";
import "../styles/edit_forgot_password.css";
import { useNavigate } from "react-router-dom";
import { Spinner } from "react-bootstrap";
import toast, { Toaster } from "react-hot-toast";

function EditForgotPassword() {
     const host = `${process.env.REACT_APP_API_HOST}`;
     const [newPassword, setNewPassword] = useState("");
     const [confirmNewPassword, setConfirmNewPassword] = useState("");
     const [wait, setWait] = useState(false);
     const navigate = useNavigate();

     const ResestPassword = async () => {
          setWait(true);

          const formData = new FormData();
          formData.append('new_password', newPassword);
          formData.append('confirm_new_password', confirmNewPassword);
          let result = await fetch(host + '/reset-password', {
               method: "POST",
               body: formData,
               headers: {
                    "Authorization": "Bearer " + sessionStorage.getItem("reset-password-token"),
                    "Accept": "application/json"
               }
          });

          if(result.status == 200){
               navigate('/login');
          }else if(result.status == 422){
               result = await result.json();
               if(result.errors.new_password){
                    toast.error(result.errors.new_password);
               }else if(result.errors.confirm_new_password){
                    toast.error(result.errors.confirm_new_password);
               }
          }

          setWait(false);
     }

     return (
          <section className="edit-forgot-password-section">
               <form>
                    <div className="input-title">New Password</div>
                    <input onChange={(e) => setNewPassword(e.target.value)} type="password" placeholder="Enter your new password" />
                    <div className="input-title">Confirm Password</div>
                    <input onChange={(e) => setConfirmNewPassword(e.target.value)} type="password" placeholder="Confirm your new password" />
                    <button type="button" onClick={() => ResestPassword()}>
                         {
                              wait ?
                                   <Spinner animation="border" variant="light" />
                                   :
                                   <>Edit</>
                         }
                    </button>
               </form>
               <Toaster />
          </section>
     );
}

export default EditForgotPassword;