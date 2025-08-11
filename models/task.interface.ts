export interface Task {
  titolo: string;
  descrizione: string;
  data_creazione: Date;
  urgente: boolean;
  data_completamento?: Date; //opzionale, presente solo se  task è completo
}
