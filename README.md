# Web3 Portfolio Card

A simple Web3 portfolio dashboard that displays wallet balances, token distribution, and network selection.

## Features

- Display Ethereum wallet transactions using **Etherscan API**
- Show token distribution in a **pie chart**.
- Responsive UI with **shadcn/ui** components.
- Input validation for Ethereum addresses.
- Skeleton loading while fetching data.
- Supports multiple networks with chain selector.

## Getting Started

### 1. Get an Etherscan API Key

You need an Etherscan API key to fetch token balances and transaction data.

1. Sign up or log in at [Etherscan](https://etherscan.io/login)
2. Navigate to **API-KEYs** in your account dashboard.
3. Generate a new API key.

### 2. Install Dependencies

```bash
pnpm install
# or
npm install
# or
yarn
```

## Usage

Enter your Ethereum wallet address in the Wallet Address input.

Select the network using the Chain Selector dropdown.

View your token balances and distribution chart.

Invalid addresses will show an error message, preventing API calls.

## Tech Stack

- Next.js
- React & TypeScript
- wagmi for Web3 wallet integration
- viem for Ethereum utilities (like address validation)
- shadcn/ui for UI components
- recharts for charts

