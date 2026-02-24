const Ticket = require('../models/Ticket');

async function addComment(req, res) {
    let { comment } = req.body;

    try {
        let t = await Ticket.findById(req.params.id);
        if (!t) return res.status(404).json({ message: "no ticket" });

        t.comments.push({
            user: req.user._id,
            comment: comment
        });

        await t.save();
        res.status(201).json({ message: "comment added" });
    } catch (err) {
        res.status(500).json({ message: "comment error" });
    }
}

async function getComments(req, res) {
    try {
        let t = await Ticket.findById(req.params.id).populate({
            path: 'comments.user',
            populate: { path: 'role' }
        });

        if (!t) return res.status(404).json({ message: "no ticket" });

        // manually making the comments list for student project
        let commentList = [];
        for (let i = 0; i < t.comments.length; i++) {
            let c = t.comments[i];
            let singleObj = {
                id: c._id,
                comment: c.comment,
                user: {
                    id: c.user._id,
                    name: c.user.name,
                    email: c.user.email,
                    role: {
                        id: c.user.role._id,
                        name: c.user.role.name
                    }
                },
                created_at: c.created_at
            };
            commentList.push(singleObj);
        }

        console.log("sending " + commentList.length + " comments back");
        res.json(commentList);
    } catch (err) {
        console.log("something went wrong getting comments");
        res.status(500).json({ message: "get comments error" });
    }
}

// update and delete for embedded comments are slightly more complex
async function updateComment(req, res) {
    try {
        let t = await Ticket.findOne({ "comments._id": req.params.id });
        if (!t) return res.status(404).json({ message: "no comment" });

        let c = t.comments.id(req.params.id);
        c.comment = req.body.comment;
        await t.save();

        res.json({ message: "comment updated" });
    } catch (err) {
        res.status(500).json({ message: "edit error" });
    }
}

async function deleteComment(req, res) {
    try {
        let t = await Ticket.findOne({ "comments._id": req.params.id });
        if (!t) return res.status(404).json({ message: "no comment" });

        t.comments.pull({ _id: req.params.id });
        await t.save();

        res.status(204).send();
    } catch (err) {
        res.status(500).json({ message: "delete error" });
    }
}

module.exports = { addComment, getComments, updateComment, deleteComment };
