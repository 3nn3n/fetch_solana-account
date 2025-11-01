import { createTransactionMessage, generateKeyPairSigner, setTransactionMessageFeePayerSigner, pipe, setTransactionMessageLifetimeUsingBlockhash, appendTransactionMessageInstruction, appendTransactionMessageInstructions, signTransactionMessageWithSigners, assertIsSendableTransaction, SendableTransaction } from "@solana/kit";
import { Client } from "./client.js";
import {getCreateAccountInstruction} from '@solana-program/system';
import {getInitializeMintInstruction, getMintSize, TOKEN_PROGRAM_ADDRESS} from "@solana-program/token"
import "@solana-program/compute-budget"
import { estimateComputeUnitLimitFactory, getSetComputeUnitLimitInstruction } from "@solana-program/compute-budget";


export async function createMint(client: Client, options: {decimals?: number} = {}) {

  const payer = client.wallet;
  const mint = await generateKeyPairSigner();
  const mintSize = getMintSize();
  const mintRent = await client.rpc.getMinimumBalanceForRentExemption(BigInt(mintSize)).send();
  const programAddress = TOKEN_PROGRAM_ADDRESS;



const createAccountIx =  getCreateAccountInstruction({
    payer,
    newAccount: mint,
    space: mintSize,
    lamports: mintRent,
    programAddress,
  });


const initializeMintIx = getInitializeMintInstruction({
  mint: mint.address,
  decimals: options.decimals ?? 0,
  mintAuthority: client.wallet.address,
  freezeAuthority: client.wallet.address,
});

const {value: latestBlockhash} = await client.rpc.getLatestBlockhash().send();

const transactionMessage = await pipe(
    createTransactionMessage({version: 0}),
    (tx) => setTransactionMessageFeePayerSigner(client.wallet, tx),
    (tx) => setTransactionMessageLifetimeUsingBlockhash(latestBlockhash, tx),
    (tx) => appendTransactionMessageInstructions([createAccountIx, initializeMintIx], tx),
    (tx) => client.estimateAndSetComputeUnitLimit(tx),

  )


const transaction = await signTransactionMessageWithSigners(transactionMessage);
assertIsSendableTransaction(transaction);

await client.sendAndConfirmTransaction(transaction as any, {commitment: "confirmed"});

return mint.address;

}