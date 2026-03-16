import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import axios from "axios";
import ProfileSidebar from "./ProfileSidebar";
import StudentDashboard from "./StudentDashboard";
import TeacherDashboard from "./TeacherDashboard";
import AdminDashboard from "./AdminOverview";
import ProfileSettings from "./ProfileSettings";
import StudentOverview from "./StudentOverview";
import TeacherOverview from "./TeacherOverview";
import AdminManageUser from "./AdminManageUser";
import AdminManageCourse from "./AdminManageCourse";
import AdminOverview from "./AdminOverview";
export default function ProfileDashboard() {
  const [user, setUser] = useState(null);
  const [activeTab, setActiveTab] = useState("overview"); 
  const userId = localStorage.getItem("userId");
  const location = useLocation(); 

  useEffect(() => {
    axios.get(`http://localhost:5002/api/users/profile/${userId}`)
      .then(res => setUser(res.data))
      .catch(err => console.error(err));
  }, [userId]);

  useEffect(() => {
    const query = new URLSearchParams(location.search);
    const tab = query.get("tab");
    if (tab) setActiveTab(tab);
  }, [location.search]);

  if (!user) return <p className="text-center mt-10">Đang tải...</p>;

  return (
    <div className="flex min-h-screen bg-gray-50">
      <ProfileSidebar user={user} activeTab={activeTab} setActiveTab={setActiveTab} />

      <main className="flex-1 p-6">
        {activeTab === "settings" && <ProfileSettings user={user} />}

        {user.role === "student" && activeTab === "overview" && <StudentOverview user={user} />}
         {user.role === "teacher" && activeTab === "overview" && <TeacherOverview user={user} />}

        {user.role === "student" && activeTab === "dashboard" && <StudentDashboard user={user} />}
        {user.role === "teacher" && activeTab === "dashboard" && <TeacherDashboard user={user} />}

        {user.role === "admin" && activeTab === "manage-user" && <AdminManageUser user={user} />}
         {user.role === "admin" && activeTab === "manage-course" && <AdminManageCourse user={user} />}
            {user.role === "admin" && activeTab === "overview" && <AdminOverview user={user} />}
      </main>
    </div>
  );
}
