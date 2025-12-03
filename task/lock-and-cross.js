const { task } = require("hardhat/config");
const { networkConfig } = require("../helper-hardhat-config");

// 需要的时候才输入，就是用addOptionalParam,需要用户必填用addParam
task("lock-and-cross")
    .addOptionalParam("chainseletor","chain seletor of dest chain")
    .addOptionalParam("receive","nft id to lock and cross")
    .addParam("tokenid","nft id to lock and cross")
    .setAction(async (taskArgs, hre) => {
        const { ethers, getNamedAccounts, deployments } = hre;
        let  chainSeletor;
        let receive;
        const tokenId = taskArgs.tokenid;
        const { firstAccount } = await getNamedAccounts();

        if(taskArgs.chainSeletor){
            chainSeletor = taskArgs.chainSeletor;
        }else{
            chainSeletor = networkConfig[network.config.chainId].compainChainSeletor;
        }
        console.log("Using chainSeletor is:",chainSeletor);

        if (taskArgs.receive) {
            receive = taskArgs.receive;
        } else {
            //在源链上如何拿到另一个目标链上的合约信息,通过在hardhat.config.js中配置companionNetworks
            const nftPoolBurnAndMintDeployment = hre.companionNetworks["destchain"].deployments.get("NFTPoolBurnAndMint");
            receive = (await nftPoolBurnAndMintDeployment).address;
        }
        //往合约转移一些link token 用于支付跨链费用
        const linkTokenAddr = networkConfig[network.config.chainId].linkToken;
        const linkToken = await ethers.getContractAt("LinkToken",linkTokenAddr);
        const nftPoolLockAndRelease = await ethers.getContract("NFTPoolLockAndRelease", firstAccount);
        const transferTx = await linkToken.transfer(nftPoolLockAndRelease.target,ethers.parseEther("10"));
        await transferTx.wait(6);
        console.log(`Transferred 10 LINK to NFTPoolLockAndRelease at ${nftPoolLockAndRelease.target} for cross chain fee payment.`);
        const balance = await linkToken.balanceOf(nftPoolLockAndRelease.target);
        console.log(`NFTPoolLockAndRelease LINK balance: ${ethers.formatEther(balance)} LINK`);
        //调用lockandSendNFT方法
        const nft = await ethers.getContract("MyToken", firstAccount);
        //先approve
        const approveTx = await nft.approve(nftPoolLockAndRelease.target,tokenId);
        console.log(`Approved NFT ID ${tokenId} for transfer by NFTPoolLockAndRelease at ${nftPoolLockAndRelease.target}`);
        //lock and send
        const lockTx = await nftPoolLockAndRelease.lockAndSendNFT(tokenId, firstAccount, chainSeletor, receive);
        console.log(`NFT ID ${tokenId} locked and cross chain request sent to chain selector ${chainSeletor}`);

    })