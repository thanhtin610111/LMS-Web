export default function Footer() {
  return (
    <footer className="bg-gray-50 ">
      <div className="max-w-7xl mx-auto px-6 py-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-10">

        <div>
          <div className="flex items-center space-x-3 mb-3">
            <img
              src="http://localhost:5002/uploads/logoLMS2.png"
              alt="LMS+"
              className="h-12 w-auto"
            />
         
          </div>
          <p className="text-gray-600 text-sm leading-relaxed">
            Hệ thống học tập thông minh tích hợp AI — hỗ trợ giảng dạy hiện đại,
            học tập cá nhân hóa và quản lý khóa học hiệu quả.
          </p>
        </div>

     
        <div>
          <h3 className="font-semibold text-gray-800 mb-3">Liên hệ</h3>
          <ul className="text-sm text-gray-600 space-y-2">
            <li className="flex gap-2">
              <span className="font-medium text-gray-800">Email:</span>
              <span className="text-gray-700">supportLMS+@Gmail.com</span>
            </li>
            <li className="flex gap-2">
              <span className="font-medium text-gray-800">Hotline:</span>
              <span className="text-gray-700">(+84) 123 456 789</span>
            </li>
            <li className="flex gap-2">
              <span className="font-medium text-gray-800">Địa chỉ:</span>
              <span className="text-gray-700">Trường Đại học Nguyễn Tất Thành — HCM</span>
            </li>
          </ul>
        </div>


        <div>
          <h3 className="font-semibold text-gray-800 mb-3">Kết nối</h3>
          <div className="flex items-center space-x-4">
            <a className="text-gray-500 hover:text-blue-600" href="#"><i className="fab fa-facebook text-2xl"></i></a>
            <a className="text-gray-500 hover:text-red-600" href="#"><i className="fab fa-youtube text-2xl"></i></a>
            <a className="text-gray-500 hover:text-gray-800" href="#"><i className="fab fa-github text-2xl"></i></a>
            <a className="text-gray-500 hover:text-blue-400" href="#"><i className="fab fa-linkedin text-2xl"></i></a>
          </div>
        </div>

       

      </div>

      <div className="bg-white border-t py-4 text-center text-gray-500 text-sm">
        © 2025 <span className="font-semibold text-gray-700">LMS+</span>. Được phát triển bởi sinh viên Nguyễn Tất Thành
      </div>
    </footer>
  );
}
