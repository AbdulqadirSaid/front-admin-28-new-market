import LoginForm from "./LoginForm";
import RegisterForm from "./RegisterForm";
import ForgotPasswordForm from "./ForgotPasswordForm";
import "./../node_modules/bootstrap/dist/css/bootstrap.min.css";
import "./App.css";
import { Route, Routes } from "react-router-dom";

//ADMIN-RELATED COMPONENTS//
import AdminDash from "./admin/AdminDashboard";
import ManageMarkets from "./admin/ManageMarkets";
import ManageCustomers from "./admin/ManageCustomers";
import ManageMarketOwners from "./admin/ManageMarketOwners";
import GenerateReport from "./admin/GenerateReport";
import AccountSettings from "./admin/AccountSettings";
import AddMarketOwnerForm from "./admin/AddMarketOwnerForm";
import AddCustomer from "./admin/AddCustomer";
import EditCustomer from "./admin/EditCustomer";
import ViewCustomer from "./admin/ViewCustomer";
import EditMarketOwner from "./admin/EditMarketOwner";
import ViewMarketOwner from "./admin/ViewMarketOwner";
import AddMarket from "./admin/AddMarket";
import ViewMarket from "./admin/ViewMarket";
import EditMarket from "./admin/EditMarket";

//OWNER-RELATED COMPONENTS//
import OwnerDash from "./owner/OwnerDashboard";
import ManageMarketInfo from "./owner/ManageMarketInfo";
import ManageBookings from "./owner/ManageBookings";
import ManageReports from "./owner/ManageReports";
import ManagePaymentInfo from "./owner/ManagePaymentInfo";
import SettingAccount from "./owner/SettingAccount";
 import OwnerLayout from "./owner/OwnerLayout";

//CUSTOMER-RELATED COMPONENTS//
import CustomerDash from "./customer/CustomerDashboard";
import BrowseMarket from "./customer/BrowseMarket";
import BookingForm from "./customer/BookingForm";
import BookingInfo from "./customer/BookingInfo";
import ManagePayment from "./customer/ManagePayment";
import SystemSetting from "./customer/SystemSetting";
import MarketSpaceSelector from "./customer/MarketSpaceSelector";

function App() {
  return (
    <Routes>
      <Route path="/" element={<LoginForm />} />
      <Route path="/forgot-password" element={<ForgotPasswordForm />} />
      <Route path="/register-form" element={<RegisterForm />} />

      {/* Admin */}
      <Route path="/admin-dash" element={<AdminDash />} />
      <Route path="/manage-markets" element={<ManageMarkets />} />
      <Route path="/manage-customers" element={<ManageCustomers />} />
      <Route path="/market-owners" element={<ManageMarketOwners />} />
      <Route path="/generate-report" element={<GenerateReport />} />
      <Route path="/account-settings" element={<AccountSettings />} />
      <Route path="/add-market-owner" element={<AddMarketOwnerForm />} />
      <Route path="/add-customer" element={<AddCustomer />} />
      <Route path="/edit-customer/:id" element={<EditCustomer />} />
      <Route path="/view-customer/:id" element={<ViewCustomer />} />
      <Route path="/market-owners/:id" element={<ViewMarketOwner />} />
      <Route path="/edit-market-owner/:id" element={<EditMarketOwner />} />
      <Route path="/add-market" element={<AddMarket />} />
      <Route path="/view-market/:id" element={<ViewMarket />} />
      <Route path="/edit-market/:id" element={<EditMarket />} />

      {/* Owner */}
      {/* <Route path="/owner-dash" element={<OwnerDash />} />
      <Route path="/market-info" element={<ManageMarketInfo />} />
      <Route path="/manage-bookings" element={<ManageBookings />} />
      <Route path="/manage-reports" element={<ManageReports />} />
      <Route path="/payment-info" element={<ManagePaymentInfo />} />
      <Route path="/setting-account" element={<SettingAccount />} /> */}

     

    <Route path="/owner" element={<OwnerLayout />}>
      <Route index element={<OwnerDash />} />
      <Route path="market-info" element={<ManageMarketInfo />} />
      <Route path="manage-bookings" element={<ManageBookings />} />
      <Route path="manage-reports" element={<ManageReports />} />
      <Route path="payment-info" element={<ManagePaymentInfo />} />
      <Route path="setting-account" element={<SettingAccount />} />
      <Route path="market" element={<MarketInfor />} />
    </Route>

    

      {/* Customer */}
      <Route path="/dashboard" element={<CustomerDash />} />
      <Route path="/browse-market" element={<BrowseMarket />} />
      <Route path="/booking" element={<BookingForm />} />
      <Route path="/booking-info" element={<BookingInfo />} />
      <Route path="/manage-payment" element={<ManagePayment />} />
      <Route path="/system-setting" element={<SystemSetting />} />
      <Route path="/market-space-select" element={<MarketSpaceSelector />} />
    </Routes>
  );
}

export default App;
