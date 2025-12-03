module.exports = async ({ getNamedAccounts, deployments }) => {
    const { deploy,log } = deployments;
    const { firstAccount } = await getNamedAccounts();
    log("Deploying NFTPoolBurnAndMint contract...");
    let chainSelector
    let destinationRouter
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
        destinationRouter = ccipConfig.destinationRouter_;
        linkTokenAddr = ccipConfig.linkToken_;
        log("CCIP Config:",chainSelector,destinationRouter,linkTokenAddr);
    }else{
        destinationRouter = networkConfig[network.config.chainId].router;
        linkTokenAddr = networkConfig[network.config.chainId].linkToken;
        log("Using real CCIP Config:",destinationRouter,linkTokenAddr);
    }
    // 获得NFT的address
    const wNftDeployment = await deployments.get("WrappedMyToken");
    const wNftAddr = wNftDeployment.address;
    log("WNFT Address:",wNftAddr);

    await deploy("NFTPoolBurnAndMint", {
        Contract: "NFTPoolBurnAndMint",
        from: firstAccount,
        args: [destinationRouter,linkTokenAddr,wNftAddr],//  address _router,address _link,address nftAddr
        log: true,
    });
    log("NFTPoolBurnAndMint contract deployed.");

}
module.exports.tags = ["destchain","all"];