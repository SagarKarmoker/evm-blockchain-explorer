import { ethers } from 'ethers';
import { TokenType, type Block, type Transaction, type Log, type TokenTransfer } from '@repo/types';

export function hexToBigInt(hex: string): bigint {
  return BigInt(hex);
}

export function weiToEth(wei: bigint, decimals: number = 18): string {
  return ethers.formatUnits(wei, decimals);
}

export function ethToWei(eth: string): bigint {
  return ethers.parseEther(eth);
}

export function formatAddress(address: string): string {
  return ethers.getAddress(address);
}

export function isAddress(address: string): boolean {
  return ethers.isAddress(address);
}

export function shortenAddress(address: string, chars: number = 4): string {
  if (!isAddress(address)) return address;
  return `${address.slice(0, chars + 2)}...${address.slice(-chars)}`;
}

export function formatBlock(ethersBlock: ethers.Block): Block {
  return {
    hash: ethersBlock.hash ?? '',
    number: Number(ethersBlock.number),
    timestamp: new Date(Number(ethersBlock.timestamp) * 1000),
    parentHash: ethersBlock.parentHash,
    nonce: ethersBlock.nonce,
    difficulty: ethersBlock.difficulty,
    gasLimit: ethersBlock.gasLimit,
    gasUsed: ethersBlock.gasUsed,
    miner: ethersBlock.miner,
    extraData: ethersBlock.extraData,
    baseFeePerGas: ethersBlock.baseFeePerGas ?? undefined,
    transactionCount: ethersBlock.transactions.length,
  };
}

export function formatTransaction(
  ethersTx: ethers.TransactionResponse,
  receipt?: ethers.TransactionReceipt,
): Transaction {
  return {
    hash: ethersTx.hash,
    blockHash: ethersTx.blockHash!,
    blockNumber: Number(ethersTx.blockNumber!),
    transactionIndex: ethersTx.index!,
    from: ethersTx.from,
    to: ethersTx.to,
    value: ethersTx.value,
    gasPrice: ethersTx.gasPrice,
    gasLimit: ethersTx.gasLimit,
    gasUsed: receipt?.gasUsed,
    nonce: Number(ethersTx.nonce),
    input: ethersTx.data,
    status: receipt?.status === 1 ? 'success' : receipt?.status === 0 ? 'failed' : 'pending',
    contractAddress: receipt?.contractAddress,
    cumulativeGasUsed: receipt?.cumulativeGasUsed,
    effectiveGasPrice: receipt?.gasPrice,
  };
}

export function formatLog(ethersLog: ethers.Log): Log {
  return {
    address: ethersLog.address,
    topics: [...ethersLog.topics],
    data: ethersLog.data,
    blockNumber: Number(ethersLog.blockNumber),
    transactionHash: ethersLog.transactionHash,
    transactionIndex: ethersLog.transactionIndex,
    blockHash: ethersLog.blockHash,
    logIndex: ethersLog.index,
    removed: false,
  };
}

// ERC-20 Transfer event: Transfer(address indexed from, address indexed to, uint256 value)
const ERC20_TRANSFER_TOPIC = '0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef';

// ERC-721 Transfer event: Transfer(address indexed from, address indexed to, uint256 indexed tokenId)
// Same topic as ERC-20, but 4 topics instead of 3

// ERC-1155 TransferSingle event: TransferSingle(address indexed operator, address indexed from, address indexed to, uint256 id, uint256 value)
const ERC1155_TRANSFER_SINGLE_TOPIC = '0xc3d58168c5ae7397731d063d5bbf3d657854427343f4c083240f7aacaa2d0f62';

// ERC-1155 TransferBatch event
const ERC1155_TRANSFER_BATCH_TOPIC = '0x4a39dc06d4c0dbc64b70af90fd698a233a518aa5d07e595d983b8c0526c8f7fb';

export function parseTokenTransfer(log: Log): TokenTransfer | null {
  const topics = log.topics;
  
  if (topics.length === 0) return null;

  const eventSignature = topics[0];

  // ERC-20 Transfer
  if (eventSignature === ERC20_TRANSFER_TOPIC && topics.length === 3) {
    return {
      transactionHash: log.transactionHash,
      logIndex: log.logIndex,
      from: ethers.getAddress('0x' + topics[1].slice(26)),
      to: ethers.getAddress('0x' + topics[2].slice(26)),
      value: BigInt(log.data),
      tokenAddress: log.address,
      blockNumber: log.blockNumber,
      timestamp: new Date(), // Will be set from block
      tokenType: TokenType.ERC20,
    };
  }

  // ERC-721 Transfer (4 topics = indexed tokenId)
  if (eventSignature === ERC20_TRANSFER_TOPIC && topics.length === 4) {
    return {
      transactionHash: log.transactionHash,
      logIndex: log.logIndex,
      from: ethers.getAddress('0x' + topics[1].slice(26)),
      to: ethers.getAddress('0x' + topics[2].slice(26)),
      value: 1n,
      tokenAddress: log.address,
      tokenId: BigInt(topics[3]).toString(),
      blockNumber: log.blockNumber,
      timestamp: new Date(),
      tokenType: TokenType.ERC721,
    };
  }

  // ERC-1155 TransferSingle
  if (eventSignature === ERC1155_TRANSFER_SINGLE_TOPIC && topics.length === 4) {
    const decoded = ethers.AbiCoder.defaultAbiCoder().decode(['uint256', 'uint256'], log.data);
    return {
      transactionHash: log.transactionHash,
      logIndex: log.logIndex,
      from: ethers.getAddress('0x' + topics[2].slice(26)),
      to: ethers.getAddress('0x' + topics[3].slice(26)),
      value: decoded[1],
      tokenAddress: log.address,
      tokenId: decoded[0].toString(),
      blockNumber: log.blockNumber,
      timestamp: new Date(),
      tokenType: TokenType.ERC1155,
    };
  }

  return null;
}

export function detectTokenType(log: Log): TokenType | null {
  const topics = log.topics;
  if (topics.length === 0) return null;

  const eventSignature = topics[0];

  if (eventSignature === ERC20_TRANSFER_TOPIC) {
    return topics.length === 4 ? TokenType.ERC721 : TokenType.ERC20;
  }

  if (
    eventSignature === ERC1155_TRANSFER_SINGLE_TOPIC ||
    eventSignature === ERC1155_TRANSFER_BATCH_TOPIC
  ) {
    return TokenType.ERC1155;
  }

  return null;
}
