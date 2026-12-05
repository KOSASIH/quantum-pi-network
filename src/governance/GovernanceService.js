// src/governance/GovernanceService.js

class GovernanceService {
    constructor() {
        this.proposals = new Map();
        this.votes = new Map();
        this.counter = 4;
        this.seedProposals();
    }

    seedProposals() {
        const seeded = [
            {
                id: 'QPI-001',
                title: 'Activate Post-Quantum Lattice Signatures on Mainnet',
                description:
                    'Enable hybrid ML-KEM-768 and XMSS hash-based signature verification across all Quantum Pi Network validator nodes.',
                proposer: 'KOSASIH / Cijoho 001',
                category: 'Quantum Security',
                votes: { yes: 142, no: 8 },
                status: 'active',
                createdAt: new Date(Date.now() - 86400000 * 3).toISOString(),
            },
            {
                id: 'QPI-002',
                title: 'Expand Cross-Chain Liquidity Bridge ($314,159 Pi GCV)',
                description:
                    'Allocate 500 Pi Coin treasury liquidity to Ethereum, Stellar, and Polygon bridge vaults to stabilize cross-chain settlement.',
                proposer: 'pi1qquantum0001',
                category: 'Interoperability',
                votes: { yes: 118, no: 19 },
                status: 'active',
                createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
            },
            {
                id: 'QPI-003',
                title: 'Holographic 3D NFT Creator Ecosystem Grants',
                description:
                    'Fund open-source Three.js GLTF holographic asset tooling and zero-gas minting credits for community builders.',
                proposer: 'pi1qquantum0002',
                category: 'NFT Marketplace',
                votes: { yes: 95, no: 12 },
                status: 'passed',
                createdAt: new Date(Date.now() - 86400000).toISOString(),
            },
        ];

        seeded.forEach((proposal) => this.proposals.set(proposal.id, proposal));
    }

    listProposals() {
        return Array.from(this.proposals.values()).sort(
            (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
    }

    createProposal(title, description, proposer, category = 'Protocol Upgrade') {
        if (!title || typeof title !== 'string' || !title.trim()) {
            throw new Error('Proposal title is required.');
        }
        if (!description || typeof description !== 'string' || !description.trim()) {
            throw new Error('Proposal description is required.');
        }
        const proposalId = `QPI-${String(this.counter++).padStart(3, '0')}`;
        const proposal = {
            id: proposalId,
            title: title.trim(),
            description: description.trim(),
            proposer: (proposer && String(proposer).trim()) || 'pi1qquantum0001',
            category: String(category).trim() || 'Protocol Upgrade',
            votes: { yes: 1, no: 0 },
            status: 'active',
            createdAt: new Date().toISOString(),
        };

        this.proposals.set(proposalId, proposal);
        return proposal;
    }

    voteOnProposal(proposalId, voter, vote) {
        const proposal = this.proposals.get(proposalId);
        if (!proposal) {
            throw new Error('Proposal not found.');
        }

        const voterKey = `${proposalId}-${String(voter || 'anonymous').trim()}`;
        if (this.votes.has(voterKey)) {
            throw new Error('Voter has already voted on this proposal.');
        }

        const normalizedVote = String(vote || '').toLowerCase();
        if (normalizedVote === 'yes') {
            proposal.votes.yes += 1;
        } else if (normalizedVote === 'no') {
            proposal.votes.no += 1;
        } else {
            throw new Error('Invalid vote. Must be "yes" or "no".');
        }

        this.votes.set(voterKey, normalizedVote);
        return proposal;
    }

    getProposalStatus(proposalId) {
        const proposal = this.proposals.get(proposalId);
        if (!proposal) {
            throw new Error('Proposal not found.');
        }
        return proposal;
    }
}

module.exports = new GovernanceService();
