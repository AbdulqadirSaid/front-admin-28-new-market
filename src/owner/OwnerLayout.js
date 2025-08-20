import { Outlet } from "react-router-dom";
import Header from "../components/Header";
import Sidebar from "../components/Sidebar";
import Footer from "../components/Footer";

const OwnerLayout = () => {
  return (
    <div>
      <Header />
      <div className="d-flex">
        <Sidebar />
        <main className="p-3" style={{ flex: 1 }}>
          <Outlet />
        </main>
      </div>
      <Footer />
    </div>
  );
};

export default OwnerLayout;
