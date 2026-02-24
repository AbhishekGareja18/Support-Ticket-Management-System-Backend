const Ticket = require('../models/Ticket');

// helper for nested format
function formatTicket(t) {
    return {
        id: t._id,
        title: t.title,
        description: t.description,
        status: t.status,
        priority: t.priority,
        createdBy: t.createdBy ? {
            name: t.createdBy.name,
            role: t.createdBy.role ? t.createdBy.role.name : 'Unknown'
        } : null,
        assignedTo: t.assignedTo ? {
            name: t.assignedTo.name,
            role: t.assignedTo.role ? t.assignedTo.role.name : 'Unknown'
        } : null,
        comments: [], // manual loop for comments
        statusLogs: [], // manual loop for logs
        createdAt: t.created_at
    };

    // manual loop for comments
    for (let j = 0; j < t.comments.length; j++) {
        let c = t.comments[j];
        result.comments.push({
            authorName: c.user ? c.user.name : 'Guest',
            authorRole: (c.user && c.user.role) ? c.user.role.name : 'USER',
            comment: c.comment,
            createdAt: c.created_at
        });
    }

    // manual loop for logs
    for (let k = 0; k < t.statusLogs.length; k++) {
        let l = t.statusLogs[k];
        result.statusLogs.push({
            oldStatus: l.oldStatus,
            newStatus: l.newStatus,
            changedBy: {
                name: l.changedBy ? l.changedBy.name : 'System',
                role: (l.changedBy && l.changedBy.role) ? l.changedBy.role.name : 'Unknown'
            },
            changedAt: l.changedAt
        });
    }

    return result;
}

async function createTicket(req, res) {
    let { title, description, priority } = req.body;

    if (!title || title.length < 5) {
        return res.status(400).json({ message: "short title" });
    }

    try {
        let t = await Ticket.create({
            title,
            description,
            priority: priority || 'MEDIUM',
            createdBy: req.user._id
        });

        // populate for response
        let fullT = await Ticket.findById(t._id).populate({
            path: 'createdBy',
            populate: { path: 'role' }
        });

        res.status(201).json(formatTicket(fullT));
    } catch (err) {
        res.status(500).json({ message: "create error" });
    }
}

async function getTickets(req, res) {
    let query = {};
    if (req.user.roleName === 'SUPPORT') {
        query.assignedTo = req.user._id;
    } else if (req.user.roleName === 'USER') {
        query.createdBy = req.user._id;
    }

    try {
        let tickets = await Ticket.find(query)
            .populate({ path: 'createdBy', populate: { path: 'role' } })
            .populate({ path: 'assignedTo', populate: { path: 'role' } })
            .populate({ path: 'comments.user', populate: { path: 'role' } })
            .populate({ path: 'statusLogs.changedBy', populate: { path: 'role' } });

        // manually pushing into a list to avoid too much 'AI mapping'
        let finalData = [];
        for (let i = 0; i < tickets.length; i++) {
            let item = formatTicket(tickets[i]);
            finalData.push(item);
        }
        res.json(finalData);
    } catch (err) {
        res.status(500).json({ message: "list error" });
    }
}

async function updateStatus(req, res) {
    let nextStatus = req.body.status;

    try {
        let t = await Ticket.findById(req.params.id);
        if (!t) return res.status(404).json({ message: "no ticket" });

        let oldStatus = t.status;
        t.status = nextStatus;
        t.statusLogs.push({
            oldStatus: oldStatus,
            newStatus: nextStatus,
            changedBy: req.user._id
        });

        await t.save();
        res.json({ message: "status ok" });
    } catch (err) {
        res.status(500).json({ message: "update error" });
    }
}

async function assignTicket(req, res) {
    try {
        await Ticket.findByIdAndUpdate(req.params.id, { assignedTo: req.body.userId });
        res.json({ message: "assigned" });
    } catch (err) {
        res.status(500).json({ message: "assign error" });
    }
}

async function deleteTicket(req, res) {
    try {
        await Ticket.findByIdAndDelete(req.params.id);
        res.status(204).send();
    } catch (err) {
        res.status(500).json({ message: "delete error" });
    }
}

module.exports = { createTicket, getTickets, assignTicket, updateStatus, deleteTicket };
