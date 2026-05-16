const dns = require("node:dns");
dns.setServers(["8.8.8.8", "8.8.4.4"]);

const dotenv = require("dotenv");
dotenv.config();
const express = require("express");
const cors = require("cors");
const app = express();
const port = process.env.PORT;
const { MongoClient, ServerApiVersion, ObjectId } = require("mongodb");
const uri = process.env.MONGODB_URI;
app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.send("welcome to wanderlust server!");
});

const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  },
});
async function run() {
  try {
    // Connect the client to the server	(optional starting in v4.7)
    await client.connect();
    // Send a ping to confirm a successful connection
    await client.db("admin").command({ ping: 1 });
    const db = await client.db("wanderlust-practice");
    const destinationColl = await db.collection("destinations");

    // All gets here

    app.get("/destinations", async (req, res) => {
      const result = await destinationColl.find().toArray();

      res.json(result);
    });
    app.get("/destination/:id", async (req, res) => {
      const result = await destinationColl.findOne({
        _id: new ObjectId(req.params.id),
      });

      res.json(result);
    });

    // All Posts here
    app.post("/destination", async (req, res) => {
      const newDestination = req.body;

      const result = await destinationColl.insertOne(newDestination);
      res.json(result);
    });

    // All patches here
    app.patch("/destination/:id", async (req, res) => {
      const id = req.params.id;
      const updatedData = req.body;

      const result = await destinationColl.updateOne(
        { _id: new ObjectId(id) },
        { $set: updatedData },
      );
      res.json(result);
    });

    // All deletes here
    app.delete("/destination/:id", async (req, res) => {
      const id = req.params.id;
      const result = await destinationColl.deleteOne({ _id: new ObjectId(id) });
      res.json(result);
    });
  } finally {
    // Ensures that the client will close when you finish/error
    // await client.close();
  }
}
run().catch(console.dir);

app.listen(port, () => {
  console.log(`server is running in http://localhost:${port}`);
});
