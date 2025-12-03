// SPDX-License-Identifier: MIT
pragma solidity ^0.8.27;

import { MyToken } from "./MyToken.sol";


contract WrappedMyToken is MyToken {
    constructor(string memory tokenName,string memory tokenSymbol) MyToken(tokenName, tokenSymbol) {}

    //跨链的话，不应该是用自增长ID，而是使用指定ID进行MINT

    function mintTokenWithSpecificId(address to, uint256 tokenId) public  {
        _safeMint(to, tokenId);
    }

} 