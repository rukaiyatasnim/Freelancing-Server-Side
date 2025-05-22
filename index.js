/** @format */
const express = require("express");
const cors = require("cors");
const { ObjectId } = require("mongodb");
const { MongoClient, ServerApiVersion } = require("mongodb");
require("dotenv").config();

const app = express();
const port = 3000;

app.use(cors());
app.use(express.json());

// MongoDB URI and client setup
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
    const bidsCollection = database.collection("bids"); // New bids collection

    // Get all tasks
    app.get("/tasks", async (req, res) => {
      try {
        const tasks = await taskCollection.find({}).toArray();
        res.send(tasks);
      } catch (error) {
        res.status(500).send({ message: "Failed to fetch tasks" });
      }
    });

    // Get tasks for logged-in user
    app.get("/mytasks", async (req, res) => {
      const userEmail = req.headers["x-user-email"];
      if (!userEmail)
        return res.status(400).send({ message: "Missing user email" });
      try {
        const tasks = await taskCollection.find({ userEmail }).toArray();
        res.send(tasks);
      } catch (error) {
        res.status(500).send({ message: "Failed to fetch user tasks" });
      }
    });

    // Add a task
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

    // Get single task by ID
    app.get("/tasks/:id", async (req, res) => {
      const { id } = req.params;
      try {
        const task = await taskCollection.findOne({ _id: new ObjectId(id) });
        if (!task) return res.status(404).send({ message: "Task not found" });
        res.send(task);
      } catch (error) {
        res.status(500).send({ message: "Failed to get task" });
      }
    });

    // Update task by ID
    app.put("/tasks/:id", async (req, res) => {
      const { id } = req.params;
      const updatedTask = req.body;
      try {
        const result = await taskCollection.updateOne(
          { _id: new ObjectId(id) },
          {
            $set: {
              title: updatedTask.title,
              category: updatedTask.category,
              description: updatedTask.description,
              deadline: updatedTask.deadline,
              budget: updatedTask.budget,
              userEmail: updatedTask.userEmail,
              userName: updatedTask.userName,
            },
          }
        );
        if (result.matchedCount === 0) {
          return res.status(404).send({ message: "Task not found" });
        }
        res.send({ message: "Task updated successfully", result });
      } catch (error) {
        res.status(500).send({ message: "Failed to update task" });
      }
    });

    // Delete task by ID
    app.delete("/tasks/:id", async (req, res) => {
      const { id } = req.params;
      try {
        const result = await taskCollection.deleteOne({
          _id: new ObjectId(id),
        });
        if (result.deletedCount === 0) {
          return res
            .status(404)
            .send({ message: "Task not found or already deleted" });
        }
        res.send({ message: "Task deleted successfully" });
      } catch (err) {
        res.status(500).send({ message: "Failed to delete task" });
      }
    });

    // --- New Bids Endpoints ---

    // POST /bids - record a bid by user for a task
    app.post("/bids", async (req, res) => {
      const { userEmail, taskId } = req.body;
      if (!userEmail || !taskId) {
        return res.status(400).send({ message: "Missing userEmail or taskId" });
      }
      try {
        await bidsCollection.insertOne({
          userEmail,
          taskId: new ObjectId(taskId),
          bidDate: new Date(),
        });
        res.send({ message: "Bid recorded" });
      } catch (error) {
        res.status(500).send({ message: "Failed to record bid" });
      }
    });

    // GET /bids/count - get count of bids by user
    app.get("/bids/count", async (req, res) => {
      const userEmail = req.headers["x-user-email"];
      if (!userEmail) {
        return res
          .status(400)
          .send({ message: "Missing user email in header" });
      }
      try {
        const count = await bidsCollection.countDocuments({ userEmail });
        res.send({ bidsCount: count });
      } catch (error) {
        res.status(500).send({ message: "Failed to fetch bid count" });
      }
    });

    // GET /tasks/:taskId/bids/count - get bids count for a specific task
    app.get("/tasks/:taskId/bids/count", async (req, res) => {
      const { taskId } = req.params;
      if (!taskId) return res.status(400).send({ message: "Missing taskId" });

      try {
        const count = await bidsCollection.countDocuments({
          taskId: new ObjectId(taskId),
        });
        res.send({ bidsCount: count });
      } catch (error) {
        res.status(500).send({ message: "Failed to fetch bids count" });
      }
    });

    await client.db("admin").command({ ping: 1 });
    console.log("✅ Connected to MongoDB!");
  } finally {
    // keep server alive
  }
}

run().catch(console.dir);

app.get("/", (req, res) => {
  res.send("Hello World!");
});

app.listen(port, () => {
  console.log(`🚀 Server is running on http://localhost:${port}`);
});
