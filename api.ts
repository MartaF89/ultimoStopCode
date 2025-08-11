import express from "express";
import bodyParser from "body-parser";

import cors from "cors";
import { tasksWebServices } from "./tasks";
const app = express();
// MIDDLEWARE
app.use(cors());
app.use(bodyParser.json());
// carico le web services dai file esterni
app.use("/tasks", tasksWebServices);

app.listen(3000, () => {
  console.log("** Bookstore API pronto sulla porta 3000 **");
});
