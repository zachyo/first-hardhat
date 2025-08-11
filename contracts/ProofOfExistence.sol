// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

contract ProofOfExistence {
    struct Proof {
        uint id;
        bytes32 proofHash;
        uint timeCreated;
        uint timeUpdated;
        address creator;
    }

    uint uid;
    Proof[] listOfProofs;
    mapping(bytes32 => Proof) proofLibrary;

    // error ONLY_CREATOR_CAN_UPDATE();
    error ID_DOES_NOT_EXIST();
    error PROOF_ALREADY_EXISTS();
    error DOCUMENT_IS_EMPTY();
    event ProofSaved(
        uint indexed id,
        bytes32 indexed hash,
        address indexed creator
    );

    receive() external payable {}

    // modifier checkCreator(uint proofId) {
    //     require(listOfProofs[proofId].creator == msg.sender, ONLY_CREATOR_CAN_UPDATE());
    //     _;
    // }
    modifier checkDoc(bytes memory doc) {
        require(doc.length > 0, DOCUMENT_IS_EMPTY());
        _;
    }
    modifier checkID(uint proofId) {
        require(proofId < listOfProofs.length, ID_DOES_NOT_EXIST());
        _;
    }
    modifier checkProof(bytes memory _document) {
        // This wastes gas as hashing is done twice
        bytes32 _proofHash = keccak256(_document);
        require(
            proofLibrary[_proofHash].timeCreated == 0,
            PROOF_ALREADY_EXISTS()
        );
        _;
    }

    function saveProof(bytes memory _document) external checkDoc(_document) checkProof(_document) {
        bytes32 _proofHash = keccak256(_document);

        Proof memory _newProof = Proof(
            uid,
            _proofHash,
            block.timestamp,
            block.timestamp,
            msg.sender
        );
        listOfProofs.push(_newProof);
        proofLibrary[_proofHash] = _newProof;
        emit ProofSaved(uid, _proofHash, msg.sender);

        uid = uid + 1;
    }

    function getProof(bytes32 _proofHash) external view returns (Proof memory) {
        return proofLibrary[_proofHash];
    }

    function getProofById(uint _id) external view checkID(_id) returns (Proof memory) {
        return listOfProofs[_id];
    }

    function verify(
        bytes memory _document,
        uint _id
    ) external view checkID(_id) returns (bool isValid) {
        bytes32 _newProofHash = keccak256(_document);
        bytes32 _oldProofHash = listOfProofs[_id].proofHash;

        return _newProofHash == _oldProofHash;
    }

    // this defeates the purpose, rather new entries should be created
    // function updateProof(bytes memory _document, uint _id) external checkID(_id) checkCreator(_id) {

    //     bytes32 _proofHash = keccak256(_document);

    //     listOfProofs[_id] = Proof(
    //         _id,
    //         _proofHash,
    //         listOfProofs[_id].timeCreated,
    //         block.timestamp,
    //         msg.sender
    //     );
    //     proofLibrary[_proofHash] = listOfProofs[_id];
    // }

    function getAllProofs() external view returns (Proof[] memory) {
        return listOfProofs;
    }
}
