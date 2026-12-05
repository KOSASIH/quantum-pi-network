// src/governance/GovernanceController.js

const express = require('express');
const GovernanceService = require('./GovernanceService');

class GovernanceController {
    constructor() {
        this.router = express.Router();
        this.initializeRoutes();
    }

    initializeRoutes() {
        this.router.get('/proposals', this.listProposals.bind(this));
        this.router.post('/proposal', this.createProposal.bind(this));
        this.router.post('/propose', this.createProposal.bind(this));
        this.router.post('/vote', this.voteOnProposal.bind(this));
        this.router.get('/status/:proposalId', this.getProposalStatus.bind(this));
    }

    listProposals(req, res) {
        res.status(200).json(GovernanceService.listProposals());
    }

    createProposal(req, res) {
        const { title, description, proposer, category } = req.body || {};
        try {
            const proposal = GovernanceService.createProposal(title, description, proposer, category);
            res.status(201).json(proposal);
        } catch (error) {
            res.status(400).json({ error: error.message });
        }
    }

    voteOnProposal(req, res) {
        const { proposalId, voter, vote } = req.body || {};
        try {
            const proposal = GovernanceService.voteOnProposal(proposalId, voter, vote);
            res.status(200).json(proposal);
        } catch (error) {
            const statusCode = error.message === 'Proposal not found.' ? 404 : 400;
            res.status(statusCode).json({ error: error.message });
        }
    }

    getProposalStatus(req, res) {
        const { proposalId } = req.params;
        try {
            const proposal = GovernanceService.getProposalStatus(proposalId);
            res.status(200).json(proposal);
        } catch (error) {
            res.status(404).json({ error: error.message });
        }
    }
}

module.exports = new GovernanceController().router;
