import { HttpRepository } from "@/common/api/repository/HttpRepository";
import { Transaction } from "./type";

export const transactionApiRepository = new HttpRepository<
  Transaction,
  number,
  Partial<Transaction>
>("/api/transaction");
