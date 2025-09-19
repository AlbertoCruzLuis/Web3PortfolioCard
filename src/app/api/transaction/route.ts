import { createController } from "../controller/createCrudController";
import { transactionRepository } from "./transactionRepository";

export const { GET, POST, PUT, DELETE } = createController(
  transactionRepository
);
