import { MongoClient } from "mongodb";
import { Task } from "./models/task.interface";
// Mi collego all'istanza di MongoDB
const client = new MongoClient("mongodb://localhost:27017");

// Seleziono il database "tasks"
const db = client.db("UltimoStopCode");

// Seleziono la collection "tasks"
const tasks = db.collection<Task>("tasks");
// Esporto un oggetto che ha un campo per ogni collection che voglio usare
export const mongodb = {
  tasks: tasks,
};
