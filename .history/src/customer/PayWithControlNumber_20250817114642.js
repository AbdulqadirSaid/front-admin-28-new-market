import React, { useState, useEffect } from "react";
import axios from "axios";
import Header from "../components/Header";
import Sidebar from "../components/Sidebar";
import Footer from "../components/Footer";
import { useNavigate, useLocation } from "react-router-dom";

const API_URL = "http://localhost:8080/api/payments";

const PayWithControlNumber = () => {
  const [controlNumber, setControlNumber] = useState("");
  const [amount, setAmount] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (location.state?.controlNumber) {
      setControlNumber(location.state.controlNumber);
    }
  }, [location.state]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!controlNumber || !amount) {
      alert("Please fill all fields");
      return;
    }
    try {
      setLoading(true);
      const res = await axios.post(
        ${API_URL}/pay?controlNumber=${controlNumber}&amountPaidNow=${amount}
      );
      alert(res.data || "Payment successful!");
      navigate("/manage-payments", { replace: true });
    } catch (err) {
      alert(err.response?.data || "Payment failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="d-flex flex-column min-vh-100">
      <Header />
      <div className="d-flex flex-grow-1">
        <Sidebar />
        <main className="flex-grow-1 p-4" style={{ backgroundColor: "#f8f9fa" }}>
          <h2>Pay with Control Number</h2>
          <div className="p-4 border rounded bg-white shadow-sm">
            <form onSubmit={handleSubmit} className="row g-3">
              <div className="col-md-6">
                <label className="form-label">Control Number</label>
                <input
                  type="text"
                  className="form-control"
                  value={controlNumber}
                  onChange={(e) => setControlNumber(e.target.value)}
                  required
                  readOnly={!!location.state?.controlNumber}
                />
              </div>
              <div className="col-md-6">
                <label className="form-label">Amount to Pay (TZS)</label>
                <input
                  type="number"
                  className="form-control"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  required
                />
              </div>
              <div className="col-12 text-end">
                <button
                  type="submit"
                  className="btn btn-success px-4"
                  disabled={loading}
                >
                  {loading ? "Processing..." : "Submit Payment"}
                </button>
              </div>
            </form>
          </div>
        </main>
      </div>
      <Footer />
    </div>
  );
};

export default PayWithControlNumber; 
ChatGPT said:

Sawa! Hii inamaanisha unataka ManagePayment.js ichague payment, kisha customer abofye “Pay” na akapelekwa kwenye page ya PayWithControlNumber.js kama unavyoonyesha.

Hapa kuna updated ManagePayment.js yenye button ya Pay inayofanya navigation:

📌 ManagePayment.js
import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import Header from "../components/Header";
import Sidebar from "../components/Sidebar";
import Footer from "../components/Footer";

const API_URL = "http://localhost:8080/api";

