/** @format */

const express = require("express");
const cors = require("cors");
const { ObjectId } = require("mongodb");
const { MongoClient, ServerApiVersion } = require("mongodb");
require("dotenv").config();

const app = express();
const port = 3000;

// ✅ Middleware at the top
app.use(cors());
app.use(express.json());

const uri = `mongodb+srv://${process.env.DB_USER}:${process.env.DB_PASS}@cluster0.przhxyy.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0`;

const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  },
});

async function run() {
  try {
    await client.connect();
    const database = client.db("taskManager");
    const taskCollection = database.collection("tasks");

    // Get all tasks
    app.get("/tasks", async (req, res) => {
      try {
        const tasks = await taskCollection.find({}).toArray();
        res.send(tasks);
      } catch (error) {
        res.status(500).send({ message: "Failed to fetch tasks" });
      }
    });

    // Add Task route
    app.post("/addtask", async (req, res) => {
      const task = req.body;

      if (
        !task.title ||
        !task.category ||
        !task.description ||
        !task.deadline ||
        !task.budget ||
        !task.userEmail ||
        !task.userName
      ) {
        return res.status(400).send({ message: "Missing required fields" });
      }

      const result = await taskCollection.insertOne(task);
      res.send(result);
    });

    // Get task by id
    app.get("/tasks/:id", async (req, res) => {
      const { id } = req.params;

      if (!ObjectId.isValid(id)) {
        return res.status(400).send({ message: "Invalid task ID" });
      }

      try {
        const task = await taskCollection.findOne({ _id: new ObjectId(id) });
        if (!task) {
          return res.status(404).send({ message: "Task not found" });
        }
        res.send(task);
      } catch (error) {
        console.error(error);
        res.status(500).send({ message: "Failed to get task" });
      }
    });

    // ✅ Ping check
    await client.db("admin").command({ ping: 1 });
    console.log("✅ Connected to MongoDB!");
  } finally {
    // Keep the client open
  }
}

run().catch(console.dir);

app.get("/", (req, res) => {
  res.send("Hello World!");
});

app.listen(port, () => {
  console.log(`🚀 Server is running on http://localhost:${port}`);
});
