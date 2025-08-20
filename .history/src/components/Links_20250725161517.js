// src/components/links.js
const links = {
  Admin: [
    { label: "Dashboard", path: "/admin-dash", icon: "speedometer2" },
    { label: "Manage Markets", path: "/manage-markets", icon: "box-seam" },
    { label: "Manage Customers", path: "/manage-customers", icon: "people-fill" },
    { label: "Manage Market Owners", path: "/market-owners", icon: "person-badge" },
    { label: "Generate Report", path: "/generate-report", icon: "bar-chart-line" },
    { label: "Account Settings", path: "/account-settings", icon: "gear-fill" },
    { label: "Logout", path: "/logout", icon: "box-arrow-right" },
  ],

  // Owner: [
  //   { label: "Dashboard", path: "/owner-dash", icon: "speedometer2" },
  //   { label: "Manage Market Information", path: "/market-info", icon: "info-circle" },
  //   { label: "Manage Bookings", path: "/manage-bookings", icon: "calendar-check" },
  //   { label: "Manage Reports", path: "/manage-reports", icon: "bar-chart-line" },
  //   { label: "Manage Payment Information", path: "/payment-info", icon: "credit-card" },
  //   { label: "Setting Account", path: "/setting-account", icon: "gear-fill" },
  //   { label: "Logout", path: "/logout", icon: "box-arrow-right" },
  //   { label: "Market", path: "/market", icon: "box-arrow-right" },
  // ],
  Owner: [
  { label: "Dashboard", path: "/owner", icon: "speedometer2" },
  { label: "Manage Market Information", path: "/owner/market-info", icon: "info-circle" },
  { label: "Manage Bookings", path: "/owner/manage-bookings", icon: "calendar-check" },
  { label: "Manage Reports", path: "/owner/manage-reports", icon: "bar-chart-line" },
  { label: "Manage Payment Information", path: "/owner/payment-info", icon: "credit-card" },
  { label: "Setting Account", path: "/owner/setting-account", icon: "gear-fill" },
  { label: "Logout", path: "/logout", icon: "box-arrow-right" },
  { label: "Market", path: "/owner/market", icon: "box-arrow-right" },
],


  Customer: [
    { label: "Dashboard", path: "/dashboard", icon: "speedometer2" },
    { label: "Browse Market", path: "/browse-market", icon: "shop" },
    { label: "Booking Information", path: "/booking-info", icon: "file-earmark-text" },
    { label: "Manage Payment", path: "/manage-payment", icon: "credit-card" },
    { label: "System Setting", path: "/system-setting", icon: "gear-fill" },
    { label: "Logout", path: "/logout", icon: "box-arrow-right" },
  ],
};

export default links;
