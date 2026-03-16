import { useEffect, useState,useRef } from "react";
import axios from "axios";
import CourseCard from "./CourseCard";
import SuggestionBox from "./SuggestionBox";
import AIChatbot from "../AIChatbot/AIChatbot";
export default function Home() {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
   const chatbotRef = useRef();
  const user = JSON.parse(localStorage.getItem("user")); 
  const userId = user?._id;
 
  useEffect(() => {
    axios
      .get("http://localhost:5002/api/courses")
      .then((res) => {
        setCourses(res.data);
        setLoading(false);
      })
      .catch((err) => {
        console.error(" Lỗi khi lấy danh sách khóa học:", err);
        setLoading(false);
      });
  }, []);

  return (
    <main className="bg-gray-50 min-h-screen">
      <section className="relative py-16 text-center text-white">
  <img
    src="http://localhost:5002/uploads/background.png"
    className="absolute inset-0 w-full h-full object-cover z-0"
  />
  <div className="relative z-10">
    <h1 className="text-4xl font-bold mb-3">
      <span className="text-yellow-500">Chào mừng đến với LMS+</span> 
    </h1>
    <p className="text-base max-w-2xl mx-auto leading-relaxed opacity-90">
      Hệ thống quản lý học tập thông minh tích hợp AI — giúp học tập hiệu quả,
      cá nhân hóa lộ trình và hỗ trợ giảng dạy sáng tạo.
    </p>
    <div className="mt-8 flex justify-center gap-4">
      <a
        href="/courses"
        className="px-6 py-3 bg-yellow-300 text-gray-800 font-semibold rounded-xl shadow hover:bg-yellow-300 transition"
      >
        Khám phá các khóa học
      </a>
      <a
        onClick={() => chatbotRef.current?.openChat()}
        className="px-6 py-3 bg-white text-blue-600 font-semibold rounded-xl shadow hover:bg-blue-100 transition"
      >
        AI ChatBot
      </a>
    </div>
  </div>
</section>

      {/* 🔹 Nội dung chính */}
      <section className="container mx-auto px-6 py-12 grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          <h2 className="text-2xl font-semibold text-blue-700 border-l-4 border-blue-500 pl-3">
            Khóa học nổi bật
          </h2>

          {loading ? (
            <p className="text-gray-500 mt-4">Đang tải danh sách khóa học...</p>
          ) : courses.length === 0 ? (
            <p className="text-gray-500 mt-4">Chưa có khóa học nào được tạo.</p>
          ) : (
            <div className="grid grid-cols-3 gap-6">
              {courses.sort((a, b) => (b.studentsCount || 0) - (a.studentsCount || 0)) 
              .slice(0, 6)
              .map((course) => (
                <CourseCard
                  key={course._id}
                  id={course._id}
                  title={course.title}
                  teacher={course.teacher?.name || "Không rõ giảng viên"}
                  description={course.description || ""}
                  thumbnail={course.thumbnail }
                  major={course.major?.name}
                  studentsCount={course.studentsCount}
                />
              ))}
            </div>


          )}
        </div>

       <aside className="space-y-2 mt-15">
        {userId && <SuggestionBox userId={userId} />} 
               <AIChatbot ref={chatbotRef} user={user} />
              
      </aside>
      
      </section>
    </main>
  );
}
