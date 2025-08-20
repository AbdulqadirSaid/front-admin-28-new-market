const links = {
  Admin: [
    { label: "Dashboard", path: "/admin-dash", icon: "dashboard" },
    {
      label: "Manage Market Infos",
      path: "/manage-market-infos",
      icon: "dashboard",
    },
    { label: "Manage Customers", path: "/manage-customers", icon: "dashboard" },
    {
      label: "Manage Market Owners",
      path: "/market-owners",
      icon: "dashboard",
    },
    { label: "Generate Report", path: "/generate-report", icon: "dashboard" },
    {
      label: "Account Settings ",
      path: "/account-settings",
      icon: "dashboard",
    },
    { label: "Logout", path: "/logout", icon: "dashboard" },
  ],

  Owner: [
    { label: "Dashboard", path: "/owner-dash", icon: "dashboard" },
    {
      label: "Manage Market Information",
      path: "/market-info",
      icon: "dashboard",
    },
    { label: "Manage Bookings", path: "/manage-bookings", icon: "dashboard" },
    { label: "Manage Reports", path: "/manage-reports", icon: "dashboard" },
    {
      label: "Manage Payment Information",
      path: "/payment-info",
      icon: "dashboard",
    },
    { label: "Setting Account", path: "/setting-account", icon: "dashboard" },
    { label: "Logout", path: "/logout", icon: "dashboard" },
  ],

  Customer: [
    { label: "Dashboard ", path: "/dashboard", icon: "dashboard" },
    { label: "Browse Market", path: "/browse-market", icon: "dashboard" },
    { label: "Booking Information", path: "/booking-info", icon: "dashboard" },
    { label: "Manage Payment", path: "/manage-payment", icon: "dashboard" },
    { label: "System Setting", path: "/system-setting", icon: "dashboard" },
    { label: "Logout", path: "/logout", icon: "dashboard" },
  ],
};

export default links;
