import { createMint } from "./createmint.js";
import { createClient} from "./client.js";
import { fetchMint } from "@solana-program/token";
import { unwrapOption } from "@solana/kit";

await execution();

async function execution() {
  const client = await createClient();
  const mintAddress = await createMint(client, {decimals: 2});
  const mintAccount = await fetchMint(client.rpc, mintAddress);

  console.log(`Mint created: ${mintAddress}`);
  console.log(`Mint Lamports: ${mintAccount.lamports}`);
  console.log(`Mint Authority: ${unwrapOption(mintAccount.data.mintAuthority)}`);
  console.log(`Mint Decimals: ${mintAccount.data.decimals}`);
  console.log(`Mint Supply: ${mintAccount.data.supply}`);
}