import express from "express";
import { mongodb } from "./db";
import { Task } from "./models/task.interface";
import { ok } from "assert";
import { ObjectId } from "mongodb";

const router = express.Router();

router.get("/test", (req, res) => {
  res.send({ ok: 1 });
});

//ROTTA PER RECUPERARE LA LISTA PAGINATA DEI TASK
router.get("/", async (req, res) => {
  try {
    const page = +req.query.page || 1; //n di pag, se nnon viene fornito è 1
    //query mongo
    const task = await mongodb.tasks
      .find(
        {}, //nessun filtro prendi tutti i task
        {
          projection: {
            titolo: 1,
            descrizione: 1,
            data_creazione: 1,
            urgente: 1,
            data_completamento: 1,
          },
          limit: 5, //max 5 per pagina
          skip: 5 * (page - 1), //salta i task delle pag precedenti
          sort: [["data_creazione", "desc"]], //ordino per data creazione in ordine decrescente(dal piu recente)
        }
      )
      .toArray(); //restituisci tutti i docum come array

    res.send({
      tasks: task, //tutti i task
      count: await mongodb.tasks.countDocuments(), //conteggio totale
    });
  } catch (e) {
    console.error(e);
    res.status(500).send({ errore: "Impossibile recuperare i task" });
  }
});
//ROTTA PER RECUPERARE I TASKS COMPLETATI IN UN INTERVALLO DI TEMPO PASSATO
//COME QUERY STRING FROM  TO
router.get("/completed-report", async (req, res) => {
  try {
    const from = new Date(req.query.from_date as string);
    const to = new Date(req.query.to_date as string);
    const completati = await mongodb.tasks.countDocuments({
      data_completamento: { $gte: from, $lte: to },
    });
    res.send({
      from_date: from.toISOString(),
      to_date: to.toISOString(),
      completati,
    });
  } catch (e) {
    res
      .status(500)
      .send({ errore: "Impossibile recuperare il report dei task completati" });
  }
});
//ROTTA PER AGGIUNGERE NUOVO TASK
router.post("/task", async (req, res) => {
  try {
    const nuovoTask: Task = {
      ...req.body, //con lo spread operator copio tutto il body
      data_creazione: new Date(), // sovrascrivo la datacreaz e data completamento gia presenti nel body
      data_completamento: null, //inizialmente non completatp
    };
    const result = await mongodb.tasks.insertOne(nuovoTask);
    res.send({ ok: 1, task: nuovoTask });
  } catch (e) {
    res.status(500).send({ errore: "Impossibile aggiungere il nuovo task" });
  }
});
//ROTTA PER MODIFICARE UN TASK ESISTENTE
router.put("/task/:id", async (req, res) => {
  try {
    const id = new ObjectId(req.params.id); //recupero l id dal parametro della rotta
    const aggiornoTask = {
      $set: {
        titolo: req.body.titolo,
        descrizione: req.body.descrizione,
        urgente: req.body.urgente,
      },
    };
    await mongodb.tasks.updateOne({ _id: id }, aggiornoTask);
    res.send({ ok: 1, task: aggiornoTask });
  } catch (e) {
    res.status(500).send({ errore: "Impossibile aggiornare il task" });
  }
});
//ROTTA PER COMPLETARE UN TASK
router.patch("/task/:id", async (req, res) => {
  console.log("PATCH ricevuta per ID:", req.params.id);
  try {
    const id = new ObjectId(req.params.id);
    await mongodb.tasks.updateOne(
      {
        _id: id,
      },
      { $set: { data_completamento: new Date() } }
    );
    res.send({ ok: 1, message: "Task completato" });
  } catch (e) {
    res
      .status(500)
      .send({ errore: "Impossibile impostare completamento al task" });
  }
});
//ROTTA PER ELIMINARE UN TASK
router.delete("/task/:id", async (req, res) => {
  try {
    const id = new ObjectId(req.params.id);
    const result = await mongodb.tasks.deleteOne({ _id: id }); //deleteOne restituisce sempre un oggetto con proprietà deletedCount
    if (result.deletedCount === 0) {
      return res.status(404).send({ errore: "Task non trovato" });
    }

    res.send({ ok: 1, message: "Task eliminato" });
  } catch (e) {
    res.status(500).send({ errore: "Impossibile eliminare il task" });
  }
});

export const tasksWebServices = router;
