import React, { useEffect, useState } from "react";
import axios from "axios";
import Footer from "../components/Footer";
import Header from "../components/Header";
import Sidebar from "../components/Sidebar";

const Notifications = (props) => {
  const user = JSON.parse(localStorage.getItem("user"));
  const customerIdFromStorage = user?.id;
  const customerId = customerIdFromStorage;

  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchNotifications = async () => {
      try {
        const response = await axios.get(`http://localhost:8080/api/notifications`);
        const customerNotifications = response.data.filter(
          (n) => n.customerId === customerId
        );
        setNotifications(customerNotifications);
      } catch (error) {
        console.error("Error fetching notifications:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchNotifications();
  }, [customerId]);

  return (
    <div className="d-flex flex-column min-vh-100">
      <Header />
      <div className="d-flex flex-grow-1">
        <Sidebar />
        <main className="flex-grow-1 p-4" style={{ backgroundColor: "#f8f9fa" }}>
          <div className="notifications-container">
            <h2>Notifications</h2>

            {loading ? (
              <div>Loading notifications...</div>
            ) : notifications.length === 0 ? (
              <div>No notifications found.</div>
            ) : (
              <ul style={{ listStyle: "none", padding: 0 }}>
                {notifications.map((n) => (
                  <li
                    key={n.id}
                    style={{
                      backgroundColor: n.read ? "#f0f0f0" : "#d1e7dd",
                      marginBottom: "10px",
                      padding: "10px",
                      borderRadius: "5px",
                      border: "1px solid #ccc",
                    }}
                  >
                    <div>
                      <strong>{n.type.replace("_", " ")}</strong>
                    </div>
                    <div>{n.message}</div>
                    <div style={{ fontSize: "0.8rem", color: "#555" }}>
                      {new Date(n.sentAt).toLocaleString()}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </main>
      </div>
      <Footer />
    </div>
  );
};

export default Notifications;
