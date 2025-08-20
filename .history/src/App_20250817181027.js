import LoginForm from "./LoginForm";
import RegisterForm from "./RegisterForm";
import ForgotPasswordForm from "./ForgotPasswordForm";
import "./../node_modules/bootstrap/dist/css/bootstrap.min.css";
import "./App.css";
import { Route, Routes } from "react-router-dom";

import ProtectedRoute from "./Authentication/ProtectedRoute";
import { AuthProvider } from "./Authentication/AuthContext";

//ADMIN-RELATED COMPONENTS//
import AdminDash from "./admin/AdminDashboard";
import ManageMarkets from "./admin/ManageMarkets";
import ManageCustomers from "./admin/ManageCustomers";
import ManageMarketOwners from "./admin/ManageMarketOwners";
import AddCustomer from "./admin/AddCustomer";
import EditCustomer from "./admin/EditCustomer";
import ViewCustomer from "./admin/ViewCustomer";
import EditMarketOwner from "./admin/EditMarketOwner";
import ViewMarketOwner from "./admin/ViewMarketOwner";
import AddMarket from "./admin/AddMarket";
import ViewMarket from "./admin/ViewMarket";
import EditMarket from "./admin/EditMarket";
import RegisterMarketOwner from "./admin/RegisterMarketOwner";

//OWNER-RELATED COMPONENTS//
import OwnerDashboard from "./owner/OwnerDashboard"; 
import ManageMarketInfo from "./owner/ManageMarketInfo";
import ManageBookings from "./owner/ManageBookings";
import ManageReports from "./owner/ManageReports";
import ManagePaymentInfo from "./owner/ManagePaymentInfo";
import SettingAccount from "./owner/SettingAccount";

//CUSTOMER-RELATED COMPONENTS//
import CustomerDash from "./customer/CustomerDashboard";
import BrowseMarket from "./customer/BrowseMarket";
import ManagePayment from "./customer/ManagePayment";
import PayWithControlNumber from "./customer/PayWithControlNumber";
import SystemSetting from "./customer/SystemSetting";
import FloorsInfo from "./customer/FloorsInfo";
import MarketSpacesInfo from "./customer/MarketSpacesInfo";
import BookingInfo from "./customer/BookingInfo";

function App() {
  return (
      <AuthProvider>

            <Routes>
      <Route path="/" element={<LoginForm />} />
      <Route path="/forgot-password" element={<ForgotPasswordForm />} />
      <Route path="/register-form" element={<RegisterForm />} />

      {/* Admin */}
      <Route path="/admin-dash" element={<AdminDash />} />
      <Route path="/manage-markets" element={<ManageMarkets />} />
      <Route path="/manage-customers" element={<ManageCustomers />} />
      <Route path="/market-owners" element={<ManageMarketOwners />} />
      <Route path="/add-customer" element={<AddCustomer />} />
      <Route path="/edit-customer/:id" element={<EditCustomer />} />
      <Route path="/view-customer/:id" element={<ViewCustomer />} />
      <Route path="/market-owners/:id" element={<ViewMarketOwner />} />
      <Route path="/edit-market-owner/:id" element={<EditMarketOwner />} />
      <Route path="/add-market" element={<AddMarket />} />
      <Route path="/view-market/:id" element={<ViewMarket />} />
      <Route path="/edit-market/:id" element={<EditMarket />} />
      <Route path="/register_market_owner" element={<RegisterMarketOwner/>}/>

      {/* Owner */}
      <Route path="/owner-dash" element={<OwnerDashboard />} />
      <Route path="/market-info" element={<ManageMarketInfo />} />
      <Route path="/manage-bookings" element={<ManageBookings />} />
      <Route path="/manage-reports" element={<ManageReports />} />
      <Route path="/payment-info" element={<ManagePaymentInfo />} />
      <Route path="/setting-accounts" element={<SettingAccount />} />
    

      {/* Customer */}
      <Route path="/dashboard" element={<CustomerDash />} />
      <Route path="/browse-market" element={<BrowseMarket />} />
      <Route path="/booking-info" element={<BookingInfo />} />
      <Route path="/manage-payments" element={<ManagePayment />} />
      <Route path="/pay" element={<PayWithControlNumber/>} />
      <Route path="/system-setting" element={<SystemSetting />} />
      <Route path="/select-floors" element={<FloorsInfo/>} />
      <Route path="/market-spaces" element={<MarketSpacesInfo />} />
    </Routes>
    </AuthProvider>
  );
}

export default App;
