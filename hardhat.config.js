const { companionNetworks } = require("hardhat");

require("@nomicfoundation/hardhat-toolbox");
require("@nomicfoundation/hardhat-ethers");
require("hardhat-deploy");
require("hardhat-deploy-ethers");

require("@chainlink/env-enc").config();
/** @type import('hardhat/config').HardhatUserConfig */

const PRIVATE_KEY = process.env.PRIVATE_KEY;
const SEPOLIA_RPC_URL = process.env.SEPOLIA_RPC_URL;
const AMOY_RPC_URL = process.env.AMOY_RPC_URL;

module.exports = {
  solidity: "0.8.28",
  namedAccounts: {
    firstAccount: {
      default: 0, //当使用0则使用第一个钱包地址，不同的链可以进行修改
    },
  },
  networks: {
    sepolia: {
      url: SEPOLIA_RPC_URL,
      accounts:[PRIVATE_KEY],
      chainId:1115111,
      blockConfirmations:6, //交易等待区块，表示6个
      companionNetworks: {
        destchain: "amoy",
      },
    },
    amoy: {
      url: AMOY_RPC_URL,
      accounts:[PRIVATE_KEY],
      chainId:80002,
      blockConfirmations:6,
      companionNetworks: {
        destchain: "sepolia",
      },
    }
  }
};
