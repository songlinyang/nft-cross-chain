const { ethers } = require("hardhat");

module.exports = async ({ getNamedAccounts, deployments }) => {
    const { deploy,log } = deployments;
    const { firstAccount } = await getNamedAccounts();
    log("Deploying WNFT contract...");
    await deploy("WrappedMyToken", {
        Contract: "WrappedMyToken",
        from: firstAccount,
        args: ["WrappedMyToken", "WMTK"],
        log: true,
    });
    log("WNFT contract deployed.");

}

module.exports.tags = ["destchain","all"];  