const ManagePayment = () => {
  const storedUser = localStorage.getItem("user");
  const customerId = storedUser ? JSON.parse(storedUser).id : null;

  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const fetchPayments = async () => {
    if (!customerId) return;
    try {
      setLoading(true);
      const res = await axios.get(`${API_URL}/payments`);
      const filtered = res.data.filter(
        (p) => p.booking?.customer?.id === customerId
      );
      setPayments(filtered);
    } catch (err) {
      alert("Failed to fetch payments");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPayments();
  }, []);

  const handlePayClick = (payment) => {
    navigate("/pay", { state: { controlNumber: payment.controlNumber } });
  };

  const getStatusClass = (status) => {
    switch (status) {
      case "COMPLETE":
        return "bg-success text-white";
      case "INCOMPLETE":
        return "bg-warning text-dark";
      default:
        return "bg-secondary text-white";
    }
  };

  return (
    <div className="d-flex flex-column min-vh-100">
      <Header />
      <div className="d-flex flex-grow-1">
        <Sidebar />
        <main className="flex-grow-1 p-4" style={{ backgroundColor: "#f8f9fa" }}>
          <h2>Manage Payments</h2>
          {loading ? (
            <p>Loading payments...</p>
          ) : payments.length === 0 ? (
            <p>No payments found</p>
          ) : (
            <div className="table-responsive">
              <table className="table table-bordered table-hover">
                <thead>
                  <tr>
                    <th>Booking ID</th>
                    <th>Control Number</th>
                    <th>Total Amount</th>
                    <th>Paid</th>
                    <th>Remaining</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {payments.map((p) => (
                    <tr key={p.id}>
                      <td>{p.booking?.id}</td>
                      <td>{p.controlNumber}</td>
                      <td>{p.amount} TZS</td>
                      <td>{p.payedAmount} TZS</td>
                      <td>{p.amount - p.payedAmount} TZS</td>
                      <td>
                        <span className={`badge ${getStatusClass(p.status)}`}>
                          {p.status}
                        </span>
                      </td>
                      <td>
                        {p.status !== "COMPLETE" && (
                          <button
                            className="btn btn-success btn-sm"
                            onClick={() => handlePayClick(p)}
                          >
                            Pay
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </main>
      </div>
      <Footer />
    </div>
  );
};

export default ManagePayment;

🔑 Notes:

Button Pay ina onClick ambayo inapeleka customer kwenye /pay page.

Control number inapelekwa kupitia state:

navigate("/pay", { state: { controlNumber: payment.controlNumber } });


Page ya /pay ni PayWithControlNumber.js kama ulivyoionyesha awali.

Hii inafanya flow iwe:

ManagePayment → Click Pay → PayWithControlNumber → Submit → Redirect back

Ikiwa unataka, naweza pia kuongeza automatic refresh ya ManagePayment table baada ya payment ikicomplete, bila customer ku-refresh browser.

Je unataka nifanye hivyo?

You said:
jsonp chunk loading:386 Download the React DevTools for a better development experience: https://react.dev/link/react-devtools
chunk-DQRVZFIR.mjs:193  No routes matched location "/manage-payment" 
warning @ chunk-DQRVZFIR.mjs:193
useRoutesImpl @ chunk-DQRVZFIR.mjs:4995
useRoutes @ chunk-DQRVZFIR.mjs:4948
Routes @ chunk-DQRVZFIR.mjs:5799
react-stack-bottom-frame @ react-dom-client.development.js:23863
renderWithHooks @ react-dom-client.development.js:5529
updateFunctionComponent @ react-dom-client.development.js:8897
beginWork @ react-dom-client.development.js:10522
runWithFiberInDEV @ react-dom-client.development.js:1518
performUnitOfWork @ react-dom-client.development.js:15130
workLoopSync @ react-dom-client.development.js:14956
renderRootSync @ react-dom-client.development.js:14936
performWorkOnRoot @ react-dom-client.development.js:14417
performWorkOnRootViaSchedulerTask @ react-dom-client.development.js:16216
performWorkUntilDeadline @ scheduler.development.js:45
chunk-DQRVZFIR.mjs:193  No routes matched location "/manage-payment" 
warning @ chunk-DQRVZFIR.mjs:193
useRoutesImpl @ chunk-DQRVZFIR.mjs:4995
useRoutes @ chunk-DQRVZFIR.mjs:4948
Routes @ chunk-DQRVZFIR.mjs:5799
react-stack-bottom-frame @ react-dom-client.development.js:23863
renderWithHooksAgain @ react-dom-client.development.js:5629
renderWithHooks @ react-dom-client.development.js:5541
updateFunctionComponent @ react-dom-client.development.js:8897
beginWork @ react-dom-client.development.js:10522
runWithFiberInDEV @ react-dom-client.development.js:1518
performUnitOfWork @ react-dom-client.development.js:15130
workLoopSync @ react-dom-client.development.js:14956
renderRootSync @ react-dom-client.development.js:14936
performWorkOnRoot @ react-dom-client.development.js:14417
performWorkOnRootViaSchedulerTask @ react-dom-client.development.js:16216
performWorkUntilDeadline @ scheduler.development.js:45
chunk-DQRVZFIR.mjs:193  No routes matched location "/pay" 
warning @ chunk-DQRVZFIR.mjs:193
chunk-DQRVZFIR.mjs:193  No routes matched location "/pay" 
warning @ chunk-DQRVZFIR.mjs:193
:8080/api/pay?controlNumber=CTRL-48760D4A&amountPaidNow=60000:1   Failed to load resource: the server responded with a status of 404 ()
:8080/api/pay?controlNumber=CTRL-48760D4A&amountPaidNow=5000000:1   Failed to load resource: the server responded with a status of 404 ()
chunk-DQRVZFIR.mjs:193  No routes matched location "/pay" 
warning @ chunk-DQRVZFIR.mjs:193
chunk-DQRVZFIR.mjs:193  No routes matched location "/pay" 
warning @ chunk-DQRVZFIR.mjs:193
ChatGPT said:

Sasa naona chanzo kikuu cha errors zako ni mchanganyiko wa routes na API paths. Hebu tuchambue kila moja:

1️⃣ No routes matched location "/manage-payment" na /pay

Hii inamaanisha React Router haijaona route zinazolingana na path hizo.

Hakikisha katika App.js au wherever <Routes> ziko, umeongeza:

import ManagePayment from "./pages/ManagePayment";
import PayWithControlNumber from "./pages/PayWithControlNumber";

<Routes>
  <Route path="/manage-payment" element={<ManagePayment />} />
  <Route path="/pay" element={<PayWithControlNumber />} />
  {/* routes nyingine */}
</Routes>


Route ya /manage-payment lazima iende na navigate("/manage-payment").

Route ya /pay lazima iende na navigate("/pay", { state: {...} }).

Kosa linalotokea: wewe unatumia /manage-payments na /pay, lakini route haina match.

2️⃣ Failed to load resource: the server responded with a status of 404 kwenye API /api/pay?...

Hii inamaanisha backend haiko endpoint hiyo.

Unatumia /api/pay?controlNumber=...&amountPaidNow=...

Lakini katika backend (PaymentController.java) endpoint ni:

@PostMapping("/pay")
public ResponseEntity<String> payWithControlNumber(
        @RequestParam String controlNumber,
        @RequestParam double amountPaidNow) { ... }


Hii ni correct /api/payments/pay, si /api/pay.

Fix: Update frontend axios.post:

await axios.post(
  `${API_URL}/payments/pay?controlNumber=${controlNumber}&amountPaidNow=${amount}`
);


Ikiwa API_URL = "http://localhost:8080/api"

Hii itakuwa exactly /api/payments/pay?...

🔑 Summary ya fixes

Routes match:

/manage-payment → ManagePayment.js

/pay → PayWithControlNumber.js

API calls match backend:

/api/payments/pay badala ya /api/pay

Frontend navigate must match route path:

Example:

navigate("/pay", { state: { controlNumber: payment.controlNumber } });


Ikiwa unataka, naweza kukutengenezea full corrected ManagePayment.js na PayWithControlNumber.js kwa React Router na API paths ambazo zinahusiana na backend yako ya Spring Boot.

Je unataka nifanye hivyo?