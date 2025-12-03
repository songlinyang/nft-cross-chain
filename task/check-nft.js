const { task } = require("hardhat/config");


task("check-nft").setAction(async (taskArgs, hre) => {
    const { ethers, getNamedAccounts, deployments } = hre;
    const { firstAccount } = await getNamedAccounts();
    const nft = await ethers.getContract("MyToken", firstAccount);

    const totalSupply = await nft.totalSupply();
    for (let tokenId = 0; tokenId < totalSupply; tokenId++) {
        const owner = await nft.ownerOf(tokenId);
        console.log(`NFT ID: ${tokenId}, Owner: ${owner}`);
    }
});