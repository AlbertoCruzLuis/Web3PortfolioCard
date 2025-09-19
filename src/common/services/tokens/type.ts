export interface Token {
  address: string;
  symbol: string;
  name: string;
  balance: string;
  price: {
    USD: number;
    BTC: number;
    ETH: number;
  };
}
