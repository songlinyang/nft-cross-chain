//initial
const { ethers,getNamedAccounts, deployments } = require("hardhat");
const { expect } = require("chai");

let firstAccount;
let ccipLocalSimulator;
let nft;
let nftPoolLockAndRelease;
let wnft;
let nftPoolBurnAndMint;
let chainSelector;
before(async ()=>{
    //获取测试账号第一个
    firstAccount = (await getNamedAccounts()).firstAccount;
    // 部署所有被打上all标签的合约
    await deployments.fixture(["all"]);
    //使用getContract获取合约实例，用于内部部署合约的调用实例，可以说仅使用于自己部署的合约
    ccipLocalSimulator = await ethers.getContract("CCIPLocalSimulator",firstAccount);
    nft = await ethers.getContract("MyToken",firstAccount);
    nftPoolLockAndRelease = await ethers.getContract("NFTPoolLockAndRelease",firstAccount);
    wnft = await ethers.getContract("WrappedMyToken",firstAccount);
    nftPoolBurnAndMint = await ethers.getContract("NFTPoolBurnAndMint",firstAccount);
    const config = await ccipLocalSimulator.configuration();
    chainSelector = config.chainSelector_;
})

// sourcechain -> destchain
describe("sourcechain -> destchain tests",async ()=>{
    it("test if user can mint a nft from nft contract successfully",async ()=>{
         await nft.safeMint(firstAccount);
         const  owner= await nft.ownerOf(0);
         expect(owner).to.equal(firstAccount);
    });

    it("test if user can lock the nft in the pool on source chain and send cross",async ()=>{
        //approve
        await nft.approve(nftPoolLockAndRelease.target,0);

        //use simulator to transfer ccip link tokens to the pool contract for paying fees
        await ccipLocalSimulator.requestLinkFromFaucet(nftPoolLockAndRelease.target,ethers.parseEther("10"));
        //lock and send
    

        await nftPoolLockAndRelease.lockAndSendNFT(0,firstAccount,chainSelector,nftPoolBurnAndMint.target);
        //check owner of nft id 0 should be pool contract address
        const owner = await nft.ownerOf(0);
        //lock and ccip cross chain successfully
        expect(owner).to.equal(nftPoolLockAndRelease.target);
    });
    
    it("test if user can get a wrappednft in the pool on dest chain ",async ()=>{
        const owner = await wnft.ownerOf(0);
        console.log("Wrapped NFT Owner on Dest Chain:",owner);
        expect(owner).to.equal(firstAccount);
    });
})



// destchain -> sourcechain
describe("destchain -> sourcechain tests",async ()=>{

    it("test if user can burn the wrappednft in the pool on dest chain and send cross",async ()=>{
        await wnft.approve(nftPoolBurnAndMint.target,0);
        //use simulator to transfer ccip link tokens to the pool contract for paying fees
        await ccipLocalSimulator.requestLinkFromFaucet(nftPoolBurnAndMint.target,ethers.parseEther("10"));
        //burn and send
        await nftPoolBurnAndMint.burnAndSendWrappedNFT(0,firstAccount,chainSelector, nftPoolLockAndRelease.target);
        //check nft amount on destchain
        const nftTotalSupply = await wnft.totalSupply();
        expect(nftTotalSupply).to.equal(0);
    });
    
    it("test if user can unlock the nft in the pool on source chain",async ()=>{
        const owner = await nft.ownerOf(0);
        console.log("NFT Owner on Source Chain after unlock:",owner);
        expect(owner).to.equal(firstAccount);
    });
})

