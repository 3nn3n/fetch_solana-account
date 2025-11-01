import { estimateComputeUnitLimitFactory, getSetComputeUnitLimitInstruction } from "@solana-program/compute-budget";
import {
  Rpc, 
  RpcSubscriptions, 
  SolanaRpcApi, 
  SolanaRpcSubscriptionsApi, 
  TransactionSigner,
  MessageSigner, 
  createSolanaRpc, 
  createSolanaRpcSubscriptions,
  airdropFactory,
  generateKeyPair,
  generateKeyPairSigner,
  createRpc,
  createSubscriptionRpc,
  lamports,
  BaseTransactionMessage,
  TransactionMessageWithFeePayer,
  appendTransactionMessageInstruction,
  sendAndConfirmTransactionFactory,
} from "@solana/kit";



  
function estimateAndSetComputeUnitLimitFactory(
    ...params: Parameters<typeof estimateComputeUnitLimitFactory>
) {
    const estimateComputeUnitLimit = estimateComputeUnitLimitFactory(...params);
    return async <T extends BaseTransactionMessage & TransactionMessageWithFeePayer>(
        transactionMessage: T,
    ) => {
        const computeUnitsEstimate = await estimateComputeUnitLimit(transactionMessage);
        return appendTransactionMessageInstruction(
            getSetComputeUnitLimitInstruction({ units: computeUnitsEstimate }),
            transactionMessage,
        );
    };
}






export type Client = {
  estimateAndSetComputeUnitLimit: ReturnType<typeof estimateAndSetComputeUnitLimitFactory>;
  rpc: Rpc<SolanaRpcApi>;
  rpcSubscriptions: RpcSubscriptions <SolanaRpcSubscriptionsApi>;
  sendAndConfirmTransaction: ReturnType<typeof sendAndConfirmTransactionFactory>;
  wallet: TransactionSigner & MessageSigner;
}

let client: Client | undefined;

export async function createClient(): Promise<Client> {
  if(!client) {

    const rpc = createSolanaRpc('http://127.0.0.1:8899');
    const rpcSubscriptions = createSolanaRpcSubscriptions('ws://127.0.0.1:8900');
    const airdrop = airdropFactory({rpc, rpcSubscriptions});
    const estimateAndSetComputeUnitLimit = estimateAndSetComputeUnitLimitFactory({rpc});
    const sendAndConfirmTransaction = sendAndConfirmTransactionFactory({
      rpc,
      rpcSubscriptions,
    })


    const wallet = await generateKeyPairSigner();

    await airdrop({
      recipientAddress: wallet.address,
      lamports:lamports(1_000_000_000n),
      commitment:"confirmed",
    });

    client = {estimateAndSetComputeUnitLimit,rpc, rpcSubscriptions, sendAndConfirmTransaction, wallet};
    
  }
  return client;
}