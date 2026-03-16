  import './index.css'  
  import '@fortawesome/fontawesome-free/css/all.min.css';
  import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
  import Home from './pages/Home.jsx';
  import Login from './pages/Login.jsx';
  import Register from './pages/Register.jsx';
  import UserProfile from './pages/UserProfile.jsx';
  import CourseManage from './pages/CourseManage.jsx';
  import CourseModule from './pages/CourseModule.jsx';
  import CourseMembers from './pages/CourseMember.jsx';
  import LessonEditor from './pages/LessonEditor.jsx';
  import QuizPage from './pages/QuizPage.jsx';
  import CourseDetail from './pages/CourseDetail.jsx';
  import LessonDetail from "./pages/LessonDetail.jsx";
  import QuizDetail from "./pages/QuizDetail.jsx";
  import QuizOverview from "./pages/QuizOverview.jsx";
  import SubmissionDetail from "./pages/SubmissionDetail.jsx";
  import CourseScoreOverview from "./pages/CourseScoreOverview.jsx";
  import AllCourse from "./pages/AllCourse.jsx";
  import AdminEditCourse from "./pages/AdminEditCourse";
  const App = () => {
    return (
      <Router>
        <Routes>
          <Route path="/" element={<Home />} />;
           <Route path="/courses" element={<AllCourse />} />;
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/profile" element={<UserProfile />} />
          <Route path="/teacher/course/:id" element={<CourseManage />} />
          <Route path="/teacher/course/:id/members" element={<CourseMembers />} />
          <Route path="/teacher/course/:id/module" element={<CourseModule />} />
          <Route path="/teacher/course/:id/module/:moduleId/lesson/:lessonId" element={<LessonEditor />} />
          <Route path="/teacher/course/:id/module/:moduleId/quizzes/:quizzesId" element={<QuizPage />} />
          <Route path="/course/:id" element={<CourseDetail />} />
          <Route path="/course/:id/module/:moduleId/lesson/:lessonId" element={<LessonDetail />} />
          <Route path="/course/:id/module/:moduleId/quizzes/:quizzesId" element={<QuizDetail />} />
          <Route path="/course/:id/module/:moduleId/quizzes/:quizzesId/overview" element={<QuizOverview />} />
          <Route path="/course/:id/module/:moduleId/quizzes/:quizzesId/submission/:submissionId"element={<SubmissionDetail />}/>
          <Route path="/course/:id/student/:studentId/score"  element={<CourseScoreOverview />}/>
          <Route path="/admin/course/edit/:id" element={<AdminEditCourse />} />

        </Routes>
      </Router>
    );
  };

  export default App;
