// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/access/Ownable.sol";

/**
 * @title FileCertification
 * @dev Smart Contract for notarizing files on the blockchain using their SHA-256 hash.
 */
contract FileCertification is Ownable {
    
    struct DocumentInfo {
        uint256 timestamp;      // Block timestamp of certification
        address certifier;      // Admin who certified the file
        address[] signers;      // List of addresses who signed the file
        bool exists;           // Flag to check if document is certified
    }

    // Mapping from File Hash (SHA-256) to Document Details
    mapping(bytes32 => DocumentInfo) public documents;

    // Events
    event FileCertified(bytes32 indexed fileHash, address indexed certifier, uint256 timestamp);
    event FileSigned(bytes32 indexed fileHash, address indexed signer, uint256 timestamp);

    /**
     * @dev Constructor sets the deployer as the initial owner.
     */
    constructor() Ownable(msg.sender) {}

    /**
     * @dev Certifies a file hash. Only the owner (Admin) can call this.
     * @param fileHash The SHA-256 hash of the file.
     */
    function certifyFile(bytes32 fileHash) external onlyOwner {
        require(!documents[fileHash].exists, "File already certified");
        require(fileHash != bytes32(0), "Invalid hash");

        // Initialize the document info
        // Note: Arrays (signers) are automatically initialized as empty
        documents[fileHash] = DocumentInfo({
            timestamp: block.timestamp,
            certifier: msg.sender,
            signers: new address[](0),
            exists: true
        });

        emit FileCertified(fileHash, msg.sender, block.timestamp);
    }

    /**
     * @dev Allows any user to sign an existing certified file.
     * @param fileHash The SHA-256 hash of the file.
     */
    function signFile(bytes32 fileHash) external {
        require(documents[fileHash].exists, "File not certified");

        // Check if already signed to prevent duplicates (optional, strictly speaking gas expensive but good for UX)
        // For O(1) checks we would use a nested mapping, but iterating an array is acceptable for MVP
        // assuming number of signers is not massive.
        _checkNotSigned(fileHash, msg.sender);

        documents[fileHash].signers.push(msg.sender);

        emit FileSigned(fileHash, msg.sender, block.timestamp);
    }

    /**
     * @dev Internal function to check if a user has already signed.
     */
    function _checkNotSigned(bytes32 fileHash, address signer) internal view {
        address[] memory currentSigners = documents[fileHash].signers;
        for (uint i = 0; i < currentSigners.length; i++) {
            require(currentSigners[i] != signer, "Already signed by user");
        }
    }

    /**
     * @dev Returns the details of a document.
     * @param fileHash The SHA-256 hash of the file.
     */
    function getDocumentDetails(bytes32 fileHash) external view returns (
        uint256 timestamp,
        address certifier,
        address[] memory signers,
        bool exists
    ) {
        DocumentInfo storage doc = documents[fileHash];
        return (doc.timestamp, doc.certifier, doc.signers, doc.exists);
    }
}
