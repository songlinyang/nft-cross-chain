const { task } = require("hardhat/config");
const { networkConfig } = require("../helper-hardhat-config");


task("burn-nft-cross")
    .addOptionalParam("chainseletor","chain seletor of dest chain")
    .addOptionalParam("receive","nft id to burn and cross")
    .addParam("tokenid","nft id to burn and cross")
    .setAction(async (taskArgs, hre) => {
        const { ethers, getNamedAccounts, deployments } = hre;
        let chainSeletor;
        let receive;
        const tokenId = taskArgs.tokenid;
        const { firstAccount } = await getNamedAccounts();

        if(taskArgs.chainSeletor){
            chainSeletor = taskArgs.chainSeletor;
        }else{
            chainSeletor = networkConfig[network.config.chainId].compainChainSeletor;
        }

        if (taskArgs.receive) {
            receive = taskArgs.receive;
        }else{
            //在源链上如何拿到另一个目标链上的合约信息,通过在hardhat.config.js中配置companionNetworks
            const nftPoolLockAndReleaseDeployment = hre.companionNetworks["destchain"].deployments.get("NFTPoolLockAndRelease");
            receive = (await nftPoolLockAndReleaseDeployment).address;
        }

        //往合约转移一些link token 用于支付跨链费用
        const linkTokenAddr = networkConfig[network.config.chainId].linkToken;
        const linkToken = await ethers.getContractAt("LinkToken",linkTokenAddr);
        const nftPoolBurnAndMint = await ethers.getContract("NFTPoolBurnAndMint", firstAccount);
        const transferTx = await linkToken.transfer(nftPoolBurnAndMint.target,ethers.parseEther("10"));
        await transferTx.wait(6);
        console.log(`Transferred 10 LINK to NFTPoolBurnAndMint at ${nftPoolBurnAndMint.target} for cross chain fee payment.`);
        const balance = await linkToken.balanceOf(nftPoolBurnAndMint.target);
        console.log(`NFTPoolBurnAndMint LINK balance: ${ethers.formatEther(balance)} LINK`);

        //先approve
        const wnft = await ethers.getContract("WrappedMyToken", firstAccount);
        await wnft.approve(nftPoolBurnAndMint.target,tokenId);
        console.log(`Approved Wrapped NFT ID ${tokenId} for transfer by NFTPoolBurnAndMint at ${nftPoolBurnAndMint.target}`);
        //burn and send
        const burnTx =await nftPoolBurnAndMint.burnAndSendNFT(tokenId,firstAccount,chainSeletor,receive);
        console.log(`Wrapped NFT ID ${tokenId} burned and cross chain request sent to chain selector ${chainSeletor}`);
    
    })