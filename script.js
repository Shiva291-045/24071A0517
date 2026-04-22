const express = require('express');
const jwt = require('jsonwebtoken');

const app = express();
const PORT = 3000;

const SECRET_KEY = 'your_secret_key';

app.use(express.json());

// Debug middleware
app.use((req, res, next) => {
  console.log(`${req.method} ${req.url}`);
  next();
});

// In-memory DB
let students = [
  { id: 1, name: 'John Doe', age: 20, grade: 'A' },
  { id: 2, name: 'Jane Smith', age: 22, grade: 'B' }
];


//  AUTH MIDDLEWARE (REAL)
function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];

  if (!authHeader) {
    return res.status(401).json({ error: 'No token provided' });
  }

  const token = authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Malformed token' });
  }

  jwt.verify(token, SECRET_KEY, (err, user) => {
    if (err) {
      return res.status(403).json({ error: 'Invalid token' });
    }

    req.user = user;
    next();
  });
}


//  LOGIN ROUTE
app.post('/login', (req, res) => {
  const { username } = req.body;

  if (!username) {
    return res.status(400).json({ error: 'Username is required' });
  }

  const user = { name: username };

  const accessToken = jwt.sign(user, SECRET_KEY, { expiresIn: '1h' });

  res.json({ accessToken });
});


//  GET ALL STUDENTS
app.get('/students', authenticateToken, (req, res) => {
  res.json(students);
});


// GET ONE STUDENT
app.get('/students/:id', authenticateToken, (req, res) => {
  const studentId = parseInt(req.params.id);

  const student = students.find(s => s.id === studentId);

  if (!student) {
    return res.status(404).json({ error: 'Student not found' });
  }

  res.json(student);
});


//  CREATE STUDENT
app.post('/students', authenticateToken, (req, res) => {
  const { name, age, grade } = req.body;

  if (!name || !age || !grade) {
    return res.status(400).json({ error: 'All fields required' });
  }

  const newStudent = {
    id: students.length ? Math.max(...students.map(s => s.id)) + 1 : 1,
    name,
    age,
    grade
  };

  students.push(newStudent);

  res.status(201).json(newStudent);
});


//  UPDATE STUDENT
app.put('/students/:id', authenticateToken, (req, res) => {
  const studentId = parseInt(req.params.id);

  const student = students.find(s => s.id === studentId);

  if (!student) {
    return res.status(404).json({ error: 'Student not found' });
  }

  const { name, age, grade } = req.body;

  if (name !== undefined) student.name = name;
  if (age !== undefined) student.age = age;
  if (grade !== undefined) student.grade = grade;

  res.json(student);
});


//  DELETE STUDENT
app.delete('/students/:id', authenticateToken, (req, res) => {
  const studentId = parseInt(req.params.id);

  const index = students.findIndex(s => s.id === studentId);

  if (index === -1) {
    return res.status(404).json({ error: 'Student not found' });
  }

  const deleted = students.splice(index, 1);

  res.json({
    message: 'Deleted successfully',
    data: deleted[0]
  });
});


// START SERVER
app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});