
const { developmentChains,networkConfig } = require("../helper-hardhat-config");

const { ethers,network  } = require("hardhat");

module.exports = async ({ getNamedAccounts, deployments }) => {
    const { deploy,log } = deployments;
    const { firstAccount } = await getNamedAccounts();
    log("Deploying NFTPoolLockAndRelease contract...");
    let chainSelector
    let sourceChaiRouter
    let linkTokenAddr
    if (developmentChains.includes(network.name)) {
        //使用mock合约 ，CCIP有mock合约 chain Link Lock  
        const ccipLocalSimulatorDeployment = await deployments.get("CCIPLocalSimulator");
        // 获取CCIP的实例
        const ccipLocalSimulator = await ethers.getContractAt("CCIPLocalSimulator",ccipLocalSimulatorDeployment.address);
        const ccipConfig = await ccipLocalSimulator.configuration();
        // chainSelector_,
        // sourceRouter_,
        // destinationRouter_,
        // linkToken_,
        chainSelector = ccipConfig.chainSelector_;
        sourceChaiRouter = ccipConfig.sourceRouter_;
        linkTokenAddr = ccipConfig.linkToken_;
        log("CCIP Config:",chainSelector,sourceRouter,linkToken);       
    }else{
        sourceChaiRouter = networkConfig[network.config.chainId].router;
        linkTokenAddr = networkConfig[network.config.chainId].linkToken;
        log("Using real CCIP Config:",sourceRouter,linkToken);
    }
    // 获得NFT的address
    const nftDeployment = await deployments.get("MyToken");
    const nftAddr = nftDeployment.address;
    log("NFT Address:",nftAddr);

    await deploy("NFTPoolLockAndRelease", {
        Contract: "NFTPoolLockAndRelease",
        from: firstAccount,
        args: [sourceChaiRouter,linkTokenAddr,nftAddr],//  address _router,address _link,address nftAddr
        log: true,
    });
    log("NFTPoolLockAndRelease contract deployed.");

}
module.exports.tags = ["sourcechain","all"];