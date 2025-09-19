export interface Transaction {
  timestamp: number; // Unix timestamp in seconds or ms
  hash: string; // Unique transaction hash
  from: string; // Sender address
  to: string; // Receiver address
  value: number; // Amount transferred
}
