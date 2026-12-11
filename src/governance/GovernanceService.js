// src/governance/GovernanceService.js

class GovernanceService {
    constructor() {
        this.proposals = new Map();
        this.votes = new Map();
        this.counter = 5;
        this.baseProposalTotal = 48;
        this.seedProposals();
    }

    seedProposals() {
        const seeded = [
            {
                id: 'QPI-001',
                title: 'Naikin TPS ke 20,000?',
                description:
                    'Scale Proof of Quantum Stake (PoQS) parallel shard execution from 12,450 TPS to 20,000 TPS across all 21,846 online validators.',
                proposer: 'KOSASIH / Cijoho 001',
                category: 'Protocol Upgrade',
                votes: { yes: 1842, no: 114 },
                status: 'active',
                createdAt: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
            },
            {
                id: 'QPI-002',
                title: 'Tambah Bridge ke Solana?',
                description:
                    'Expand Quantum Pi Cross-Chain Bridge liquidity and instant finality relayers for Solana <-> Ethereum <-> BNB with fixed $314,159 Pi GCV accounting.',
                proposer: 'pi1qquantum0001',
                category: 'Interoperability',
                votes: { yes: 1590, no: 205 },
                status: 'active',
                createdAt: new Date(Date.now() - 86400000).toISOString(),
            },
            {
                id: 'QPI-003',
                title: 'Activate Kyber-1024 + Dilithium-5 Shield Across All Shards',
                description:
                    'Enforce NIST post-quantum Kyber-1024 key encapsulation and Dilithium-5 lattice signatures across validator consensus.',
                proposer: 'KOSASIH / Cijoho 001',
                category: 'Quantum Security',
                votes: { yes: 2104, no: 42 },
                status: 'active',
                createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
            },
            {
                id: 'QPI-004',
                title: 'Holographic 3D NFT Creator Ecosystem Grants',
                description:
                    'Fund open-source Three.js GLTF holographic asset tooling and zero-fee minting credits for community builders.',
                proposer: 'pi1qquantum0002',
                category: 'NFT Marketplace',
                votes: { yes: 985, no: 68 },
                status: 'passed',
                createdAt: new Date(Date.now() - 86400000 * 3).toISOString(),
            },
        ];

        seeded.forEach((proposal) => this.proposals.set(proposal.id, proposal));
        this.initialSeedCount = seeded.length;
    }

    listProposals() {
        return Array.from(this.proposals.values()).sort(
            (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
    }

    getTotalProposalsCount() {
        return this.baseProposalTotal + Math.max(0, this.proposals.size - this.initialSeedCount);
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
