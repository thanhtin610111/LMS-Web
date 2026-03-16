import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";

export default function SuggestionBox({ userId }) {
  const [suggestions, setSuggestions] = useState([]);

  useEffect(() => {
    const fetchSuggestions = async () => {
      try {
       
        const res = await axios.get(`http://localhost:5002/api/users/${userId}/suggestions`);
        setSuggestions(res.data || []);
      } catch (err) {
        console.error("Lỗi khi lấy gợi ý khóa học:", err);
      }
    };

    fetchSuggestions();
  }, [userId]);

  return (
    <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm hover:shadow-md transition">
      <h4 className="font-semibold text-blue-600 text-lg">Gợi ý khóa học </h4>

      {suggestions.length === 0 && (
        <p className="text-gray-500 text-sm mt-3 italic">Không có gợi ý nào.</p>
      )}

      <ul className="mt-3 text-sm text-gray-700 space-y-2 list-disc list-inside">
        {suggestions.map((course) => (
          <li key={course._id}>
            <Link
              to={`/course/${course._id}`}
              className="text-blue-500 hover:underline"
            >
              {course.title}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
