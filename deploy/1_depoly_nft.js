const { ethers } = require("hardhat");

module.exports = async ({ getNamedAccounts, deployments }) => {
    const { deploy,log } = deployments;
    const { firstAccount } = await getNamedAccounts();
    log("Deploying NFT contract...");
    await deploy("MyToken", {
        Contract: "MyToken",
        from: firstAccount,
        args: ["MyToken", "MTK"],
        log: true,
    });
    log("NFT contract deployed.");

}

module.exports.tags = ["sourcechain","all"];  