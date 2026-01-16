import express from "express";
import session from "express-session";
import path from "path";
import fs from "fs";
import cors from "cors";
import { fileURLToPath } from "url";

const app = express();
const port = process.env.PORT || 3000;
app.use(cors());
app.use(express.json());

const readTasks = () => {
  try {
    const data = fs.readFileSync("data.json");
    return JSON.parse(data);
  } catch (err) {
    console.error("Error reaading data.json:", err);
    return [];
  }
};

const writeTasks = (tasks) => {
  try {
    fs.writeFileSync("data.json", JSON.stringify(tasks, null, 1));
  } catch (err) {
    console.error("Error writing data.json:", err);
  }
};

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const frontendPath = path.join(__dirname, "../Front-End");

app.use(express.urlencoded({ extended: true }));
app.use(express.json());

app.use(express.static(frontendPath));

app.use(
  session({
    name: "connect.sid",
    secret: "keyboard cat",
    resave: false,
    saveUninitialized: false,
    cookie: {
      maxAge: 60 * 1000, // 1 minute
    },
  })
);

app.get("/", (req, res) => {
  res.sendFile(path.join(frontendPath, "Home-page.html"));
});

// LOGIN PAGE
app.get("/login", (req, res) => {
  res.sendFile(path.join(frontendPath, "signup-Page.html"));
});

// LOGIN ACTION
app.post("/login", (req, res) => {
  const { username } = req.body;
  req.session.user = username;
  res.sendStatus(200);
  // res.redirect("/dashboard");
});

// DASHBOARD (PROTECTED)
app.get("/dashboard", (req, res) => {
  if (!req.session.user) {
    return res.redirect("/login");
  }
  res.sendFile(path.join(frontendPath, "To-Do-API.html"));
});

// LOGOUT
app.get("/logout", (req, res) => {
  req.session.destroy(() => {
    res.clearCookie("connect.sid");
    res.redirect("/login");
  });
});

app.get("/tasks", (req, res) => {
  const tasks = readTasks();
  res.json(tasks);
});

app.post("/tasks", (req, res) => {
  const tasks = readTasks();
  console.log("Current tasks before adding new task", tasks);

  const newTask = {
    id: Date.now(),
    ...req.body,
  };

  tasks.splice(1, 0, newTask);
  console.log("Tasks after adding new tasks:", tasks);

  writeTasks(tasks);
  res.status(200).json(newTask);
});
// Update a task
app.put("/tasks/:id", (req, res) => {
  const tasks = readTasks();
  const taskId = parseInt(req.params.id);
  const index = tasks.findIndex((task) => task.id === taskId);
  if (index !== -1) {
    tasks[index] = { ...tasks[index], ...req.body };
    writeTasks(tasks);
    res.json(tasks[index]);
  } else {
    res.status(404).json({ message: "Task not found" });
  }
});

// Delete a task
app.delete("/tasks/:id", (req, res) => {
  let tasks = readTasks();
  const taskId = parseInt(req.params.id);

  const originalLength = tasks.length;
  tasks = tasks.filter((task) => task.id !== taskId);

  if (tasks.length < originalLength) {
    console.log("deleted"); // log if a task removed
    writeTasks(tasks);
    res.status(204).send(); // no content needed
  } else {
    res.status(404).json({ error: "Task not found" }); // task not found
  }
});

app.listen(port, () => {
  console.log(` Server running at → http://localhost:${port}`);
});
