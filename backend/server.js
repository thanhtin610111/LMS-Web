const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const bodyParser = require('body-parser');
const path = require('path'); 
const app = express();


// Middleware
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
// CORS
app.use(cors({
  origin: 'http://localhost:5173', 
  credentials: true
}));



app.use('/src/assets', express.static(path.join(__dirname, '../frontend/src/assets')));

// MongoDB connection
mongoose.connect('')
  .then(() => console.log('Connected to MongoDB'))
  .catch(err => console.error('Failed to connect to MongoDB:', err));

// Routes
const userRoutes = require('./routes/userRouter');
const courseRoutes = require("./routes/courseRoutes");
const lessonRoutes = require("./routes/lessonRoutes");
const enrollmentRoutes = require("./routes/enrollmentRoutes");
const moduleRoutes = require("./routes/moduleRoutes");
const scormRoutes = require("./routes/scormRoutes");
const quizRoutes = require("./routes/quizRoutes");
const uploadRoutes = require("./routes/uploadRoutes");
const majorRoutes = require("./routes/majorRoutes");
const chatbotRoutes = require("./routes/chatbotRoutes");
const submissionRoutes = require("./routes/submissionRoutes");

app.use("/api/uploads", uploadRoutes);
app.use("/uploads", express.static(path.join(__dirname, "uploads")));
app.use("/api/users", userRoutes);
app.use("/api/courses", courseRoutes);
app.use("/api/lessons", lessonRoutes);
app.use("/api/enrollments", enrollmentRoutes);
app.use("/api/modules", moduleRoutes);
app.use("/api/scorms", scormRoutes);
app.use("/api/quizzes", quizRoutes);
app.use("/api/majors", majorRoutes);
app.use("/api/chatbot", chatbotRoutes);
app.use("/api/submission", submissionRoutes);


const PORT = 5002;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});