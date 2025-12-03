const { developmentChains } = require("../helper-hardhat-config"); 
const { network } = require("hardhat");

const { ethers } = require("hardhat");
const { getNamedAccounts }  = require("hardhat");
module.exports = async ({ getNamedAccounts, deployments }) => {
    if (developmentChains.includes(network.name)) {
    const { deploy,log } = deployments;
    const { firstAccount } = await getNamedAccounts();
    log("Deploying CCIPLocalSimulator contract...");
    await deploy("CCIPLocalSimulator", {
        Contract: "CCIPLocalSimulator",
        from: firstAccount,
        args: [],
        log: true,
    });
    log("CCIPLocalSimulator contract deployed.");
    }
}
module.exports.tags = ["test","all"];
