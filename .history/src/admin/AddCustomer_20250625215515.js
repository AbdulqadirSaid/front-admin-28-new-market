import React, { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import Header from "../components/Header";
import Sidebar from "../components/Sidebar";
import Footer from "../components/Footer";
import { toast } from "react-toastify";

const API_BASE_URL = "http://localhost:8080/api/customers/upload";

const AddCustomer = () => {
  const navigate = useNavigate();
  const [customer, setCustomer] = useState({
    name: "",
    email: "",
    phone: "",
    address: "",
    username: "",
    password: "",
    status: "Active",
    role: "CUSTOMER"
  });
  const [imageFile, setImageFile] = useState(null);

  const handleChange = (e) => {
    setCustomer({ ...customer, [e.target.name]: e.target.value });
  };

  const handleImageChange = (e) => {
    setImageFile(e.target.files[0]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const formData = new FormData();
      formData.append("customer", new Blob([JSON.stringify(customer)], { type: "application/json" }));
      if (imageFile) {
        formData.append("image", imageFile);
      }

      await axios.post(API_BASE_URL, formData, {
        headers: {
          "Content-Type": "multipart/form-data"
        }
      });

      toast.success("Customer added successfully!");
      navigate("/manage-customers");
    } catch (error) {
      console.error("Error adding customer:", error);
      toast.error("Failed to add customer.");
    }
  };

  return (
    <div className="d-flex flex-column min-vh-100">
      <Header />
      <div className="d-flex flex-grow-1">
        <Sidebar userRole="Admin" />
        <main className="flex-grow-1 p-3">
          <div className="container">
            <h2>Add New Customer</h2>
            <form onSubmit={handleSubmit}>
              {["name", "email", "phone", "address", "username", "password"].map((field) => (
                <div className="mb-3" key={field}>
                  <label className="form-label text-capitalize">{field}</label>
                  <input
                    type={field === "password" ? "password" : "text"}
                    name={field}
                    value={customer[field]}
                    onChange={handleChange}
                    className="form-control"
                    required
                  />
                </div>
              ))}
              <div className="mb-3">
                <label className="form-label">Image</label>
                <input type="file" accept="image/*" onChange={handleImageChange} className="form-control" />
              </div>
              <button type="submit" className="btn btn-success">Submit</button>
            </form>
          </div>
        </main>
      </div>
      <Footer />
    </div>
  );
};

export default AddCustomer;
